import type { Address } from "viem";
import type { VrRecord } from "../../eth/VerifierTypes/Common";

export type VerifyOutputWithIssuer = {
    isWithIssuer: true;
    verified: boolean;
    record: VrRecord | undefined;
};
export type VerifyOutputWithoutIssuer = {
    isWithIssuer: false;
    verified: boolean;
    records: ({issuer: Address} | VrRecord)[];
};

export type VerifyOutput = VerifyOutputWithIssuer | VerifyOutputWithoutIssuer;

export type VerifyResultCardProps = {
    output: VerifyOutput | null;
};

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

export function VerifyResultCard({ output }: VerifyResultCardProps) {
    if (!output) {
        return null;
    }

    const accentColor = output.verified ? "#2e7d32" : "#c62828";
    const bgColor = output.verified ? "#f1f8e9" : "#ffebee";

    const records = output.isWithIssuer
        ? (output.record ? [output.record] : [])
        : (output.records);

        return (
        <div
            style={{
                marginTop: "1rem",
                padding: "0.75rem 1rem",
                borderRadius: "6px",
                border: `1px solid ${accentColor}`,
                backgroundColor: bgColor,
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    fontWeight: "bold",
                    fontSize: "1rem",
                    color: accentColor,
                    marginBottom: records.length > 0 ? "0.5rem" : 0,
                }}
            >
                {output.verified
                    ? output.isWithIssuer
                        ? "Document Is Verified"
                        : "Document Is Issued by:"
                    : "Document Is Not Verified"}
            </div>

            {records.length > 0 && (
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
                                    index > 0 ? "1px solid #ccc" : "none",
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
            )}
        </div>
    );

}