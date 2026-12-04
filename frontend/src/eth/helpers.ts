import { bytesToHex, type Hex } from "viem";
import type { VrRecordLog } from "./VerifierTypes/Common";
import * as RetTypeOfEvent from "./VerifierTypes/EventReturnType";

export function convertLogs(
    logs: RetTypeOfEvent.HashRecorded
): VrRecordLog[] {
    return logs.map((log) => ({
        docHash: log.args.docHash,
		issuer: log.args.issuer,
		timestamp: log.args.timestamp,
		fileType: log.args.fileType,
		description: log.args.description,
		txHash: log.transactionHash,
	}));
}

// Reads a local File into an ArrayBuffer 
// and hashes it in-browser via the Web Crypto API (crypto.subtle). 
// Returns a 0x-prefixed bytes32 hex string so raw documents never leave the user's machine.
export async function hashFileSha256(file: File): Promise<Hex> {
    const raw = await file.arrayBuffer();
    const hashed = await crypto.subtle.digest("SHA-256", raw);
    return bytesToHex(new Uint8Array(hashed));
}