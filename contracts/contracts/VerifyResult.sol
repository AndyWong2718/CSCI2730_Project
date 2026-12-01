// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Record} from "./Record.sol";

struct VerifyResult {
    bool isRecorded;
    Record record;
}