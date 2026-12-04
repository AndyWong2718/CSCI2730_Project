import { useState, type ChangeEvent } from "react";
import type { DocFormState } from "../types";
import { IssuedByMe } from "./IssuedByMe";


interface RecordHashSectionProps {
    form: DocFormState;
    isWalletConnected: boolean;
    onConnectWallet: () => void;
    onDisconnectWallet: () => void;
    onUpdateForm: (patch: Partial<DocFormState>) => void;
    onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onRecordHash: () => void;
}

export function RecordHashSection({
    form,
    isWalletConnected,
    onConnectWallet,
    onDisconnectWallet,
    onUpdateForm,
    onFileChange,
    onRecordHash,
}: RecordHashSectionProps) {
    const [showConfirm, setShowConfirm] = useState(false);

    function handleConfirmRecord(): void {
        setShowConfirm(false);
        onRecordHash();
    }

    return (
        <section style={{ marginBottom: "1rem" }}>
            <h2>Record Hash</h2>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    marginBottom: "0.5rem",
                    flexWrap: "wrap",
                }}
            >
                <button
                    onClick={
                        isWalletConnected ? onDisconnectWallet : onConnectWallet
                    }
                >
                    {isWalletConnected ? "Disconnect Wallet" : "Connect Wallet"}
                </button>
                <span style={{ fontSize: "0.9rem" }}>
                    {isWalletConnected ? "Connected" : "Not Connected"}
                </span>
            </div>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem",
                    alignItems: "flex-start",
                }}
            >
                <input type="file" onChange={onFileChange} />
            </div>

            <div
                style={{
                    marginTop: "0.5rem",
                    fontFamily: "monospace",
                    whiteSpace: "nowrap",
                    overflowX: "auto",
                }}
            >
                <div>
                    <strong>Document Hash Result: </strong>
                    <span style={{ color: form.docHash ? "inherit" : "#888" }}>
                        {form.docHash || "0x... (66 chars)"}
                    </span>
                </div>
                <div>
                    <strong>Issuer Address: </strong>
                    <span style={{ color: form.issuer ? "inherit" : "#888" }}>
                        {form.issuer || "0x..."}
                    </span>
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.25rem",
                    margin: "0.5rem 0",
                    maxWidth: "480px",
                }}
            >
                <input
                    placeholder="File type"
                    value={form.fileType}
                    onChange={(e) => onUpdateForm({ fileType: e.target.value })}
                    style={{ fontFamily: "monospace" }}
                />
                <input
                    placeholder="Description"
                    value={form.description}
                    onChange={(e) =>
                        onUpdateForm({ description: e.target.value })
                    }
                    style={{ fontFamily: "monospace" }}
                />
            </div>

            <button onClick={() => setShowConfirm(true)}> Record Hash</button>

            <IssuedByMe
                isWalletConnected={isWalletConnected}
                issuer={form.issuer}
            />

            {showConfirm && (
                <div
                    onClick={() => setShowConfirm(false)}
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.45)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1000,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            backgroundColor: "#fff",
                            color: "#111",
                            padding: "1.25rem",
                            borderRadius: "8px",
                            width: "90%",
                            maxWidth: "480px",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
                        }}
                    >
                        <h3 style={{ marginTop: 0 }}>Confirm Record Hash</h3>
                        <p
                            style={{
                                fontSize: "0.9rem",
                                marginBottom: "0.75rem",
                            }}
                        >
                            This will submit an on-chain transaction. Please
                            double-check the details:
                        </p>

                        <div
                            style={{
                                fontFamily: "monospace",
                                fontSize: "0.85rem",
                                wordBreak: "break-all",
                                display: "flex",
                                flexDirection: "column",
                                gap: "0.35rem",
                                padding: "0.75rem",
                                backgroundColor: "#f5f5f5",
                                borderRadius: "6px",
                                marginBottom: "1rem",
                            }}
                        >
                            <div>
                                <strong>Document Hash: </strong>
                                {form.docHash || "(empty)"}
                            </div>
                            <div>
                                <strong>Issuer: </strong>
                                {form.issuer || "(will prompt MetaMask)"}
                            </div>
                            <div>
                                <strong>File Type: </strong>
                                {form.fileType || "—"}
                            </div>
                            <div>
                                <strong>Description: </strong>
                                {form.description || "—"}
                            </div>
                        </div>

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "flex-end",
                                gap: "0.5rem",
                            }}
                        >
                            <button onClick={() => setShowConfirm(false)}> Cancel </button>
                            <button onClick={handleConfirmRecord}> Confirm & Record </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
