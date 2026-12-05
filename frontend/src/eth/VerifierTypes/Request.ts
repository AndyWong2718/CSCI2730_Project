import type {
	Account,
	Address,
	Chain,
	SimulateContractReturnType,
	Transport,
	WalletClient,
} from "viem";
import { verifierAbi } from "../abi/Verifier";
import type { DocHash } from "./Common";

// 1. A WalletClient that is guaranteed to have a connected Account & Chain
export type ConnectedWalletClient = WalletClient<Transport, Chain, Account>;

// 2. The exact request shape produced by simulateContract when an account is passed
export type RecordHashRequest = SimulateContractReturnType<
	typeof verifierAbi,
	"recordHash",
	readonly [DocHash, string, string],
	Chain,
	Account
>["request"];
