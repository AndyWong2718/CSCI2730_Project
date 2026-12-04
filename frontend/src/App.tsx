import "viem/window";
import {
    useState,
    useEffect,
    type ChangeEvent,
    type Dispatch,
    type SetStateAction,
} from "react";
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
    connectAndFetchWalletInfo,
    hashLocalFile,
    parseDocHash,
    parseIssuerAddress,
} from "./utils/docUtils";
import { log, runAsyncWithErrCaught } from "./utils/utils.ts";
import { RecordHashSection } from "./components/RecordHashSection";
import { VerifyDocSection } from "./components/VerifyDocSection";

function updateForm<S>(
    setForm: Dispatch<SetStateAction<S>>,
    patch: Partial<DocFormState>,
): void {
    setForm((prev) => ({ ...prev, ...patch }));
}

function handleFileChange<S>(
    setForm: Dispatch<SetStateAction<S>>,
    e: ChangeEvent<HTMLInputElement>,
): void {
    const file = e.target.files?.[0];
    if (!file) return;
    void runAsyncWithErrCaught("hashFileSha256", async () => {
        const { fileName, bytes, ext, docHash } = await hashLocalFile(file);
        updateForm(setForm, {
            docHash,
            fileType: ext || "(no file extension)",
        });
        log("Hashed File Locally", { fileName, bytes, docHash });
    });
}

export default function App() {
    const [connectedAccount, setConnectedAccount] = useState<string | null>(
        null,
    );

    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [formRecord, setFormRecord] = useState<DocFormState>(INITIAL_FORM);
    const [formVerify, setFormVerify] = useState<DocFormState>(INITIAL_FORM);
    // const [verifyOutput, setVerifyOutput] = useState<VerifyOutput | null>(null);

    async function connectWalletAndShowOnUI(): Promise<void> {
        log("Requesting MetaMask Authorization & Chain Check...");
        const info = await connectAndFetchWalletInfo();
        setConnectedAccount(info.account);
        setIsWalletConnected(true);
        log("MetaMask Authorized", info);
    }

    function handleDisconnectWallet(): void {
        setConnectedAccount(null);
        setIsWalletConnected(false);
        log("Wallet Disconnected");
    }

    useEffect(() => {
        updateForm(setFormRecord, { issuer: connectedAccount || "" });
        if (connectedAccount !== null) {
            startListenForAccountChange();
        }
    }, [connectedAccount]);

    function startListenForAccountChange() {
        // call when connectedAccount !== null

        const ethereum = window.ethereum;
        if (!(ethereum !== undefined && ethereum.removeListener)) {
            return;
        }
        const handleAccountsChanged = (rawAccounts: unknown): void => {
            
            const accounts = rawAccounts as string[];
            const nextAccount = accounts[0];

            if (!nextAccount) {
                handleDisconnectWallet();
                return;
            }

            if (nextAccount.toLowerCase() !== connectedAccount!.toLowerCase()) {
                setIsWalletConnected(true);
                setConnectedAccount(nextAccount);
                log("MetaMask Account Changed", { account: nextAccount });
                alert("account changed and reconnected");
            }
        };

        ethereum.removeListener("accountsChanged", handleAccountsChanged);
        ethereum.on("accountsChanged", handleAccountsChanged);
    }

    

    function handleRecordHash(): void {
        void runAsyncWithErrCaught("recordHash", async () => {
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

    

    

    return (
        <main style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
            <h1>Document Verifier</h1>
            <p>
                Chain: {ACTIVE_CHAIN.name} ({ACTIVE_CHAIN.id}) | Contract:{" "}
                {CONTRACT_ADDRESS}
            </p>
            <hr />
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
                        isWalletConnected={isWalletConnected}
                        onConnectWallet={() =>
                            void runAsyncWithErrCaught(
                                "connectIssuerWallet",
                                connectWalletAndShowOnUI,
                            )
                        }
                        onDisconnectWallet={handleDisconnectWallet}
                        onUpdateForm={(patch) =>
                            updateForm(setFormRecord, patch)
                        }
                        onFileChange={(e) => handleFileChange(setFormRecord, e)}
                        onRecordHash={handleRecordHash}
                    />
                </div>

                <div style={{ minWidth: 0 }}>
                    <VerifyDocSection
                        form={formVerify}
                        onUpdateForm={(patch) =>
                            updateForm(setFormVerify, patch)
                        }
                        onFileChange={(e) => handleFileChange(setFormVerify, e)}
                    />
                </div>
            </div>
        </main>
    );
}
