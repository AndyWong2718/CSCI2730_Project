// deploy Verifier
// run with: pnpm hardhat ignition deploy ignition/modules/Verifier.ts --network <network> 
// <network> example: localhost, sepolia

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("VerifierModule", (m) => {
  const verifier = m.contract("Verifier");
  return { verifier };
});