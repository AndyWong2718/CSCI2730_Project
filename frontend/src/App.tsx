import "viem/window";
import {
    useState,
    useEffect,
} from "react";
import { CONTRACT_ADDRESS, disconnectIssuerWallet } from "./eth/clients";
import { ACTIVE_CHAIN } from "./eth/config";
import { connectWalletAndFetchAccountInfo } from "./utils/docUtils";
import { log } from "./utils/utils.ts";
import { RecordHashSection } from "./UI/components/RecordHashSection.tsx";
import { VerifyDocSection } from "./UI/components/VerifyDocSection.tsx";
import { ThemeToggle, type ThemeMode } from "./UI/components/ThemeToggle.tsx";
import "./UI/styles/layout.css";

const THEME_STORAGE_KEY = "doc-verifier-theme";

function getInitialTheme(): ThemeMode {
    return localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
}




export default function App() {
    const [connectedAccount, setConnectedAccount] = useState<string | null>(
        null,
    );
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

    useEffect(() => {
        document.documentElement.dataset["theme"] = theme;
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }, [theme]);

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

    async function handleDisconnectWallet(): Promise<void> {
        setConnectedAccount(null);
        setIsWalletConnected(false);
        await disconnectIssuerWallet();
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
        <main className="app-main">
            <header className="app-header">
                <div>
                    <h1>Document Verifier</h1>
                    <p>
                        Chain: {ACTIVE_CHAIN.name} ({ACTIVE_CHAIN.id}) | Contract:{" "}
                        {CONTRACT_ADDRESS}
                    </p>
                </div>
                <ThemeToggle
                    theme={theme}
                    onToggle={() =>
                        setTheme((prev) => (prev === "dark" ? "light" : "dark"))
                    }
                />
            </header>
            <hr />
            <div className="app-grid">
                <div className="app-grid-col">
                    <RecordHashSection
                        connectedAccount={connectedAccount}
                        isWalletConnected={isWalletConnected}
                        onConnectWallet={connectWalletAccountAndShowOnUI}
                        onDisconnectWallet={handleDisconnectWallet}
                    />
                </div>

                <div className="app-grid-col">
                    <VerifyDocSection />
                </div>
            </div>
        </main>
    );
}
