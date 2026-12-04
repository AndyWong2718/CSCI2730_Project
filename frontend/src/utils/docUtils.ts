import { bytesToHex, formatEther, isAddress } from "viem";
import {
    CONTRACT_ADDRESS,
    connectIssuerWallet,
    publicClient,
} from "../eth/clients";
import type { DocHash } from "../eth/VerifierTypes/Common";
import { hashFileSha256 } from "../eth/helpers";

const DOC_HASH_REGEX = /^0x[0-9a-fA-F]{64}$/;

export function formatIntoJson(data: unknown): string {
    return JSON.stringify(
        data,
        (_key, value: unknown) =>
            typeof value === "bigint" ? value.toString() : value,
        2,
    );
}

export function formatLogEntry(title: string, payload?: unknown): string {
    const time = new Date().toLocaleTimeString();
    const body = payload === undefined ? "" : `\n${formatIntoJson(payload)}`;
    return `[${time}] ${title}${body}\n\n`;
}

export function parseDocHash(input: string): DocHash {
    const value = input.trim();
    if (!DOC_HASH_REGEX.test(value)) {
        throw new Error(
            "Document hash must be a 0x-prefixed 32-byte hex string (66 chars).",
        );
    }
    return value as DocHash;
}

export function parseIssuerAddress(input: string): `0x${string}` {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) {
        throw new Error("Issuer must be a valid 0x Ethereum address.");
    }
    return trimmed;
}

export function generateRandomHash(): `0x${string}` {
    // TODO: delete when real use
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes);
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

export async function checkContractDeployment() {
    const [byteCode, chainId] = await Promise.all([
        publicClient.getCode({ address: CONTRACT_ADDRESS }),
        publicClient.getChainId(),
    ]);
    return {
        chainId,
        contractAddress: CONTRACT_ADDRESS,
        contractDeployed: byteCode !== undefined && byteCode !== "0x",
    };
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
