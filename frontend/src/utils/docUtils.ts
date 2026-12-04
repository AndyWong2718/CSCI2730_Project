import { formatEther, isAddress, type Address } from "viem";
import {
    connectIssuerWalletAndAccount,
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
): Promise<{ filename: string; bytes: number; ext: string; docHash: DocHash }> {
    const docHash = await hashFileSha256(file);
    const dotIndex = file.name.lastIndexOf(".");
    const filename = dotIndex === -1 ? file.name : file.name.slice(0, dotIndex);
    const ext = dotIndex === -1 ? "" : file.name.slice(dotIndex + 1);

    return { filename, bytes: file.size, ext, docHash };
}


export async function connectWalletAndFetchAccountInfo() {
    const { account } = await connectIssuerWalletAndAccount();
    const balanceWei = await publicClient.getBalance({ address: account });
    return {
        account,
        balanceEth: formatEther(balanceWei),
    };
}
