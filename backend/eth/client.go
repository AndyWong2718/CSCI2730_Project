// TODO
package eth

import (
	"context"
	"crypto/ecdsa"
	"encoding/hex"
	"errors"
	"fmt"
	"math/big"
	"strings"

	"verifier-backend/contract"

	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
)

type Client struct {
	rpc         *ethclient.Client
	verifier    *contract.Verifier
	privateKey  *ecdsa.PrivateKey
	chainID     *big.Int
	deployBlock uint64
}

type VerificationResult struct {
	IsRecorded  bool   `json:"isRecorded"`
	Timestamp   uint64 `json:"timestamp"`
	FileType    string `json:"fileType"`
	Description string `json:"description"`
}

type Attestation struct {
	Issuer      string `json:"issuer"`
	Timestamp   uint64 `json:"timestamp"`
	FileType    string `json:"fileType"`
	Description string `json:"description"`
	TxHash      string `json:"txHash"`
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

func NewClient(ctx context.Context, rpcURL, hexPrivateKey, contractAddr string, deployBlock uint64) (*Client, error) {
	rpc, err := ethclient.DialContext(ctx, rpcURL)
	if err != nil {
		return nil, fmt.Errorf("dial rpc: %w", err)
	}

	chainID, err := rpc.ChainID(ctx)
	if err != nil {
		rpc.Close()
		return nil, fmt.Errorf("fetch chain id: %w", err)
	}

	privKey, err := crypto.HexToECDSA(strings.TrimPrefix(hexPrivateKey, "0x"))
	if err != nil {
		rpc.Close()
		return nil, fmt.Errorf("parse private key: %w", err)
	}

	if !common.IsHexAddress(contractAddr) {
		rpc.Close()
		return nil, errors.New("invalid CONTRACT_ADDRESS")
	}

	instance, err := contract.NewVerifier(common.HexToAddress(contractAddr), rpc)
	if err != nil {
		rpc.Close()
		return nil, fmt.Errorf("bind verifier contract: %w", err)
	}

	return &Client{
		rpc:         rpc,
		verifier:    instance,
		privateKey:  privKey,
		chainID:     chainID,
		deployBlock: deployBlock,
	}, nil
}

func (c *Client) Close() {
	c.rpc.Close()
}

func (c *Client) IssuerAddress() common.Address {
	return crypto.PubkeyToAddress(c.privateKey.PublicKey)
}

func (c *Client) RecordHash(ctx context.Context, docHash [32]byte, fileType, description string) (common.Hash, error) {
	auth, err := bind.NewKeyedTransactorWithChainID(c.privateKey, c.chainID)
	if err != nil {
		return common.Hash{}, fmt.Errorf("create transactor: %w", err)
	}
	auth.Context = ctx

	tx, err := c.verifier.RecordHash(auth, docHash, fileType, description)
	if err != nil {
		return common.Hash{}, fmt.Errorf("send recordHash tx: %w", err)
	}

	receipt, err := bind.WaitMined(ctx, c.rpc, tx)
	if err != nil {
		return tx.Hash(), fmt.Errorf("wait mined: %w", err)
	}
	if receipt.Status != types.ReceiptStatusSuccessful {
		return tx.Hash(), errors.New("transaction reverted on-chain")
	}
	return tx.Hash(), nil
}

func (c *Client) VerifyByIssuer(ctx context.Context, docHash [32]byte, issuer common.Address) (VerificationResult, error) {
	res, err := c.verifier.VerifyByIssuer(&bind.CallOpts{Context: ctx}, docHash, issuer)
	if err != nil {
		return VerificationResult{}, fmt.Errorf("verifyByIssuer call: %w", err)
	}

	var ts uint64
	if res.Record.Timestamp != nil {
		ts = res.Record.Timestamp.Uint64()
	}

	return VerificationResult{
		IsRecorded:      res.IsRecorded,
		Timestamp:   ts,
		FileType:    res.Record.FileType,
		Description: res.Record.Description,
	}, nil
}

func (c *Client) FindIssuersByHash(ctx context.Context, docHash [32]byte) ([]Attestation, error) {
	iter, err := c.verifier.FilterHashRecorded(
		&bind.FilterOpts{Start: c.deployBlock, Context: ctx},
		[][32]byte{docHash},
		nil,
	)
	if err != nil {
		return nil, fmt.Errorf("filter HashRecorded logs: %w", err)
	}
	defer iter.Close()

	results := make([]Attestation, 0)
	for iter.Next() {
		ev := iter.Event
		var ts uint64
		if ev.Timestamp != nil {
			ts = ev.Timestamp.Uint64()
		}
		results = append(results, Attestation{
			Issuer:      ev.Issuer.Hex(),
			Timestamp:   ts,
			FileType:    ev.FileType,
			Description: ev.Description,
			TxHash:      ev.Raw.TxHash.Hex(),
		})
	}
	if err := iter.Error(); err != nil {
		return nil, fmt.Errorf("iterate logs: %w", err)
	}
	return results, nil
}

// Deploy pushes Verifier bytecode directly from Verifier.go (requires --bin during abigen).
func Deploy(ctx context.Context, rpcURL, hexPrivateKey string) (common.Address, common.Hash, error) {
	rpc, err := ethclient.DialContext(ctx, rpcURL)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}
	defer rpc.Close()

	chainID, err := rpc.ChainID(ctx)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}

	privKey, err := crypto.HexToECDSA(strings.TrimPrefix(hexPrivateKey, "0x"))
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}

	auth, err := bind.NewKeyedTransactorWithChainID(privKey, chainID)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}
	auth.Context = ctx

	addr, tx, _, err := contract.DeployVerifier(auth, rpc)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}

	if _, err := bind.WaitDeployed(ctx, rpc, tx); err != nil {
		return addr, tx.Hash(), err
	}
	return addr, tx.Hash(), nil
}