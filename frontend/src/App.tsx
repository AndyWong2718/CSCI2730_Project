import { useState, useEffect, type ChangeEvent } from "react";
import { bytesToHex, formatEther, isAddress } from "viem";
import {
    CONTRACT_ADDRESS,
    connectIssuerWallet,
    publicClient,
} from "./eth/clients";
import {
    findRecordsByHash,
    recordHash,
    verifyDoc,
    waitForBlockOfTxBeMined,
} from "./eth/verifier";
import { ACTIVE_CHAIN } from "./eth/config";
import type { DocHash } from "./eth/VerifierTypes/Common";
import { hashFileSha256 } from "./eth/helpers";

interface DocFormState {
    docHash: string;
    fileType: string;
    description: string;
    issuer: string;
}

const INITIAL_FORM: DocFormState = {
    docHash: "",
    fileType: "",
    description: "",
    issuer: "",
};

function formatIntoJson(data: unknown): string {
    return JSON.stringify(
        data,
        (_key, value: unknown) =>
            typeof value === "bigint" ? value.toString() : value, // store bigint values as string (with "") instead of plain numbers
        2, // indent size
    );
}

function formatLogEntry(title: string, payload?: unknown): string {
    const time: string = new Date().toLocaleTimeString();
    const body = payload === undefined ? "" : `\n${formatIntoJson(payload)}`;
    return `[${time}] ${title}${body}\n\n`;
}

/**
 *
 * @param input user input on docHash (0x prefixed)
 * @returns trim (remove whitspace) the input and do a simple regex check
 */
function parseDocHash(input: string): DocHash {
    const value = input.trim();
    if (!/^0x[0-9a-fA-F]{64}$/.test(value)) {
        // TODO: precompile regex
        throw new Error(
            "Document hash must be a 0x-prefixed 32-byte hex string (66 chars).",
        );
    }
    return value as DocHash;
}

function parseIssuerAddress(input: string): `0x${string}` {
    const trimmed = input.trim();
    if (!isAddress(trimmed)) {
        throw new Error("Issuer must be a valid 0x Ethereum address.");
    }
    return trimmed;
}

function generateRandomHash(): `0x${string}` {
    // TODO: delete when real use
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    return bytesToHex(bytes);
}

async function hashLocalFile(
    file: File,
): Promise<{ fileName: string; bytes: number; ext: string; docHash: DocHash }> {
    const docHash = await hashFileSha256(file);
    const ext = file.name.includes(".")
        ? (file.name.split(".").pop() ?? "")
        : "";
    return {
        fileName: file.name,
        bytes: file.size,
        ext,
        docHash,
    };
}

async function checkContractDeployment() {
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

async function connectAndFetchWalletInfo() {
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

export default function App() {
    const [walletStatus, setWalletStatus] = useState("Not connected");
    const [form, setForm] = useState<DocFormState>(INITIAL_FORM);
    // const [form.docHash, setDocHash] = useState("");
    // const [form.fileType, setFileType] = useState("");
    // const [form.description, setDescription] = useState("");
    // const [form.issuer, setIssuer] = useState("");
    // const [logs, setLogs] = useState("");

    function updateForm(patch: Partial<DocFormState>): void {
        setForm((prev) => ({ ...prev, ...patch }));
    }

    function log(title: string, payload?: unknown): void {
        // setLogs((previousLog) => (`${formatLogEntry(title, payload)}${previousLog}`));
        console.log(`${formatLogEntry(title, payload)}`);
    }

    async function runAction(
        label: string,
        fn: () => Promise<void>,
    ): Promise<void> {
        try {
            await fn();
        } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            log(`ERROR (${label})`, { error: message });
        }
    }

    async function connectWalletAndShowOnUI(): Promise<void> {
        log("Requesting MetaMask Authorization & Chain Check...");
        const info = await connectAndFetchWalletInfo();
        setWalletStatus(`Connected: ${info.account} (chain ${info.chainId})`);
        updateForm({ issuer: info.account });
        log("MetaMask Authorized", info);
    }

    useEffect(() => {
        void (async (): Promise<void> => {
            try {
                const status = await checkContractDeployment();
                log("RPC & Contract Check", status);
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : String(err);
                log("ERROR (RPC Check)", { error: message });
            }
        })();
    }, []);

    function handleFileChange(e: ChangeEvent<HTMLInputElement>): void {
        const file = e.target.files?.[0];
        if (!file) {
            return;
        }
        void runAction("hashFileSha256", async () => {
            const { fileName, bytes, ext, docHash } = await hashLocalFile(file);
            updateForm({ docHash });
            updateForm({ fileType: ext || "(no file extension)" });
            log("Hashed File Locally", { fileName, bytes, docHash });
        });
    }

    function handleSampleHash(): void {
        // TODO: delete when real use
        const hash = generateRandomHash();
        updateForm({ docHash: hash });
        updateForm({ fileType: "(no file extension)" });
        log("Generated Random Hash", { docHash: hash });
    }

    function handleRecordHash(): void {
        void runAction("recordHash", async () => {
            const docHash = parseDocHash(form.docHash);
            await connectWalletAndShowOnUI();
            log("Simulating & Requesting MetaMask Signature...", {
                docHash,
                fileType: form.fileType,
                description: form.description,
            });
            const { txHash, issuer } = await recordHash(
                docHash,
                form.fileType,
                form.description,
            );
            log("Transaction Broadcast (Pending)", { txHash, issuer });
            const receipt = await waitForBlockOfTxBeMined(txHash);
            log("Transaction Mined", { txHash, ...receipt });
        });
    }

    function handleVerifyDoc(): void {
        void runAction("verifyDoc", async () => {
            const hash = parseDocHash(form.docHash);
            const validIssuer = parseIssuerAddress(form.issuer);
            const result = await verifyDoc(hash, validIssuer);
            log("verifyDoc Result", result);
        });
    }

    function handleFindRecordsByHash(): void {
        void runAction("findRecordsByHash", async () => {
            const docHash = parseDocHash(form.docHash);
            const records = await findRecordsByHash(docHash);
            log(`findRecordsByHash (${records.length} found)`, records);
        });
    }

    return (
        <main style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
            <h1>Document Verifier</h1>
            <p>
                Chain: {ACTIVE_CHAIN.name} ({ACTIVE_CHAIN.id}) | Contract:{" "}
                {CONTRACT_ADDRESS}
            </p>

            <section style={{ marginBottom: "1rem" }}>
                <button
                    onClick={() =>
                        void runAction(
                            "connectIssuerWallet",
                            connectWalletAndShowOnUI,
                        )
                    }
                >
                    Connect Wallet
                </button>{" "}
                <span>{walletStatus}</span>
            </section>

            <section style={{ marginBottom: "1rem" }}>
                <h2> Record Hash </h2>
                <input type="file" onChange={handleFileChange} /> <br></br>
                <button onClick={handleSampleHash}>
                    {" "}
                    Generate Sample Hash{" "}
                </button>
                <div
                    style={{
                        width: "480px",
                        marginTop: "0.5rem",
                        fontFamily: "monospace",
                        color: form.docHash ? "inherit" : "#888",
                        wordBreak: "break-all",
                    }}
                >
                    <strong>Document Hash Result: </strong>
                    <span
                        style={{
                            fontFamily: "monospace",
                            color: form.docHash ? "inherit" : "#888",
                        }}
                    >
                        {form.docHash || "0x... (66 chars)"}
                    </span>
                    <br></br>
                    <strong>Issuer Address: </strong>
                    <span
                        style={{
                            fontFamily: "monospace",
                            color: form.issuer ? "inherit" : "#888",
                        }}
                    >
                        {form.issuer || "0x..."}
                    </span>
                </div>
                <div>
                    <input
                        placeholder="file type"
                        value={form.fileType}
                        onChange={(e) =>
                            updateForm({ fileType: e.target.value })
                        }
                        style={{
                            fontFamily: "monospace",
                            color: form.issuer ? "inherit" : "#888",
                        }}
                    />
                    <br></br>
                    <input
                        placeholder="Description"
                        value={form.description}
                        onChange={(e) =>
                            updateForm({ description: e.target.value })
                        }
                        style={{
                            marginTop: "0.2rem",
                            fontFamily: "monospace",
                            color: form.issuer ? "inherit" : "#888",
                        }}
                    />
                </div>
                <button onClick={handleRecordHash}>Record Hash</button>{" "}
            </section>

            <section style={{ marginBottom: "1rem" }}>
                <h2> Verify Document </h2>
                <div>
                    <input type="file" onChange={handleFileChange} /> {/*TODO*/}
                </div>
                <div
                    style={{
                        width: "480px",
                        marginTop: "0.5rem",
                        fontFamily: "monospace",
                        color: form.docHash ? "inherit" : "#888",
                        wordBreak: "break-all",
                    }}
                >
                    <strong>Document Hash Result: </strong>
                    <input
                        placeholder="0x... (66 chars)"
                        value={form.docHash}
                        onChange={(e) =>
                            updateForm({ docHash: e.target.value })
                        }
                        style={{
                            width: "480px",
                            fontFamily: "monospace",
                            color: form.issuer ? "inherit" : "#888",
                        }}
                    />
                    <br></br>
                    <strong>Issuer Address: </strong>
                    <input
                        placeholder="Issuer address (0x...)"
                        value={form.issuer}
                        onChange={(e) => updateForm({ issuer: e.target.value })}
                        style={{
                            width: "480px",
                            fontFamily: "monospace",
                            color: form.issuer ? "inherit" : "#888",
                        }}
                    />
                </div>
                <button onClick={handleVerifyDoc}>Verify Doc</button>{" "}
            </section>

            <section style={{ marginBottom: "1rem" }}>
                <h2> Find All Record From Document Hash </h2>
                <button onClick={handleFindRecordsByHash}>
                    Find All Records
                </button>{" "}
                {/* <button onClick={() => setLogs("")}>Clear Log</button> */}
            </section>

            {/* <pre>{logs}</pre> */}
        </main>
    );
}
