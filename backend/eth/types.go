// Pure Go domain types (NO json tags)

package eth

import (
	"encoding/hex"
	"fmt"
	"strings"

	"github.com/ethereum/go-ethereum/common"
)

type Record struct {
	Timestamp   uint64
	FileType    string
	Description string
}

type VerifyResult struct {
	IsRecorded bool
	Record Record
}

type IssuedRecord struct {
	Issuer common.Address
	Record Record
	TxHash common.Hash
}

func ParseDocHash(hexStr string) ([32]byte, error) {
	var out [32]byte
	cleaned := strings.TrimPrefix(strings.TrimPrefix(hexStr, "0x"), "0X")
	raw, err := hex.DecodeString(cleaned)
	if err != nil {
		return out, fmt.Errorf("invalid hex hash: %w", err)
	}
	if len(raw) != 32 {
		return out, fmt.Errorf("expected 32-byte hash, got %d bytes", len(raw))
	}
	copy(out[:], raw)
	return out, nil
}