import { useState, useEffect, type ChangeEvent, type Dispatch, type SetStateAction } from "react";
import { CONTRACT_ADDRESS } from "./eth/clients";
import {
    findRecordsByHash,
    recordHash,
    verifyDoc,
    waitForBlockOfTxBeMined,
} from "./eth/verifier";
import { ACTIVE_CHAIN } from "./eth/config";
import { INITIAL_FORM, type DocFormState } from "./components/types";
import {
    checkContractDeployment,
    connectAndFetchWalletInfo,
    formatLogEntry,
    hashLocalFile,
    parseDocHash,
    parseIssuerAddress,
} from "./utils/docUtils";
import { WalletSection } from "./components/WalletSection";
import { RecordHashSection } from "./components/RecordHashSection";
import { VerifyDocSection } from "./components/VerifyDocSection";
import { FindRecordsSection } from "./components/FindRecordsSection";

export default function App() {
    const [walletStatus, setWalletStatus] = useState("Not connected");
    const [formRecord, setFormRecord] = useState<DocFormState>(INITIAL_FORM);
    const [formVerify, setFormVerify] = useState<DocFormState>(INITIAL_FORM);

    function updateForm<S>(setForm: Dispatch<SetStateAction<S>>, patch: Partial<DocFormState>): void {
        setForm((prev) => ({ ...prev, ...patch }));
    }

    function log(title: string, payload?: unknown): void {
        console.log(formatLogEntry(title, payload));
    }

    async function runAction(label: string, fn: () => Promise<void>): Promise<void> {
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
        updateForm(setFormRecord, { issuer: info.account });
        log("MetaMask Authorized", info);
    }

    useEffect(() => {
        void runAction("RPC Check", async () => {
            const status = await checkContractDeployment();
            log("RPC & Contract Check", status);
        });
    }, []);

    function handleFileChange<S>(setForm: Dispatch<SetStateAction<S>>, e: ChangeEvent<HTMLInputElement>): void {
        const file = e.target.files?.[0];
        if (!file) return;
        void runAction("hashFileSha256", async () => {
            const { fileName, bytes, ext, docHash } = await hashLocalFile(file);
            updateForm(setForm, { docHash, fileType: ext || "(no file extension)" });
            log("Hashed File Locally", { fileName, bytes, docHash });
        });
    }

    // function handleSampleHash(): void {
    //     const hash = generateRandomHash();
    //     updateForm({ docHash: hash, fileType: "(no file extension)" });
    //     log("Generated Random Hash", { docHash: hash });
    // }

    function handleRecordHash(): void {
        void runAction("recordHash", async () => {
            const docHash = parseDocHash(formRecord.docHash);
            await connectWalletAndShowOnUI();
            log("Simulating & Requesting MetaMask Signature...", {
                docHash,
                fileType: formRecord.fileType,
                description: formRecord.description,
            });
            const { txHash, issuer } = await recordHash(
                docHash,
                formRecord.fileType,
                formRecord.description,
            );
            log("Transaction Broadcast (Pending)", { txHash, issuer });
            const receipt = await waitForBlockOfTxBeMined(txHash);
            log("Transaction Mined", { txHash, ...receipt });
        });
    }

    function handleVerifyDoc(): void {
        void runAction("verifyDoc", async () => {
            const hash = parseDocHash(formVerify.docHash);
            const validIssuer = parseIssuerAddress(formVerify.issuer);
            const result = await verifyDoc(hash, validIssuer);
            log("verifyDoc Result", result);
        });
    }

    function handleFindRecordsByHash(): void {
        void runAction("findRecordsByHash", async () => {
            const docHash = parseDocHash(formVerify.docHash);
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

            <WalletSection
                walletStatus={walletStatus}
                onConnect={() =>
                    void runAction("connectIssuerWallet", connectWalletAndShowOnUI)
                }
            />
            <hr></hr>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
                    gap: "2rem",
                    alignItems: "start",
                }}
            >
                <div style={{ minWidth: 0 }}>
                    <RecordHashSection
                        form={formRecord}
                        onUpdateForm={(patch) => updateForm(setFormRecord, patch)}
                        onFileChange={(e) => handleFileChange(setFormRecord, e)}
                        onRecordHash={handleRecordHash}
                    />
                </div>

                <div style={{ minWidth: 0 }}>
                    <VerifyDocSection
                        form={formVerify}
                        onUpdateForm={(patch) => updateForm(setFormVerify, patch)}
                        onFileChange={(e) => handleFileChange(setFormVerify, e)}
                        onVerifyDoc={handleVerifyDoc}
                        onFindRecords={handleFindRecordsByHash}
                    />
                </div>
            </div>
        </main>
    );

}
