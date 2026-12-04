import { useState, type ChangeEvent, type Dispatch, type SetStateAction } from "react";
import type { DocFormState } from "../types";
import { log, runAsyncWithErrCaught } from "../../utils/utils";
import { parseDocHash, parseIssuerAddress } from "../../utils/docUtils";
import * as verifier from "../../eth/verifier";
import { VerifyResultCard, type VerifyOutput, } from "./VerifyResultCard";
import * as msg from "../messages"
import { updateForm } from "../helpers";

interface VerifyDocSectionProps {
    form: DocFormState;
    onUpdateForm: (patch: Partial<DocFormState>) => void;
    onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
}


function handleVerifyDoc(
    form: VerifyDocSectionProps["form"], 
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>
): void {
    setVerifyOutput(null);
    void runAsyncWithErrCaught("verifyDoc", async () => {
        const docHash = parseDocHash(form.docHash);
        const validIssuer = parseIssuerAddress(form.issuer);
        if (docHash === null) { 
            alert(msg.INVALID_DOC_HASH_MSG);
            return;
        }
        if (validIssuer === null) {
            alert(msg.INVALID_ISSUER_MSG);
            return;
        }
        const result = await verifier.verifyDoc(docHash, validIssuer);
        log("verifyDoc Result", result);
        setVerifyOutput({
            isWithIssuer: true, 
            verified: result.isRecorded,
            record: result.record
        });
    });
}

function handleFindRecordsByHash(
    form: VerifyDocSectionProps["form"], 
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>
): void {
    setVerifyOutput(null);
    void runAsyncWithErrCaught("findRecordsByHash", async () => {
        const docHash = parseDocHash(form.docHash);
        if (docHash === null) { 
            alert(msg.INVALID_DOC_HASH_MSG);
            return;
        }
        const records = await verifier.findRecordsByHash(docHash);
        log(`findRecordsByHash (${records.length} found)`, records);
        const found: boolean = records.length > 0;
        setVerifyOutput({
            isWithIssuer: false,
            verified: found,
            records: records.map(
                (record) => { return {
                    issuer: record.issuer, 
                    timestamp: record.timestamp,
                    fileType: record.fileType,
                    description: record.description,
                }; }) 
        });
    });
    

}

export function VerifyDocSection({
    form,
    onUpdateForm,
    onFileChange,
}: VerifyDocSectionProps) {
    const [withIssuer, setWithIssuer] = useState(true);
    const [verifyOutput, setVerifyOutput] = useState<VerifyOutput | null>(null);

    function handleSubmit(): void {
        if (withIssuer) {
            handleVerifyDoc(form, setVerifyOutput);
        } else {
            handleFindRecordsByHash(form, setVerifyOutput);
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
            <VerifyResultCard output={verifyOutput} />
        </section>
    );
}
