import type { Address, Hash, Hex, } from "viem";
import * as RetTypeOfFunc from "./FunctionReturnType";

export type DocHash = Hex; // 0x-prefixed 32-byte SHA-256 hex
export type TxHash = Hash;

export type VrRecord = RetTypeOfFunc.VerifyByIssuer["record"];

export interface VrRecordLog extends VrRecord {
    docHash: DocHash;
    issuer: Address;
    txHash: TxHash;
}
