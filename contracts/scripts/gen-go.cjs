// for compiling solidity code and generating Verifier.go

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

// 1. Compile Solidity
execSync("pnpm exec hardhat compile", { stdio: "inherit" });

// 2. Extract ABI and bytecode from Hardhat's artifact into seperate files for the api of abigen
const artifactPath = path.join(
  __dirname,
  "..",
  "artifacts",
  "contracts",
  "Verifier.sol",
  "Verifier.json"
);
const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));

const abiPath = path.join(__dirname, "..", "Verifier.abi");
const binPath = path.join(__dirname, "..", "Verifier.bin");
const outPath = path.join(__dirname, "..", "..", "backend", "contract", "Verifier.go");

fs.writeFileSync(abiPath, JSON.stringify(artifact.abi));
fs.writeFileSync(binPath, artifact.bytecode.replace(/^0x/, ""));

// 3. Run abigen and always clean up the temporary .abi/.bin files
try {
  execSync(
    `abigen --abi "${abiPath}" --bin "${binPath}" --pkg contract --type Verifier --out "${outPath}"`,
    { stdio: "inherit" }
  );
  console.log("Generated:", outPath);
} finally {
  fs.rmSync(abiPath, { force: true });
  fs.rmSync(binPath, { force: true });
}