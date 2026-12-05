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
    // const [connectedAccount, setConnectedAccount] = useState<string | null>(
    //     null,
    // );
    // const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);

    useEffect(() => {
        document.documentElement.dataset["theme"] = theme;
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    }, [theme]);

    

    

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
                    <RecordHashSection/>
                </div>

                <div className="app-grid-col">
                    <VerifyDocSection />
                </div>
            </div>
        </main>
    );
}
