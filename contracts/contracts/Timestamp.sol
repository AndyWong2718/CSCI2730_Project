// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

type Timestamp is uint256;

// using TimestampLib for Timestamp global;

using _MemberFunctions for Timestamp global;
using {
    _operatorEqual as ==, 
    _operatorNotEqual as !=,
    _operatorLessThan as <
} for Timestamp global;


library TimestampLib {

uint256 internal constant EMPTY_SENTINEL = uint256(0);

/** return Timestamp.wrap(unix); */
function make(uint256 unix) internal pure returns (Timestamp) {
    return Timestamp.wrap(unix);
}

function getNow() internal view returns (Timestamp) {
    return make(block.timestamp);
}

} // TimestampLib

library _MemberFunctions {

function raw(Timestamp self) internal pure returns (uint256) {
    return Timestamp.unwrap(self);
}

function isEmpty(Timestamp self) internal pure returns (bool) {
    return raw(self) == TimestampLib.EMPTY_SENTINEL;
}

    
} // _MemberFunctions

function _operatorEqual(Timestamp self, Timestamp other) pure returns (bool) {
    return Timestamp.unwrap(self) == Timestamp.unwrap(other);
}

function _operatorNotEqual(Timestamp self, Timestamp other) pure returns (bool) {
    return Timestamp.unwrap(self) != Timestamp.unwrap(other);
}

function _operatorLessThan(Timestamp self, Timestamp other) pure returns (bool) {
    return Timestamp.unwrap(self) < Timestamp.unwrap(other);
}

