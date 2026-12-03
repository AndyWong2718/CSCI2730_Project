import {
    type GetContractEventsReturnType,
} from "viem";
import { verifierAbi } from '../abi/Verifier';


export type HashRecorded = GetContractEventsReturnType<
    typeof verifierAbi,
    "HashRecorded",
    true // strict
>;
