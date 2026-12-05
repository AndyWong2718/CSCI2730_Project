import { useEffect, useState, type ChangeEvent } from "react";
import { DOC_INFOS_INITIAL, type DocInfos } from "../types";
import { IssuedByMe } from "./IssuedByMe";
import * as verifier from "../../eth/verifier";
import {
    connectWalletAndFetchAccountInfo,
    parseDocHash,
} from "../../utils/docUtils";
import { log, runAsyncWithErrCaught, textEncoder } from "../../utils/utils";
import * as helpers from "../helpers";
import { INVALID_DOC_HASH_MSG } from "../messages";
import "../styles/sections.css";
import "../styles/modal.css";
import type { RecordHashRequest } from "../../eth/VerifierTypes/Request";
import type { Address, WalletClient } from "viem";
import { disconnectIssuerWallet } from "../../eth/clients";

export function RecordHashSection() {
    const [docInfos, setDocInfos] = useState<DocInfos>(DOC_INFOS_INITIAL);
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [issuer, setIssuer] = useState<Address | null>(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [checkFormResult, setCheckFormResult] = useState<CheckFormResult>(
        CHECK_FORM_RESULT_NOT_OK,
    );

    useEffect(() => {
        if (issuer === null) {
            return;
        }
        return startListenForAccountChange();
    }, [issuer]);

    async function connectWalletAccountAndShowOnUI(): Promise<void> {
        log("Requesting MetaMask Authorization & Chain Check...");
        const info = await connectWalletAndFetchAccountInfo();
        setIssuer(info.account);
        setIsWalletConnected(true);
        log("MetaMask Authorized", info);
    }

    async function handleDisconnectWallet(): Promise<void> {
        setIssuer(null);
        setIsWalletConnected(false);
        await disconnectIssuerWallet();
        log("Wallet Disconnected");
    }

    function startListenForAccountChange() {
        // call when issuer !== null

        const ethereum = window.ethereum;
        if (!(ethereum !== undefined && ethereum.removeListener)) {
            return;
        }
        const handleAccountsChanged = (rawAccounts: unknown): void => {
            const accounts = rawAccounts as Address[];
            const nextAccount = accounts[0];

            if (!nextAccount) {
                handleDisconnectWallet();
                return;
            }

            if (nextAccount.toLowerCase() !== issuer!.toLowerCase()) {
                setIsWalletConnected(true);
                setIssuer(nextAccount);
                log("MetaMask Account Changed", { account: nextAccount });
                alert("account changed and reconnected");
            }
        };

        ethereum.on("accountsChanged", handleAccountsChanged);

        return () => {
            ethereum.removeListener("accountsChanged", handleAccountsChanged);
        };
    }

    function updateForm(
        formChanges: {
            docInfos?: Partial<DocInfos>;
            issuer?: Address | null;
        },
        invalidate: boolean = true,
    ) {
        setDocInfos({ ...docInfos, ...formChanges.docInfos });
        if (invalidate) {
            setCheckFormResult(CHECK_FORM_RESULT_NOT_OK);
        }
    }

    async function handleFileChange(
        e: ChangeEvent<HTMLInputElement, HTMLInputElement>,
    ) {
        const newDocInfos = await helpers.getDocInfoWhenDocChange(e);
        if (newDocInfos === null) {
            updateForm({docInfos: DOC_INFOS_INITIAL});
        } else {
            updateForm({docInfos: {
                docHash: newDocInfos.docHash,
                fileType: newDocInfos.ext || "(no file extension)",
                description: "filename: " + newDocInfos.filename + "; file_size: " + newDocInfos.bytes + "B;"
            }});
        }
    }

    async function handleRecordHash(): Promise<void> {
        if (!checkFormResult.ok) {
            const tmp = await checkForm(docInfos, connectWalletAccountAndShowOnUI);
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
            alert("Transaction Broadcasted. Waiting for Confirm...");
            const receipt = await verifier.waitForBlockOfTxBeMined(txHash);
            if (receipt.confirmed) {
                alert("Transaction Confirmed!");
            } else {
                alert("Transaction Failed");
            }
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
                            ? handleDisconnectWallet
                            : () =>
                                  void runAsyncWithErrCaught(
                                      "connectIssuerWallet",
                                      connectWalletAccountAndShowOnUI,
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
                            docInfos.docHash ? "" : " hash-meta-empty"
                        }`}
                    >
                        {docInfos.docHash || "0x... (66 chars)"}
                    </div>
                </div>
                <div>
                    <div className="field-label">Issuer Address:</div>
                    <div
                        className={`hash-meta__value${
                            issuer ? "" : " hash-meta-empty"
                        }`}
                    >
                        {issuer || "0x..."}
                    </div>
                </div>
            </div>

            <div className="form-fields form-fields--compact">
                <input
                    className="mono-input"
                    placeholder="File type"
                    value={docInfos.fileType}
                    onChange={(e) =>
                        updateForm({ docInfos: { fileType: e.target.value } })
                    }
                />
                <input
                    className="mono-input"
                    placeholder="Description"
                    value={docInfos.description}
                    onChange={(e) =>
                        updateForm({
                            docInfos: { description: e.target.value },
                        })
                    }
                />
            </div>

            <button onClick={handleRecordHash}> Record Hash</button>

            {isWalletConnected && issuer !== null ? (
                <IssuedByMe isWalletConnected={true} issuer={issuer} />
            ) : (
                <IssuedByMe isWalletConnected={false} issuer={null} />
            )}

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
                                {docInfos.docHash || "(empty)"}
                            </div>
                            <div>
                                <strong>Issuer: </strong>
                                {issuer || "(will prompt MetaMask)"}
                            </div>
                            <div>
                                <strong>File Type: </strong>
                                {docInfos.fileType || "—"}
                            </div>
                            <div>
                                <strong>Description: </strong>
                                {docInfos.description || "—"}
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

const CHECK_FORM_RESULT_NOT_OK: CheckFormResultNotOk = {
    ok: false,
    infoToPass: undefined,
};

/**
 * @returns if succeed, `{walletClient, account, request}` from {@link recordHash_simulate}, else, null
 */
async function checkForm(
    form: DocInfos,
    connectWalletAccountAndShowOnUI: () => Promise<void>,
): Promise<{
    walletClient: WalletClient;
    account: Address;
    request: RecordHashRequest;
} | null> {
    const ret = await runAsyncWithErrCaught("verifier.recordHash", async () => {
        const docHash = (form.docHash === null ? null : parseDocHash(form.docHash));
        if (docHash === null) {
            alert(INVALID_DOC_HASH_MSG);
            return null;
        }
        const fileTypeByteSize = textEncoder.encode(form.fileType).length;
        if (fileTypeByteSize > verifier.FILE_TYPE_MAX_BYTES) {
            alert("File Type Too Long! Limit: " + verifier.FILE_TYPE_MAX_BYTES + ", Current Length: " + fileTypeByteSize);
            return null;
        }
        const descriptionByteSize = textEncoder.encode(form.description).length;
        if (descriptionByteSize > verifier.DESCRIPTION_MAX_BYTES) {
            alert("Description Too Long! Limit: " + verifier.DESCRIPTION_MAX_BYTES + ", Current Length: " + descriptionByteSize);
            return null;
        }
        await connectWalletAccountAndShowOnUI();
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