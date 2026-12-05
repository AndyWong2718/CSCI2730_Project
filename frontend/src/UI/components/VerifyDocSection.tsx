import { useState, type Dispatch, type SetStateAction } from "react";
import { INITIAL_FORM, type DocFormState } from "../types";
import {
    log,
    pickRecordFields,
    runAsyncWithErrCaught,
} from "../../utils/utils";
import { parseDocHash, parseIssuerAddress } from "../../utils/docUtils";
import * as verifier from "../../eth/verifier";
import { VerifyResultCard, type VerifyOutput } from "./VerifyResultCard";
import { handleFileChange, updateForm } from "../helpers";
import * as msg from "../messages";
import "../styles/sections.css";

function handleVerifyDoc(
    form: DocFormState,
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>,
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
            record: result.record,
        });
    });
}

function handleFindRecordsByHash(
    form: DocFormState,
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>,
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
            records: pickRecordFields(
                records,
                ["issuer", "timestamp", "fileType", "description"],
                true,
            ),
        });
    });
}

export function VerifyDocSection() {
    const [form, setForm] = useState<DocFormState>(INITIAL_FORM);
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
        <section className="doc-section">
            <h2>Verify Document</h2>
            <input
                type="file"
                onChange={(e) =>
                    handleFileChange(
                        (patch: Partial<DocFormState>) =>
                            updateForm(setForm, patch),
                        e,
                    )
                }
            />

            <div className="form-fields">
                <label className="checkbox-label">
                    <input
                        type="checkbox"
                        checked={withIssuer}
                        onChange={(e) => setWithIssuer(e.target.checked)}
                    />
                    Verify with specific issuer
                </label>

                <label>
                    <span className="field-label">Document Hash:</span>
                    <input
                        className="mono-input mono-input--full"
                        placeholder="0x... (66 chars)"
                        value={form.docHash}
                        onChange={(e) =>
                            updateForm(setForm, { docHash: e.target.value })
                        }
                    />
                </label>

                {withIssuer && (
                    <label>
                        <span className="field-label">Issuer Address:</span>
                        <input
                            className="mono-input mono-input--full"
                            placeholder="Issuer address (0x...)"
                            value={form.issuer}
                            onChange={(e) =>
                                updateForm(setForm, { issuer: e.target.value })
                            }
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
