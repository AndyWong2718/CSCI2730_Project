import { defineConfig } from "@wagmi/cli"
import { hardhat } from "@wagmi/cli/plugins"

export default defineConfig({
  out: "src/eth/abi/Verifier.ts",
  plugins: [
    hardhat({
      project: "../contracts",
      include: ["Verifier.json"],
    }),
  ],
})
