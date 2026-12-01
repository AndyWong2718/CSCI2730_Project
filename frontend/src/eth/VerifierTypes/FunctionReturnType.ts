import {
    type ContractFunctionReturnType,
} from "viem";
import { verifierAbi } from '../abi/Verifier';


export type RecordHash = ContractFunctionReturnType<
    typeof verifierAbi,
    "nonpayable",
    "recordHash"
>;

export type VerifyByIssuer = ContractFunctionReturnType<
    typeof verifierAbi,
    "view",
    "verifyDoc"
>;
