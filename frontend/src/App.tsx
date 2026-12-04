import "viem/window";
import {
    useState,
    useEffect,
} from "react";
import { CONTRACT_ADDRESS } from "./eth/clients";
import { ACTIVE_CHAIN } from "./eth/config";
import { connectWalletAndFetchAccountInfo } from "./utils/docUtils";
import { log } from "./utils/utils.ts";
import { RecordHashSection } from "./UI/components/RecordHashSection.tsx";
import { VerifyDocSection } from "./UI/components/VerifyDocSection.tsx";




export default function App() {
    const [connectedAccount, setConnectedAccount] = useState<string | null>(
        null,
    );

    const [isWalletConnected, setIsWalletConnected] = useState(false);

    useEffect(() => {
        if (connectedAccount === null) {
            return;
        }
        return startListenForAccountChange();
    }, [connectedAccount]);
    
    async function connectWalletAccountAndShowOnUI(): Promise<void> {
        log("Requesting MetaMask Authorization & Chain Check...");
        const info = await connectWalletAndFetchAccountInfo();
        setConnectedAccount(info.account);
        setIsWalletConnected(true);
        log("MetaMask Authorized", info);
    }

    function handleDisconnectWallet(): void {
        setConnectedAccount(null);
        setIsWalletConnected(false);
        log("Wallet Disconnected");
    }

    

    

    function startListenForAccountChange() {
        // call when connectedAccount !== null

        const ethereum = window.ethereum;
        if (!(ethereum !== undefined && ethereum.removeListener)) {
            return;
        }
        const handleAccountsChanged = (rawAccounts: unknown): void => {
            
            const accounts = rawAccounts as string[];
            const nextAccount = accounts[0];

            if (!nextAccount) {
                handleDisconnectWallet();
                return;
            }

            if (nextAccount.toLowerCase() !== connectedAccount!.toLowerCase()) {
                setIsWalletConnected(true);
                setConnectedAccount(nextAccount);
                log("MetaMask Account Changed", { account: nextAccount });
                alert("account changed and reconnected");
            }
        };

        ethereum.on("accountsChanged", handleAccountsChanged);

        return () => {
            ethereum.removeListener("accountsChanged", handleAccountsChanged);
        }
    }

    

    return (
        <main style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
            <h1>Document Verifier</h1>
            <p>
                Chain: {ACTIVE_CHAIN.name} ({ACTIVE_CHAIN.id}) | Contract:{" "}
                {CONTRACT_ADDRESS}
            </p>
            <hr />
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(420px, 1fr))",
                    gap: "2rem",
                    alignItems: "start",
                }}
            >
                <div style={{ minWidth: 0 }}>
                    <RecordHashSection
                        connectedAccount={connectedAccount}
                        isWalletConnected={isWalletConnected}
                        onConnectWallet={connectWalletAccountAndShowOnUI}
                        onDisconnectWallet={handleDisconnectWallet}
                    />
                </div>

                <div style={{ minWidth: 0 }}>
                    <VerifyDocSection />
                </div>
            </div>
        </main>
    );
}
