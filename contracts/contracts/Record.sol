// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {Timestamp} from "./Timestamp.sol";

struct Record {
    Timestamp timestamp; // (0 sentinel = record does not exist)
    string fileType;     // e.g., "pdf", "png", or "application/pdf"
    string description;  // e.g., "Official Undergraduate Transcript"
}

using _MemberFunctions for Record global;

library RecordLib {

function make(
    Timestamp timestamp, 
    string memory fileType, 
    string memory description
) internal pure returns (Record memory) {
    return Record({
        timestamp: timestamp,
        fileType: fileType,
        description: description
    });
}

} // RecordLib

library _MemberFunctions {

// function isEmpty(Record memory self) internal pure returns (bool) {
//     return self.timestamp.isEmpty();
// }

function isEmpty(Record storage self) internal view returns (bool) {
    return self.timestamp.isEmpty();
}
    
} // _MemberFunctions