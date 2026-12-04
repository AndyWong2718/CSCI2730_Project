interface FindRecordsSectionProps {
    onFindRecords: () => void;
}

export function FindRecordsSection({ onFindRecords }: FindRecordsSectionProps) {
    return (
        <section style={{ marginBottom: "1rem" }}>
            <h2>Find All Records From Document Hash</h2>
            <button onClick={onFindRecords}>Find All Records</button>
        </section>
    );
}
