import { bytesToHex, formatEther, isAddress } from "viem";
import {
	CONTRACT_ADDRESS,
	connectIssuerWallet,
	publicClient,
} from "./eth/clients";
import {
	findRecordsByHash,
	recordHash,
	verifyDoc as verifyDoc,
	waitForBlockOfTxBeMined,
} from "./eth/verifier";
import { ACTIVE_CHAIN } from "./eth/config";
import type { DocHash } from "./eth/VerifierTypes/Common";
import { hashFileSha256 } from "./eth/helpers";

function mustEl<T extends HTMLElement>(id: string): T {
	const el = document.getElementById(id);
	if (!el) throw new Error(`Missing element #${id}`);
	return el as T;
}

const envInfo = mustEl<HTMLParagraphElement>("envInfo");
const walletStatus = mustEl<HTMLSpanElement>("walletStatus");
const fileInput = mustEl<HTMLInputElement>("fileInput");
const docHashInput = mustEl<HTMLInputElement>("docHashInput");
const fileTypeInput = mustEl<HTMLInputElement>("fileTypeInput");
const descInput = mustEl<HTMLInputElement>("descInput");
const issuerInput = mustEl<HTMLInputElement>("issuerInput");
const output = mustEl<HTMLPreElement>("output");
envInfo.textContent = `Chain: ${ACTIVE_CHAIN.name} (${ACTIVE_CHAIN.id}) | Contract: ${CONTRACT_ADDRESS}`;

// Check on load whether bytecode exists at CONTRACT_ADDRESS
void (async () => {
	try {
		const code = await publicClient.getCode({ address: CONTRACT_ADDRESS });
		const deployed = Boolean(code && code !== "0x");
		log("RPC & Contract Check", {
			chainId: await publicClient.getChainId(),
			contractAddress: CONTRACT_ADDRESS,
			contractDeployed: deployed,
		});
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		log("ERROR (RPC Check)", { error: message });
	}
})();

main();

function main() {
	// 1. Connect wallet
	mustEl<HTMLButtonElement>("btnConnect").addEventListener("click", () =>
		runAction("connectIssuerWallet", async () => {
		await ensureAndLogWallet();
	}),
	);

	// 2. Hash local file via Web Crypto API
	fileInput.addEventListener("change", () => (
		runAction("hashFileSha256", async () => {
			const file = fileInput.files?.[0];
			if (!file) { return };
			const hash = await hashFileSha256(file);
			docHashInput.value = hash;
			const ext = file.name.includes(".") ? (file.name.split(".").pop() ?? "") : "";
			if (ext) { fileTypeInput.value = ext };
			log("Hashed File Locally", { fileName: file.name, bytes: file.size, docHash: hash });
		})
	));

	// Helper: generate a fresh 32-byte hash without picking a file
	mustEl<HTMLButtonElement>("btnSampleHash").addEventListener("click", () => {
		const bytes = new Uint8Array(32);
		crypto.getRandomValues(bytes);
		const hash = bytesToHex(bytes);
		docHashInput.value = hash;
		log("Generated Random Hash", { docHash: hash });
	});

	// 3. Submit recordHash + wait for confirmation
	mustEl<HTMLButtonElement>("btnRecord").addEventListener("click", () =>
		runAction("submitRecordHash", async () => {
			const docHash = parseDocHashInput();
			const fileType = fileTypeInput.value;
			const description = descInput.value;
			
			await ensureAndLogWallet();
			
			log("Simulating & Requesting MetaMask Signature...", { docHash, fileType, description });
			const { txHash, issuer } = await recordHash(docHash, fileType, description);
			log("Transaction Broadcast (Pending)", { txHash, issuer });
			
			const receipt = await waitForBlockOfTxBeMined(txHash);
			log("Transaction Mined", { txHash, ...receipt });
		}),
	);

	// 4. Read: verifyDoc (no wallet required)
	mustEl<HTMLButtonElement>("btnVerify").addEventListener("click", () =>
		runAction("verifyDoc", async () => {
			const docHash = parseDocHashInput();
			const issuer = issuerInput.value.trim();
			if (!isAddress(issuer)) {
				throw new Error("Issuer must be a valid 0x Ethereum address.");
			}
			const result = await verifyDoc(docHash, issuer);
			log("verifyDoc Result", result);
		}),
	);

	// 5. Read: findRecordsByHash (event log query, no wallet required)
	mustEl<HTMLButtonElement>("btnFindAll").addEventListener("click", () =>
		runAction("findRecordsByHash", async () => {
			const docHash = parseDocHashInput();
			const records = await findRecordsByHash(docHash);
			log(`findRecordsByHash (${records.length} found)`, records);
		}),
	);

	mustEl<HTMLButtonElement>("btnClearLog").addEventListener("click", () => {
		output.textContent = "";
	});
}

async function ensureAndLogWallet(): Promise<void> {
	log("Requesting MetaMask Authorization & Chain Check...");
	const { walletClient, account } = await connectIssuerWallet();
	const chainId = await walletClient.getChainId();
	const balanceWei = await publicClient.getBalance({ address: account });
	
	walletStatus.textContent = `Connected: ${account} (chain ${chainId})`;
	issuerInput.value = account;
	
	log("MetaMask Authorized", {
		account,
		chainId,
		balanceEth: formatEther(balanceWei),
	});
}

// JSON.stringify throws on bigint; convert bigints (timestamp, blockNumber) to strings.
function formatJson(data: unknown): string {
	return JSON.stringify(
		data,
		(_key, value: unknown) => (typeof value === "bigint" ? value.toString() : value),
		2,
	);
}

function log(title: string, payload?: unknown): void {
	const time = new Date().toLocaleTimeString();
	const body = payload === undefined ? "" : `\n${formatJson(payload)}`;
	output.textContent = `[${time}] ${title}${body}\n\n${output.textContent}`;
}

function parseDocHashInput(): DocHash {
	const value = docHashInput.value.trim();
	if (!/^0x[0-9a-fA-F]{64}$/.test(value)) {
		throw new Error("Document hash must be a 0x-prefixed 32-byte hex string (66 chars).");
	}
	return value as DocHash;
}

async function runAction(label: string, fn: () => Promise<void>): Promise<void> {
	try {
		await fn();
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		log(`ERROR (${label})`, { error: message });
	}
}
