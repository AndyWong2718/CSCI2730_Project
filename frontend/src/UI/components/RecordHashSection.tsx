import type { ChangeEvent } from "react";
import type { DocFormState } from "../types";
import { runAsyncWithErrCaught } from "../../utils/utils";
import { parseDocHash } from "../../utils/docUtils";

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
                <span style={{ fontSize: "0.9rem" }}>{isWalletConnected? "Connected": "Not Connected"}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "flex-start" }}>
                <input type="file" onChange={onFileChange} />
            </div>

            <div style={{ marginTop: "0.5rem", fontFamily: "monospace", whiteSpace: "nowrap", overflowX: "auto" }}>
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

            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", margin: "0.5rem 0", maxWidth: "480px" }}>
                <input
                    placeholder="File type"
                    value={form.fileType}
                    onChange={(e) => onUpdateForm({ fileType: e.target.value })}
                    style={{ fontFamily: "monospace" }}
                />
                <input
                    placeholder="Description"
                    value={form.description}
                    onChange={(e) => onUpdateForm({ description: e.target.value })}
                    style={{ fontFamily: "monospace" }}
                />
            </div>

            <button onClick={onRecordHash}>Record Hash</button>
        </section>
    );
}
