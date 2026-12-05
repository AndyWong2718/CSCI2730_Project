import {
    useState,
    type ChangeEvent,
    type Dispatch,
    type SetStateAction,
} from "react";
import {
    DOC_INFOS_INITIAL as DOC_INFOS_INITIAL,
    type DocInfos,
} from "../types";
import {
    log,
    pickRecordFields,
    runAsyncWithErrCaught,
} from "../../utils/utils";
import { parseDocHash, parseIssuerAddress } from "../../utils/docUtils";
import * as verifier from "../../eth/verifier";
import { VerifyResultCard, type VerifyOutput } from "./VerifyResultCard";
import * as helpers from "../helpers";
import * as msg from "../messages";
import "../styles/sections.css";
import type { Address } from "viem";
import type { DocHash } from "../../eth/VerifierTypes/Common";

export function VerifyDocSection() {
    const [docInfos, setDocInfos] = useState<DocInfos>(DOC_INFOS_INITIAL);
    const [issuer, setIssuer] = useState<Address | null>(null);
    const [withIssuer, setWithIssuer] = useState(true);
    const [verifyOutput, setVerifyOutput] = useState<VerifyOutput | null>(null);

    function updateDocInfos(patch: Partial<DocInfos>) {
        setDocInfos({ ...docInfos, ...patch });
    }

    function handleSubmit(): void {
        if (withIssuer) {
            handleVerifyDoc(
                { docHash: docInfos.docHash, issuer: issuer },
                setVerifyOutput,
            );
        } else {
            handleFindRecordsByHash(docInfos, setVerifyOutput);
        }
    }

    return (
        <section className="doc-section">
            <h2>Verify Document</h2>
            <input
                type="file"
                onChange={async (e) => {
                    const newDocInfos =
                        await helpers.getDocInfoWhenDocChange(e);
                    if (newDocInfos === null) {
                        setDocInfos(DOC_INFOS_INITIAL);
                    } else {
                        setDocInfos({
                            docHash: newDocInfos.docHash,
                            fileType: newDocInfos.ext || "(no file extension)",
                            description:
                                "filename: " +
                                newDocInfos.filename +
                                "; file size: " +
                                newDocInfos.bytes +
                                "B;",
                        });
                    }
                }}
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
                        value={docInfos.docHash || ""}
                        onChange={(e) => handleDocHashChange(e, updateDocInfos)}
                    />
                </label>

                {withIssuer && (
                    <label>
                        <span className="field-label">Issuer Address:</span>
                        <input
                            className="mono-input mono-input--full"
                            placeholder="Issuer address (0x...)"
                            value={issuer ?? ""}
                            onChange={(e) => handleIssuerChange(e, setIssuer)}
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

function handleDocHashChange(
    changeEvent: ChangeEvent<HTMLInputElement, HTMLInputElement>,
    updateDocInfos: (patch: Partial<DocInfos>) => void,
) {
    const docHash = parseDocHash(changeEvent.target.value);
    if (docHash === null) {
        alert(msg.INVALID_ISSUER_MSG);
    }
    updateDocInfos({ docHash });
}

function handleIssuerChange(
    changeEvent: ChangeEvent<HTMLInputElement, HTMLInputElement>,
    setIssuer: Dispatch<SetStateAction<Address | null>>,
) {
    const issuer = parseIssuerAddress(changeEvent.target.value);
    if (issuer === null) {
        alert(msg.INVALID_ISSUER_MSG);
    }
    setIssuer(issuer);
}

function handleVerifyDoc(
    form: { docHash: DocHash | null; issuer: Address | null },
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>,
): void {
    setVerifyOutput(null);
    void runAsyncWithErrCaught("verifyDoc", async () => {
        const docHash = (form.docHash === null ? null : parseDocHash(form.docHash));
        if (docHash === null) {
            alert(msg.INVALID_DOC_HASH_MSG);
            return;
        }
        const issuer = (form.issuer === null ? null : parseIssuerAddress(form.issuer));
        if (issuer === null) {
            alert(msg.INVALID_ISSUER_MSG);
            return;
        }
        const result = await verifier.verifyDoc(docHash, issuer);
        log("verifyDoc Result", result);
        setVerifyOutput({
            isWithIssuer: true,
            verified: result.isRecorded,
            record: result.record,
        });
    });
}

function handleFindRecordsByHash(
    form: DocInfos,
    setVerifyOutput: Dispatch<SetStateAction<VerifyOutput | null>>,
): void {
    setVerifyOutput(null);
    void runAsyncWithErrCaught("findRecordsByHash", async () => {
        const docHash = (form.docHash === null ? null : parseDocHash(form.docHash));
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
