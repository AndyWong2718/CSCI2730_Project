import {
	createPublicClient,
	createWalletClient,
	custom,
	http,
	isAddress,
	type Address,
	type WalletClient,
} from "viem";
import "viem/window";
import { isViemBaseError, isUnrecognizedChainError } from "./error";
import { env, ACTIVE_CHAIN } from "./config";

// validate and export CONTRACT_ADDRESS
if (env.VITE_CONTRACT_ADDRESS === undefined) {
	throw new Error(`Invalid VITE_CONTRACT_ADDRESS: undefined`);
}
if (!isAddress(env.VITE_CONTRACT_ADDRESS)) {
	throw new Error(`Invalid VITE_CONTRACT_ADDRESS: ${env.VITE_CONTRACT_ADDRESS}`);
}
export const CONTRACT_ADDRESS: Address = env.VITE_CONTRACT_ADDRESS;

// DEPLOY_BLOCK
export const DEPLOY_BLOCK = BigInt(env.VITE_DEPLOY_BLOCK ?? "0");

// export publicClient
// Used for all reads, event queries, simulations, and receipt polling (no wallet needed).
export const publicClient = createPublicClient({
	chain: ACTIVE_CHAIN, 
	transport: http(env.VITE_RPC_URL),
});

// Created on demand when an issuer connects MetaMask.
// Wraps window.ethereum (MetaMask) into a viem WalletClient bound to ACTIVE_CHAIN. 
// It is called lazily only on write actions so verifiers without MetaMask can still use the app.
export function createWalletClientWithCheckWinEth(): WalletClient {
	if (window.ethereum === undefined) {
		throw new Error("No Ethereum wallet detected. Please install MetaMask.");
	}
	return createWalletClient({
		chain: ACTIVE_CHAIN,
		transport: custom(window.ethereum),
	});
}

async function connectIssuerWallet(): Promise<WalletClient> {
	const walletClient = createWalletClientWithCheckWinEth();
	
	// switch to the chain where we deployed Verifier
	const currentChainId = await walletClient.getChainId();
	if (currentChainId !== ACTIVE_CHAIN.id) {
		try {
			await walletClient.switchChain({ id: ACTIVE_CHAIN.id });
		} catch (err) {
			if (!(isViemBaseError(err) && isUnrecognizedChainError(err))) { 
				throw err;
			}
			// Chain not registered in wallet yet — prompt user to add and switch to it.
			await walletClient.addChain({ chain: ACTIVE_CHAIN });
			if ((await walletClient.getChainId()) !== ACTIVE_CHAIN.id) {
				await walletClient.switchChain({ id: ACTIVE_CHAIN.id });
			}
		}
	}
	return walletClient;
}
// Prompts MetaMask for account authorization (requestAddresses) 
// and verifies the active chain ID. 
// If MetaMask is on another network, 
// it calls switchChain with automatically falls back to addChain when error UnrecognizedChainId
export async function connectIssuerWalletAndAccount(): Promise<{
	walletClient: WalletClient;
	account: Address;
}> {
	const walletClient = await connectIssuerWallet();

	// get first account on wallet
	let addresses = await walletClient.getAddresses();
	if (addresses.length === 0) {
		await walletClient.requestPermissions({ eth_accounts: {} });
	}
	addresses = await walletClient.getAddresses();
	if (addresses.length === 0) { // still no account available after authorization
		throw new Error("No account authorized in wallet.");
	}
	return { walletClient, account: addresses[0]! };
}

export async function disconnectIssuerWallet(): Promise<void> {
	if (!window.ethereum) {return;}

	const walletClient = createWalletClientWithCheckWinEth();
	try {
		await walletClient.request({
			method: "wallet_revokePermissions",
			params: [{ eth_accounts: {} }],
		});
	} catch {
		// Older wallets that don't support EIP-2255 will still clear local app state
	}
}