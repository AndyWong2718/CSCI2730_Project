import type { Address, Hash, Hex, } from "viem";
import * as RetTypeOfFunc from "./FunctionReturnType";

export type DocHash = Hex; // 0x-prefixed 32-byte SHA-256 hex
export type TxHash = Hash;

export type Record = RetTypeOfFunc.VerifyByIssuer["record"];

export interface RecordLog extends Record {
    docHash: DocHash;
    issuer: Address;
    txHash: TxHash;
}

export type RecordPrimaryKey = {
    docHash: DocHash;
    issuer: Address;
}