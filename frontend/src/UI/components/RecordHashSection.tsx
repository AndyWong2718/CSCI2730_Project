import { useEffect, useState, type ChangeEvent } from "react";
import { INITIAL_FORM, type DocFormState } from "../types";
import { IssuedByMe } from "./IssuedByMe";
import * as verifier from "../../eth/verifier";
import { parseDocHash } from "../../utils/docUtils";
import { log, runAsyncWithErrCaught } from "../../utils/utils";
import * as helpers from "../helpers";
import { INVALID_DOC_HASH_MSG } from "../messages";
import "../styles/sections.css";
import "../styles/modal.css";
import type { RecordHashRequest } from "../../eth/VerifierTypes/Request";
import type { Address, WalletClient } from "viem";

/**
 * type of infoToPass: {@link recordHash_simulate}
 */
type CheckFormResultOk = {
    ok: true;
    infoToPass: {
        walletClient: WalletClient;
        account: Address;
        request: RecordHashRequest;
    };
};
type CheckFormResultNotOk = {
    ok: false;
    infoToPass: undefined;
};
type CheckFormResult = CheckFormResultOk | CheckFormResultNotOk;
const CHECK_FORM_RESULT_INITIAL: CheckFormResultNotOk = {
    ok: false,
    infoToPass: undefined,
};

interface RecordHashSectionProps {
    connectedAccount: string | null;
    isWalletConnected: boolean;
    onConnectWallet: () => Promise<void>;
    onDisconnectWallet: () => void;
}

/**
 * @returns if succeed, `{walletClient, account, request}` from {@link recordHash_simulate}, else, null
 */
async function checkForm(
    form: DocFormState,
    onConnectWallet: RecordHashSectionProps["onConnectWallet"],
): Promise<{
    walletClient: WalletClient;
    account: Address;
    request: RecordHashRequest;
} | null> {
    const ret = await runAsyncWithErrCaught("verifier.recordHash", async () => {
        const docHash = parseDocHash(form.docHash);
        if (docHash === null) {
            alert(INVALID_DOC_HASH_MSG);
            return null;
        }
        await onConnectWallet();
        log("Simulating & Requesting MetaMask Signature...", {
            docHash,
            fileType: form.fileType,
            description: form.description,
        });
        const { walletClient, account, request } =
            await verifier.recordHash_simulate(
                docHash,
                form.fileType,
                form.description,
            );
        return { walletClient, account, request };
    });
    return ret;
}
export function RecordHashSection({
    connectedAccount,
    isWalletConnected,
    onConnectWallet,
    onDisconnectWallet,
}: RecordHashSectionProps) {
    const [form, setForm] = useState<DocFormState>(INITIAL_FORM);
    const [showConfirm, setShowConfirm] = useState(false);
    const [checkFormResult, setCheckFormResult] = useState<CheckFormResult>(
        CHECK_FORM_RESULT_INITIAL,
    );

    useEffect(() => {
        updateForm({ issuer: connectedAccount ?? "" });
    }, [connectedAccount]);

    function updateForm(
        patch: Partial<DocFormState>,
        invalidate: boolean = true,
    ) {
        helpers.updateForm(setForm, patch);
        if (invalidate) {
            setCheckFormResult({ ok: false, infoToPass: undefined });
        }
    }

    function handleFileChange(
        e: ChangeEvent<HTMLInputElement, HTMLInputElement>,
    ) {
        helpers.handleFileChange(
            (patch: Partial<DocFormState>) => updateForm(patch, true),
            e,
        );
    }

    async function handleRecordHash(): Promise<void> {
        if (!checkFormResult.ok) {
            const tmp = await checkForm(form, onConnectWallet);
            if (tmp === null) {
                return; // does not pass the check
            }
            setCheckFormResult({
                ok: true,
                infoToPass: tmp,
            });
        }
        setShowConfirm(true);
    }

    function handleConfirmRecordHash(): void {
        setShowConfirm(false);
        if (checkFormResult.ok === false) {
            return;
        }
        void runAsyncWithErrCaught("verifier.recordHash", async () => {
            const { walletClient, account, request } = (
                checkFormResult as CheckFormResultOk
            ).infoToPass;
            const { txHash, issuer } = await verifier.recordHash_real(
                walletClient,
                account,
                request,
            );
            log("Transaction Broadcast (Pending)", { txHash, issuer });
            const receipt = await verifier.waitForBlockOfTxBeMined(txHash);
            log("Transaction Mined", { txHash, ...receipt });
        });
    }

    return (
        <section className="doc-section">
            <h2>Record Hash</h2>

            <div className="wallet-bar">
                <button
                    onClick={
                        isWalletConnected
                            ? onDisconnectWallet
                            : () =>
                                  void runAsyncWithErrCaught(
                                      "connectIssuerWallet",
                                      onConnectWallet,
                                  )
                    }
                >
                    {isWalletConnected ? "Disconnect Wallet" : "Connect Wallet"}
                </button>
                <span className="wallet-status">
                    {isWalletConnected ? "Connected" : "Not Connected"}
                </span>
            </div>

            <div className="file-input-group">
                <input type="file" onChange={(e) => handleFileChange(e)} />
            </div>

            <div className="hash-meta">
                <div>
                    <div className="field-label">Document Hash Result:</div>
                    <div
                        className={`hash-meta__value${
                            form.docHash ? "" : " hash-meta-empty"
                        }`}
                    >
                        {form.docHash || "0x... (66 chars)"}
                    </div>
                </div>
                <div>
                    <div className="field-label">Issuer Address:</div>
                    <div
                        className={`hash-meta__value${
                            form.issuer ? "" : " hash-meta-empty"
                        }`}
                    >
                        {form.issuer || "0x..."}
                    </div>
                </div>
            </div>

            <div className="form-fields form-fields--compact">
                <input
                    className="mono-input"
                    placeholder="File type"
                    value={form.fileType}
                    onChange={(e) => updateForm({ fileType: e.target.value })}
                />
                <input
                    className="mono-input"
                    placeholder="Description"
                    value={form.description}
                    onChange={(e) =>
                        updateForm({ description: e.target.value })
                    }
                />
            </div>

            <button onClick={handleRecordHash}> Record Hash</button>

            <IssuedByMe
                isWalletConnected={isWalletConnected}
                issuer={form.issuer}
            />

            {showConfirm && (
                <div
                    className="modal-backdrop"
                    onClick={() => setShowConfirm(false)}
                >
                    <div
                        className="modal-dialog"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 className="modal-title">Confirm Record Hash</h3>
                        <p className="modal-subtitle">
                            This will submit an on-chain transaction. Please
                            double-check the details:
                        </p>

                        <div className="modal-summary">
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

                        <div className="modal-actions">
                            <button onClick={() => setShowConfirm(false)}>
                                {" "}
                                Cancel{" "}
                            </button>
                            <button onClick={handleConfirmRecordHash}>
                                {" "}
                                Confirm & Record{" "}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
