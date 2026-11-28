// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {DocHash} from "./DocHash.sol";
import {Timestamp, TimestampLib} from "./Timestamp.sol";
import {Record, RecordLib} from "./Record.sol";
import {VerifyResult} from "./VerifyResult.sol";

contract Verifier {

    error EmptyDocHash();
    error AlreadyRecorded(DocHash docHash, address issuer);
    error FileTypeTooLong();
    error DocDescriptionTooLong();
    
    mapping(DocHash => mapping(address => Record)) private records;

    // // Allows querying all addresses that recorded a given hash without knowing the issuer beforehand
    // mapping(DocHash => address[]) private hashIssuers;

    uint256 private constant MAX_TYPE_BYTES = 32;
    uint256 private constant MAX_DESC_BYTES = 160;

    event HashRecorded(
        DocHash indexed docHash,
        address indexed issuer,
        Timestamp timestamp,
        string fileType,
        string description
    );

    function recordHash(
        DocHash docHash,
        string calldata fileType,
        string calldata description
    ) external {
        if (docHash.isEmpty()) { 
            revert EmptyDocHash();
        }
        if (!records[docHash][msg.sender].isEmpty()) { 
            revert AlreadyRecorded(docHash, msg.sender);
        }
        if (bytes(fileType).length > MAX_TYPE_BYTES) {
            revert FileTypeTooLong();
        } 
        if (bytes(description).length > MAX_DESC_BYTES) { 
            revert DocDescriptionTooLong();
        }

        Record memory record = RecordLib.make(
            TimestampLib.getNow(),
            fileType,
            description
        );

        records[docHash][msg.sender] = record;

        emit HashRecorded(docHash, msg.sender, record.timestamp, record.fileType, record.description);
    }

    function verifyByIssuer(
        DocHash docHash,
        address issuer
    ) external view returns (VerifyResult memory) {
        Record storage rec = records[docHash][issuer];
        return VerifyResult({
            exists: !rec.isEmpty(),
            record: rec
        });
    }

    // function getIssuers(DocHash docHash) external view returns (address[] memory) {
    //     return hashIssuers[docHash];
    // }
}