import { useState, type ChangeEvent } from "react";
import type { DocFormState } from "./types";

interface VerifyDocSectionProps {
    form: DocFormState;
    onUpdateForm: (patch: Partial<DocFormState>) => void;
    onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onVerifyDoc: () => void;
    onFindRecords: () => void;
}

export function VerifyDocSection({
    form,
    onUpdateForm,
    onFileChange,
    onVerifyDoc,
    onFindRecords,
}: VerifyDocSectionProps) {
    const [withIssuer, setWithIssuer] = useState(true);

    function handleSubmit(): void {
        if (withIssuer) {
            onVerifyDoc();
        } else {
            onFindRecords();
        }
    }

    return (
        <section style={{ marginBottom: "1rem" }}>
            <h2>Verify Document</h2>
            <input type="file" onChange={onFileChange} />

            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.4rem",
                    margin: "0.5rem 0",
                    maxWidth: "480px",
                }}
            >
                <label style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <input
                        type="checkbox"
                        checked={withIssuer}
                        onChange={(e) => setWithIssuer(e.target.checked)}
                    />
                    Verify with specific issuer
                </label>

                <label>
                    <strong>Document Hash Result: </strong>
                    <input
                        placeholder="0x... (66 chars)"
                        value={form.docHash}
                        onChange={(e) => onUpdateForm({ docHash: e.target.value })}
                        style={{ width: "100%", fontFamily: "monospace" }}
                    />
                </label>

                {withIssuer && (
                    <label>
                        <strong>Issuer Address: </strong>
                        <input
                            placeholder="Issuer address (0x...)"
                            value={form.issuer}
                            onChange={(e) => onUpdateForm({ issuer: e.target.value })}
                            style={{ width: "100%", fontFamily: "monospace" }}
                        />
                    </label>
                )}
            </div>

            <button onClick={handleSubmit}>
                {withIssuer ? "Verify Doc" : "Find All Records"}
            </button>
        </section>
    );
}
