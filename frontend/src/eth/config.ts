import { hardhat } from "viem/chains";

// swap to `sepolia` from "viem/chains" for testnet
export const ACTIVE_CHAIN = hardhat; 

export const env = {
	VITE_RPC_URL: 			import.meta.env["VITE_RPC_URL"] 			as string | undefined,
	VITE_CONTRACT_ADDRESS: 	import.meta.env["VITE_CONTRACT_ADDRESS"] 	as string | undefined, 
	VITE_DEPLOY_BLOCK: 		import.meta.env["VITE_DEPLOY_BLOCK"]		as string | undefined,
} as const;