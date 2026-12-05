import { sepolia } from "viem/chains";

export const ACTIVE_CHAIN = sepolia;

export const env = {
    VITE_RPC_URL:
        (import.meta.env["VITE_RPC_URL"] as string | undefined) ??
        "https://ethereum-sepolia-rpc.publicnode.com",
    VITE_CONTRACT_ADDRESS:
        (import.meta.env["VITE_CONTRACT_ADDRESS"] as string | undefined) ??
        "0x3B7ecb66D8B8B9776D70C2c5B08aCAE5A89Fd956",
    VITE_DEPLOY_BLOCK:
        (import.meta.env["VITE_DEPLOY_BLOCK"] as string | undefined) ??
        "12273695",
} as const;
