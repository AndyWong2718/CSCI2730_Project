import {
	type Address,
	type Hash,
	type WalletClient,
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
import type { RecordHashRequest } from "./VerifierTypes/Request";

export const FILE_TYPE_MAX_BYTES = 32;
export const DESCRIPTION_MAX_BYTES = 160;
const MAX_BLOCK_RANGE = 40_000n;

async function getHashRecordedLogs(
    args: { docHash: DocHash } | { issuer: Address },
): Promise<VrRecordLog[]> {
    const latestBlock = await publicClient.getBlockNumber();
    const records: VrRecordLog[] = [];

    for (
        let fromBlock = DEPLOY_BLOCK;
        fromBlock <= latestBlock;
        fromBlock += MAX_BLOCK_RANGE
    ) {
        const toBlock =
            fromBlock + MAX_BLOCK_RANGE - 1n < latestBlock
                ? fromBlock + MAX_BLOCK_RANGE - 1n
                : latestBlock;

        const logs = await publicClient.getContractEvents({
            address: CONTRACT_ADDRESS,
            abi: verifierAbi,
            eventName: "HashRecorded",
            args,
            fromBlock,
            toBlock,
            strict: true, // guarantees log.args fields are strictly defined
        });

        records.push(...convertLogs(logs));
    }

    return records;
}

// Queries historical HashRecorded event logs from DEPLOY_BLOCK in 40,000-block chunks
export async function findRecordsByHash(docHash: DocHash): Promise<VrRecordLog[]> {
    return getHashRecordedLogs({ docHash });
}

export async function findRecordsByIssuer(issuer: Address): Promise<VrRecordLog[]> {
    return getHashRecordedLogs({ issuer });
}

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

/**
 * @description 
 * Connects MetaMask,
 * Dry-runs recordHash via simulateContract to catch reverts early, 
 * @param docHash 
 * @param fileType 
 * @param description 
 * @returns `{ walletClient, issuer, request }`
 */
export async function recordHash_simulate(
	docHash: DocHash,
	fileType: string,
	description: string,
): Promise<{
	walletClient: WalletClient,
	account: Address,
	request: RecordHashRequest
}> {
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
		return { walletClient, account, request };

	} catch (err) {
		throw new Error(mapVerifierError(err));
	}
}

/**
 * @description  
 * Broadcasts the real transaction with writeContract, 
 * - this function do NOT wait for the block being mined
 * @param walletClient 
 * @param issuer 
 * @param request 
 * @returns `{ txHash: Hash; issuer: Address }`
 */
export async function recordHash_real(
	walletClient: WalletClient,
	issuer: Address,
	request: RecordHashRequest
) {
	try {
		// Really run (may still error)
		const txHash = await walletClient.writeContract(request);

		return { txHash, issuer };
	} catch (err) {
		throw new Error(mapVerifierError(err));
	}
}

/**
 * @description 
 * runs {@link recordHash_simulate} and {@link recordHash_real}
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
	const { walletClient, account, request } = await recordHash_simulate(docHash, fileType, description);
	return recordHash_real(walletClient, account, request);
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
