import { useState, useEffect, type ChangeEvent } from "react";
import { bytesToHex, formatEther, isAddress } from "viem";
import {
  CONTRACT_ADDRESS,
  connectIssuerWallet,
  publicClient,
} from "./eth/clients";
import {
  findRecordsByHash,
  recordHash,
  verifyDoc,
  waitForBlockOfTxBeMined,
} from "./eth/verifier";
import { ACTIVE_CHAIN } from "./eth/config";
import type { DocHash } from "./eth/VerifierTypes/Common";
import { hashFileSha256 } from "./eth/helpers";

function formatJson(data: unknown): string {
  return JSON.stringify(
    data,
    (_key, value: unknown) =>
      typeof value === "bigint" ? value.toString() : value,
    2,
  );
}

export default function App() {
  const [walletStatus, setWalletStatus] = useState("Not connected");
  const [docHash, setDocHash] = useState("");
  const [fileType, setFileType] = useState("");
  const [description, setDescription] = useState("");
  const [issuer, setIssuer] = useState("");
  const [logs, setLogs] = useState("");

  function log(title: string, payload?: unknown): void {
    const time = new Date().toLocaleTimeString();
    const body = payload === undefined ? "" : `\n${formatJson(payload)}`;
    setLogs((prev) => `[${time}] ${title}${body}\n\n${prev}`);
  }

  async function runAction(
    label: string,
    fn: () => Promise<void>,
  ): Promise<void> {
    try {
      await fn();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log(`ERROR (${label})`, { error: message });
    }
  }

  function parseDocHashInput(): DocHash {
    const value = docHash.trim();
    if (!/^0x[0-9a-fA-F]{64}$/.test(value)) {
      throw new Error(
        "Document hash must be a 0x-prefixed 32-byte hex string (66 chars).",
      );
    }
    return value as DocHash;
  }

  async function ensureAndLogWallet(): Promise<void> {
    log("Requesting MetaMask Authorization & Chain Check...");
    const { walletClient, account } = await connectIssuerWallet();
    const chainId = await walletClient.getChainId();
    const balanceWei = await publicClient.getBalance({ address: account });

    setWalletStatus(`Connected: ${account} (chain ${chainId})`);
    setIssuer(account);

    log("MetaMask Authorized", {
      account,
      chainId,
      balanceEth: formatEther(balanceWei),
    });
  }

  // Check on load whether bytecode exists at CONTRACT_ADDRESS
  useEffect(() => {
    void (async () => {
      try {
        const code = await publicClient.getCode({ address: CONTRACT_ADDRESS });
        const deployed = Boolean(code && code !== "0x");
        log("RPC & Contract Check", {
          chainId: await publicClient.getChainId(),
          contractAddress: CONTRACT_ADDRESS,
          contractDeployed: deployed,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        log("ERROR (RPC Check)", { error: message });
      }
    })();
  }, []);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>): void {
    const file = e.target.files?.[0];
    if (!file) return;
    void runAction("hashFileSha256", async () => {
      const hash = await hashFileSha256(file);
      setDocHash(hash);
      const ext = file.name.includes(".")
        ? (file.name.split(".").pop() ?? "")
        : "";
      if (ext) setFileType(ext);
      log("Hashed File Locally", {
        fileName: file.name,
        bytes: file.size,
        docHash: hash,
      });
    });
  }

  function handleSampleHash(): void {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    const hash = bytesToHex(bytes);
    setDocHash(hash);
    log("Generated Random Hash", { docHash: hash });
  }

  return (
    <main style={{ padding: "1.5rem", fontFamily: "sans-serif" }}>
      <h1>Document Verifier</h1>
      <p>
        Chain: {ACTIVE_CHAIN.name} ({ACTIVE_CHAIN.id}) | Contract:{" "}
        {CONTRACT_ADDRESS}
      </p>

      <section style={{ marginBottom: "1rem" }}>
        <button
          onClick={() =>
            void runAction("connectIssuerWallet", ensureAndLogWallet)
          }
        >
          Connect Wallet
        </button>{" "}
        <span>{walletStatus}</span>
      </section>

      <section style={{ marginBottom: "1rem" }}>
        <div>
          <input type="file" onChange={handleFileChange} />{" "}
          <button onClick={handleSampleHash}>Generate Sample Hash</button>
        </div>
        <div>
          <input
            placeholder="0x... (66 chars)"
            value={docHash}
            onChange={(e) => setDocHash(e.target.value)}
            style={{ width: "480px", marginTop: "0.5rem" }}
          />
        </div>
        <div>
          <input
            placeholder="File type (e.g. pdf)"
            value={fileType}
            onChange={(e) => setFileType(e.target.value)}
            style={{ marginTop: "0.5rem" }}
          />{" "}
          <input
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={{ width: "300px", marginTop: "0.5rem" }}
          />
        </div>
        <div style={{ marginTop: "0.5rem" }}>
          <input
            placeholder="Issuer address (0x...)"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            style={{ width: "420px" }}
          />
        </div>
      </section>

      <section style={{ marginBottom: "1rem" }}>
        <button
          onClick={() =>
            void runAction("recordHash", async () => {
              const hash = parseDocHashInput();
              await ensureAndLogWallet();
              log("Simulating & Requesting MetaMask Signature...", {
                docHash: hash,
                fileType,
                description,
              });
              const { txHash, issuer: txIssuer } = await recordHash(
                hash,
                fileType,
                description,
              );
              log("Transaction Broadcast (Pending)", {
                txHash,
                issuer: txIssuer,
              });
              const receipt = await waitForBlockOfTxBeMined(txHash);
              log("Transaction Mined", { txHash, ...receipt });
            })
          }
        >
          Record Hash
        </button>{" "}
        <button
          onClick={() =>
            void runAction("verifyDoc", async () => {
              const hash = parseDocHashInput();
              const trimmed = issuer.trim();
              if (!isAddress(trimmed)) {
                throw new Error("Issuer must be a valid 0x Ethereum address.");
              }
              const result = await verifyDoc(hash, trimmed);
              log("verifyDoc Result", result);
            })
          }
        >
          Verify Doc
        </button>{" "}
        <button
          onClick={() =>
            void runAction("findRecordsByHash", async () => {
              const hash = parseDocHashInput();
              const records = await findRecordsByHash(hash);
              log(`findRecordsByHash (${records.length} found)`, records);
            })
          }
        >
          Find All Records
        </button>{" "}
        <button onClick={() => setLogs("")}>Clear Log</button>
      </section>

      <pre>{logs}</pre>
    </main>
  );
}
