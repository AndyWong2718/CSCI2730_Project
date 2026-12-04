import {
	type Address,
	type Hash,
} from "viem";
import {
	CONTRACT_ADDRESS,
	DEPLOY_BLOCK,
	connectIssuerWalletAndAccount,
	publicClient,
} from "./clients";
import { verifierAbi } from './abi/Verifier';
import type { DocHash, VrRecord, TxHash, VrRecordLog } from "./VerifierTypes/Common";
import { mapVerifierError } from "./error";
import { convertLogs } from "./helpers";


// Calls the contract's view function verifyDoc over publicClient (eth_call, zero gas, no wallet needed). 
// Returns a { isRecorded: true, record } or { isRecorded: false }
export async function verifyDoc(
	docHash: DocHash, 
	issuer: Address
): Promise<
	| { isRecorded: true, record: VrRecord } 
	| { isRecorded: false, record: undefined }
>{
	const { isRecorded, record } = await publicClient.readContract({
		address: CONTRACT_ADDRESS,
		abi: verifierAbi,
		functionName: "verifyDoc",
		args: [docHash, issuer],
	});
	return isRecorded ? { isRecorded: true as const, record } : { isRecorded: false as const, record: undefined };
}

// Queries historical HashRecorded event logs from DEPLOY_BLOCK 
// filtered by the indexed docHash topic (eth_getLogs). 
// Maps matching logs into clean objects containing issuer, metadata, and txHash.
export async function findRecordsByHash(docHash: DocHash) {
	const logs = await publicClient.getContractEvents({
		address: CONTRACT_ADDRESS,
		abi: verifierAbi,
		eventName: "HashRecorded",
		args: { docHash },
		fromBlock: DEPLOY_BLOCK,
		strict: true, // guarantees log.args fields are strictly defined
	});
	return convertLogs(logs);
}

export async function findRecordsByIssuer(issuer: Address): Promise<VrRecordLog[]> {
	const logs = await publicClient.getContractEvents({
		address: CONTRACT_ADDRESS,
		abi: verifierAbi,
		eventName: "HashRecorded",
		args: { issuer },
		fromBlock: DEPLOY_BLOCK,
		strict: true, // guarantees log.args fields are strictly defined
	});
	return convertLogs(logs);
}

// Connects MetaMask,
// Dry-runs recordHash via simulateContract to catch reverts early, 
// Broadcasts the real transaction with writeContract, 
// Async: Returns txHash immediately so the UI can show a pending state before mining finishes.
/**
 * @description 
 * Connects MetaMask,
 * Dry-runs recordHash via simulateContract to catch reverts early, 
 * Broadcasts the real transaction with writeContract, 
 * - this function do NOT wait for the block being mined
 * @param docHash 
 * @param fileType 
 * @param description 
 * @returns `{ txHash: Hash; issuer: Address }`
 */
export async function recordHash(
	docHash: DocHash,
	fileType: string,
	description: string,
): Promise<{ txHash: TxHash; issuer: Address }> {
	// connects to wallet
	const { walletClient, account } = await connectIssuerWalletAndAccount();
	
	try {
		// Dry-run
		const { request } = await publicClient.simulateContract({
			address: CONTRACT_ADDRESS,
			abi: verifierAbi,
			functionName: "recordHash",
			args: [docHash, fileType, description],
			account,
		});
		
		// Really run (may still error)
		const txHash = await walletClient.writeContract(request);

		return { txHash, issuer: account };
	} catch (err) {
		throw new Error(mapVerifierError(err));
	}
}

/**
 * Polls publicClient.waitForTransactionReceipt until the transaction is mined into a block. 
 * @param txHash 
 * @returns `Promise<{ confirmed: does the execution of wait suceeded, blockNumber: no. of the block just mined }>`
 */
export async function waitForBlockOfTxBeMined(txHash: Hash) {
	const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
	return {
		confirmed: receipt.status === "success",
		blockNumber: receipt.blockNumber,
	};
}
