// Typed Go errors + Solidity revert decoder

package eth

import (
	"encoding/hex"
	"errors"
	"fmt"
	"strings"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/rpc"
)

var (
	ErrEmptyDocHash       = errors.New("document hash cannot be empty")
	ErrAlreadyRecorded    = errors.New("document hash already recorded by this issuer")
	ErrFileTypeTooLong    = errors.New("file type exceeds maximum byte length")
	ErrDescriptionTooLong = errors.New("description exceeds maximum byte length")
	ErrTxReverted         = errors.New("transaction reverted on-chain")
)

func decodeContractError(contractABI *abi.ABI, err error) error {
	if err == nil {
		return nil
	}

	// 1. Primary path (works on real Ethereum nodes & Hardhat): decode 4-byte revert selector via ABI
	if raw, ok := extractRevertData(err); ok && len(raw) >= 4 && contractABI != nil {
		var selector [4]byte
		copy(selector[:], raw[:4])
		if abiErr, lookupErr := contractABI.ErrorByID(selector); lookupErr == nil {
			if mapped := mapErrorName(abiErr.Name, err); mapped != nil {
				return mapped
			}
		}
	}

	// 2. Fallback path: match Hardhat's decoded custom error string if raw hex wasn't exposed
	msg := err.Error()
	for _, name := range []string{
		"EmptyDocHash",
		"AlreadyRecorded",
		"FileTypeTooLong",
		"DocDescriptionTooLong",
		"DescriptionTooLong",
	} {
		if strings.Contains(msg, name) {
			if mapped := mapErrorName(name, err); mapped != nil {
				return mapped
			}
		}
	}

	return err
}

func mapErrorName(name string, original error) error {
	switch name {
	case "EmptyDocHash":
		return fmt.Errorf("%w: %v", ErrEmptyDocHash, original)
	case "AlreadyRecorded":
		return fmt.Errorf("%w: %v", ErrAlreadyRecorded, original)
	case "FileTypeTooLong":
		return fmt.Errorf("%w: %v", ErrFileTypeTooLong, original)
	case "DocDescriptionTooLong", "DescriptionTooLong":
		return fmt.Errorf("%w: %v", ErrDescriptionTooLong, original)
	default:
		return nil
	}
}

func extractRevertData(err error) ([]byte, bool) {
	var dataErr rpc.DataError
	if !errors.As(err, &dataErr) {
		return nil, false
	}

	var hexStr string
	switch v := dataErr.ErrorData().(type) {
	case string:
		hexStr = v
	case map[string]any:
		if s, ok := v["data"].(string); ok {
			hexStr = s
		}
	}

	cleaned := strings.TrimPrefix(strings.TrimPrefix(hexStr, "0x"), "0X")
	if cleaned == "" {
		return nil, false
	}
	raw, decErr := hex.DecodeString(cleaned)
	if decErr != nil {
		return nil, false
	}
	return raw, true
}