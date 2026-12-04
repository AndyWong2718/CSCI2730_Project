interface WalletSectionProps {
    walletStatus: string;
    onConnect: () => void;
}

export function WalletSection({ walletStatus, onConnect }: WalletSectionProps) {
    return (
        <section style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <button onClick={onConnect}>Connect Wallet</button>
            <span>{walletStatus}</span>
        </section>
    );
}
