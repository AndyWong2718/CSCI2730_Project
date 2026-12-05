import type { Address } from "viem";
import type { VrRecord } from "../../eth/VerifierTypes/Common";
import "../styles/records.css";

export type VerifyOutputWithIssuer = {
    isWithIssuer: true;
    verified: boolean;
    record: VrRecord | undefined;
};
export type VerifyOutputWithoutIssuer = {
    isWithIssuer: false;
    verified: boolean;
    records: ({ issuer: Address } | VrRecord)[];
};

export type VerifyOutput = VerifyOutputWithIssuer | VerifyOutputWithoutIssuer;

export type VerifyResultCardProps = {
    output: VerifyOutput | null;
};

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

export function VerifyResultCard({ output }: VerifyResultCardProps) {
    if (!output) {
        return null;
    }

    const records = output.isWithIssuer
        ? output.record
            ? [output.record]
            : []
        : output.records;

    return (
        <div
            className={`record-card ${
                output.verified
                    ? "record-card--verified"
                    : "record-card--unverified"
            }`}
        >
            <div
                className={`record-card__title${
                    records.length > 0 ? " record-card__title--has-items" : ""
                }`}
            >
                {output.verified
                    ? output.isWithIssuer
                        ? "Document Is Verified"
                        : "Document Is Issued by:"
                    : "Document Is Not Verified"}
            </div>

            {records.length > 0 && (
                <div className="record-card__list">
                    {records.map((record, index) => (
                        <div key={index} className="record-card__item">
                            {Object.entries(record).map(([key, value]) => (
                                <div key={key} className="record-card__field">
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
