import { useState, useEffect, type Dispatch, type SetStateAction } from "react";
import {
    log,
    pickRecordFields,
    runAsyncWithErrCaught,
} from "../../utils/utils";
import { parseIssuerAddress } from "../../utils/docUtils";
import * as verifier from "../../eth/verifier";
import * as msg from "../messages";
import "../styles/records.css";
import type { Address } from "viem";

type IssuedByMePropsWalletConnected = {
    isWalletConnected: true;
    issuer: Address;
}
type IssuedByMePropsWalletNotConnected = {
    isWalletConnected: false;
    issuer: null;
}
type IssuedByMeProps = IssuedByMePropsWalletConnected | IssuedByMePropsWalletNotConnected;



export function IssuedByMe({ isWalletConnected, issuer }: IssuedByMeProps) {
    const [records, setRecords] = useState<Record<string, unknown>[] | null>(
        null,
    );

    // Auto-clear results when the user disconnects or switches MetaMask accounts
    useEffect(() => {
        setRecords(null);
    }, [isWalletConnected, issuer]);

    return (
        <div className="issued-by-me">
            <button
                disabled={!isWalletConnected}
                onClick={() => handleFindRecordsByIssuer(issuer!, setRecords)} // issuer always is non-null when the button is abled (i.e.: isWalletConnected=true)
                title={
                    isWalletConnected
                        ? "View all records issued by the connected wallet"
                        : "Connect your wallet first"
                }
            >
                Records Issued By Me
            </button>

            {records !== null && (
                <div className="record-card record-card--neutral">
                    <div
                        className={`record-card__title record-card__title--neutral${
                            records.length > 0
                                ? " record-card__title--has-items"
                                : ""
                        }`}
                    >
                        {records.length > 0
                            ? `Issued Records (${records.length})`
                            : "No records issued by this account yet."}
                    </div>

                    <div className="record-card__list">
                        {records.map((record, index) => (
                            <div key={index} className="record-card__item">
                                {Object.entries(record).map(([key, value]) => (
                                    <div
                                        key={key}
                                        className="record-card__field"
                                    >
                                        <strong>{formatLabel(key)}: </strong>
                                        <span>{formatValue(key, value)}</span>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function formatLabel(key: string): string {
    return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
}

function formatValue(key: string, value: unknown): string {
    if (value === null || value === undefined || value === "") {
        return "—";
    }
    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }
    if (
        (typeof value === "bigint" || typeof value === "number") &&
        key.toLowerCase().includes("time")
    ) {
        const ms = Number(value) * (Number(value) < 1e12 ? 1000 : 1);
        return new Date(ms).toLocaleString();
    }
    return String(value);
}

function handleFindRecordsByIssuer(
    issuer: string,
    setRecords: Dispatch<SetStateAction<Record<string, unknown>[] | null>>,
): void {
    setRecords(null);
    void runAsyncWithErrCaught("findRecordsByIssuer", async () => {
        const validIssuer = parseIssuerAddress(issuer);
        if (validIssuer === null) {
            alert(msg.INVALID_ISSUER_MSG);
            return;
        }
        // Replace with your exact function name in eth/verifier.ts if different
        const records = await verifier.findRecordsByIssuer(validIssuer);
        log(`findRecordsByIssuer (${records.length} found)`, records);
        setRecords(
            pickRecordFields(
                records,
                ["docHash", "timestamp", "fileType", "description"],
                true,
            ),
        );
    });
}