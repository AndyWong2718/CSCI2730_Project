// RPC connection, signing, contract calls, Deploy
package eth

import (
	"context"
	"crypto/ecdsa"
	"errors"
	"fmt"
	"math/big"
	"strings"

	"verifier-backend/contract"

	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/crypto"
	"github.com/ethereum/go-ethereum/ethclient"
)

type Client struct {
	rpc         *ethclient.Client
	verifier    *contract.Verifier
	contractABI *abi.ABI
	privateKey  *ecdsa.PrivateKey
	chainID     *big.Int
	deployBlock uint64
}

func NewClient(ctx context.Context, rpcURL, hexPrivateKey, contractAddr string, deployBlock uint64) (*Client, error) {
	rpcClient, err := ethclient.DialContext(ctx, rpcURL)
	if err != nil {
		return nil, fmt.Errorf("dial rpc: %w", err)
	}

	chainID, err := rpcClient.ChainID(ctx)
	if err != nil {
		rpcClient.Close()
		return nil, fmt.Errorf("fetch chain id: %w", err)
	}

	privKey, err := crypto.HexToECDSA(strings.TrimPrefix(hexPrivateKey, "0x"))
	if err != nil {
		rpcClient.Close()
		return nil, fmt.Errorf("parse private key: %w", err)
	}

	if !common.IsHexAddress(contractAddr) {
		rpcClient.Close()
		return nil, errors.New("invalid CONTRACT_ADDRESS")
	}

	instance, err := contract.NewVerifier(common.HexToAddress(contractAddr), rpcClient)
	if err != nil {
		rpcClient.Close()
		return nil, fmt.Errorf("bind verifier contract: %w", err)
	}

	parsedABI, err := contract.VerifierMetaData.GetAbi()
	if err != nil {
		rpcClient.Close()
		return nil, fmt.Errorf("parse verifier abi: %w", err)
	}

	return &Client{
		rpc:         rpcClient,
		verifier:    instance,
		contractABI: parsedABI,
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
		return common.Hash{}, decodeContractError(c.contractABI, err)
	}

	receipt, err := bind.WaitMined(ctx, c.rpc, tx)
	if err != nil {
		return tx.Hash(), fmt.Errorf("wait mined: %w", err)
	}
	if receipt.Status != types.ReceiptStatusSuccessful {
		return tx.Hash(), ErrTxReverted
	}
	return tx.Hash(), nil
}

func (c *Client) VerifyByIssuer(ctx context.Context, docHash [32]byte, issuer common.Address) (VerifyResult, error) {
	res, err := c.verifier.VerifyByIssuer(&bind.CallOpts{Context: ctx}, docHash, issuer)
	if err != nil {
		return VerifyResult{}, fmt.Errorf("verifyByIssuer call: %w", err)
	}

	var ts uint64
	if res.Record.Timestamp != nil {
		ts = res.Record.Timestamp.Uint64()
	}

	return VerifyResult{
		IsRecorded: res.IsRecorded,
		Record: Record{
			Timestamp:   ts,
			FileType:    res.Record.FileType,
			Description: res.Record.Description,
		},
	}, nil
}

func (c *Client) FindRecordsByHash(ctx context.Context, docHash [32]byte) ([]IssuedRecord, error) {
	iter, err := c.verifier.FilterHashRecorded(
		&bind.FilterOpts{Start: c.deployBlock, Context: ctx},
		[][32]byte{docHash},
		nil,
	)
	if err != nil {
		return nil, fmt.Errorf("filter HashRecorded logs: %w", err)
	}
	defer iter.Close()

	results := make([]IssuedRecord, 0)
	for iter.Next() {
		ev := iter.Event
		var ts uint64
		if ev.Timestamp != nil {
			ts = ev.Timestamp.Uint64()
		}
		results = append(results, IssuedRecord{
			Issuer: ev.Issuer,
			Record: Record{
				Timestamp:   ts,
				FileType:    ev.FileType,
				Description: ev.Description,
			},
			TxHash: ev.Raw.TxHash,
		})
	}
	if err := iter.Error(); err != nil {
		return nil, fmt.Errorf("iterate logs: %w", err)
	}
	return results, nil
}

func Deploy(ctx context.Context, rpcURL, hexPrivateKey string) (common.Address, common.Hash, error) {
	rpcClient, err := ethclient.DialContext(ctx, rpcURL)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}
	defer rpcClient.Close()

	chainID, err := rpcClient.ChainID(ctx)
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

	addr, tx, _, err := contract.DeployVerifier(auth, rpcClient)
	if err != nil {
		return common.Address{}, common.Hash{}, err
	}

	if _, err := bind.WaitDeployed(ctx, rpcClient, tx); err != nil {
		return addr, tx.Hash(), err
	}
	return addr, tx.Hash(), nil
}