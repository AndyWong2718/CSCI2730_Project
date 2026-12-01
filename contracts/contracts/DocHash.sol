// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

type DocHash is bytes32;

using _MemberFunctions for DocHash global;

using {
    _operatorEqual as ==,
    _operatorNotEqual as !=
} for DocHash global;

library DocHashLib {

bytes32 internal constant EMPTY_SENTINEL = bytes32(0);

function make(bytes32 rawHash) internal pure returns (DocHash) {
    return DocHash.wrap(rawHash);
}

} // DocHashLib

library _MemberFunctions {

function raw(DocHash self) internal pure returns (bytes32) {
    return DocHash.unwrap(self);
}

function isEmpty(DocHash self) internal pure returns (bool) {
    return raw(self) == DocHashLib.EMPTY_SENTINEL;
}

    
} // _MemberFunctions

function _operatorEqual(DocHash self, DocHash other) pure returns (bool) {
    return DocHash.unwrap(self) == DocHash.unwrap(other);
}

function _operatorNotEqual(DocHash self, DocHash other) pure returns (bool) {
    return !_operatorEqual(self, other);
}
