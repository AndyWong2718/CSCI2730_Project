import { formatEther, isAddress, type Address } from "viem";
import {
    CONTRACT_ADDRESS,
    connectIssuerWallet,
    publicClient,
} from "../eth/clients";
import type { DocHash } from "../eth/VerifierTypes/Common";
import { hashFileSha256 } from "../eth/helpers";

const DOC_HASH_REGEX = /^0x[0-9a-fA-F]{64}$/;

/**
 * @description checks if the `input` suits the format of DocHash, if yes, return it in DocHash
 * @param input string
 * @returns DocHash
 */
export function parseDocHash(input: string): DocHash {
    const value = input.trim();
    if (!DOC_HASH_REGEX.test(value)) {
        throw new Error(
            "Document hash must be a 0x-prefixed 32-byte hex string (66 chars).",
        );
    }
    return value as DocHash;
}

/**
 * @description checks if the `input` suits the format of an Address, if yes, return it in DocHash
 * @param input string
 * @returns Address
 */
export function parseIssuerAddress(input: string): Address {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) {
        throw new Error("Issuer must be a valid 0x Ethereum address.");
    }
    return trimmed;
}

export async function hashLocalFile(
    file: File,
): Promise<{ fileName: string; bytes: number; ext: string; docHash: DocHash }> {
    const docHash = await hashFileSha256(file);
    const ext = file.name.includes(".")
        ? (file.name.split(".").pop() ?? "")
        : "";
    return { fileName: file.name, bytes: file.size, ext, docHash };
}

export async function connectAndFetchWalletInfo() {
    const { walletClient, account } = await connectIssuerWallet();
    const [chainId, balanceWei] = await Promise.all([
        walletClient.getChainId(),
        publicClient.getBalance({ address: account }),
    ]);
    return {
        account,
        chainId,
        balanceEth: formatEther(balanceWei),
    };
}
