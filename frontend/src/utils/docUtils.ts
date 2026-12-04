import { formatEther, isAddress, type Address } from "viem";
import {
    connectIssuerWallet,
    publicClient,
} from "../eth/clients";
import type { DocHash } from "../eth/VerifierTypes/Common";
import { hashFileSha256 } from "../eth/helpers";

const DOC_HASH_REGEX = /^0x[0-9a-fA-F]{64}$/;

/**
 * @description checks if the `input` suits the format of DocHash, if yes, return it in DocHash, if no, return null
 * @param input string
 * @returns DocHash | null
 */
export function parseDocHash(input: string): DocHash | null {
    const value = input.trim();
    if (!DOC_HASH_REGEX.test(value)) {
        return null;
    }
    return value as DocHash;
}

/**
 * @description checks if the `input` suits the format of an Address, if yes, return it in DocHash, if no, return null
 * @param input string
 * @returns Address | null
 */
export function parseIssuerAddress(input: string): Address | null {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) { return null; }
    return trimmed as Address;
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
