import {
    useState,
    useEffect,
    type Dispatch,
    type SetStateAction,
} from "react";
import { log, runAsyncWithErrCaught } from "../../utils/utils";
import { parseIssuerAddress } from "../../utils/docUtils";
import * as verifier from "../../eth/verifier";
import * as msg from "../messages";

interface IssuedByMeProps {
    isWalletConnected: boolean;
    issuer: string;
}

function formatLabel(key: string): string {
    return key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (c) => c.toUpperCase());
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
        setRecords(records.map((record) => {
            return {
                docHash: record.docHash,
                timestamp: record.timestamp,
                fileType: record.fileType,
                description: record.description
        }}).reverse() as unknown as Record<string, unknown>[]);
    });
}

export function IssuedByMe({ isWalletConnected, issuer }: IssuedByMeProps) {
    const [records, setRecords] = useState<Record<string, unknown>[] | null>(
        null,
    );

    // Auto-clear results when the user disconnects or switches MetaMask accounts
    useEffect(() => {
        setRecords(null);
    }, [isWalletConnected, issuer]);

        return (
        <div style={{ marginTop: "0.75rem" }}>
            <button
                disabled={!isWalletConnected}
                onClick={() => handleFindRecordsByIssuer(issuer, setRecords)}
                title={
                    isWalletConnected
                        ? "View all records issued by the connected wallet"
                        : "Connect your wallet first"
                }
            >
                Records Issued By Me
            </button>

            {records !== null && (
                <div
                    style={{
                        marginTop: "0.75rem",
                        padding: "0.75rem 1rem",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        backgroundColor: "#f9f9f9",
                        maxWidth: "480px",
                        boxSizing: "border-box",
                    }}
                >
                    <div
                        style={{
                            fontWeight: "bold",
                            marginBottom: records.length > 0 ? "0.5rem" : 0,
                        }}
                    >
                        {records.length > 0
                            ? `Issued Records (${records.length})`
                            : "No records issued by this account yet."}
                    </div>

                    <div
                        style={{
                            maxHeight: "260px",
                            overflowY: "auto",
                            paddingRight: "0.25rem",
                        }}
                    >
                        {records.map((record, index) => (
                            <div
                                key={index}
                                style={{
                                    paddingTop: index > 0 ? "0.5rem" : 0,
                                    marginTop: index > 0 ? "0.5rem" : 0,
                                    borderTop:
                                        index > 0 ? "1px solid #ddd" : "none",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "0.25rem",
                                    fontSize: "0.9rem",
                                }}
                            >
                                {Object.entries(record).map(([key, value]) => (
                                    <div
                                        key={key}
                                        style={{ wordBreak: "break-all" }}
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
