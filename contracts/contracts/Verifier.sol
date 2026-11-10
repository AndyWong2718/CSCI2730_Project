// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

contract Verifier {
    using ECDSA for bytes32;

    address public systemAdmin;
    mapping(address => bool) public authorizedUniversities;

    constructor() {
        systemAdmin = msg.sender;
    }

    function authorizeUniversity(address _university) public {
        require(msg.sender == systemAdmin, "Only admin can authorize");
        authorizedUniversities[_university] = true;
    }

    function verifyCredential(bytes32 documentHash, bytes memory signature) public view returns (bool, address) {
        bytes32 ethSignedMessageHash = MessageHashUtils.toEthSignedMessageHash(documentHash);
        address signer = ECDSA.recover(ethSignedMessageHash, signature);
        bool isValid = authorizedUniversities[signer];
        return (isValid, signer);
    }
}