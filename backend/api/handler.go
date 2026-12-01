package api

import (
	"context"
	"errors"
	"net/http"

	"verifier-backend/eth"

	"github.com/ethereum/go-ethereum/common"
	"github.com/gin-gonic/gin"
)

type VerifierClient interface {
	IssuerAddress() common.Address
	RecordHash(ctx context.Context, docHash [32]byte, fileType, description string) (common.Hash, error)
	VerifyByIssuer(ctx context.Context, docHash [32]byte, issuer common.Address) (eth.VerifyResult, error)
	FindRecordsByHash(ctx context.Context, docHash [32]byte) ([]eth.IssuedRecord, error)
}

type Handler struct {
	client VerifierClient
}

func NewHandler(client VerifierClient) *Handler {
	return &Handler{client: client}
}

func (h *Handler) RegisterRoutes(r *gin.Engine) {
	v := r.Group("/api")
	{
		v.GET("/health", h.health)
		v.POST("/records", h.recordHash)
		v.GET("/records/:docHash", h.findRecordsByHash)
		v.GET("/verify", h.verifyByIssuer)
	}
}

func (h *Handler) health(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"status": "ok",
		"issuer": h.client.IssuerAddress().Hex(),
	})
}

func (h *Handler) recordHash(c *gin.Context) {
	var req RecordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{Code: "INVALID_REQUEST", Error: err.Error()})
		return
	}

	docHash, err := eth.ParseDocHash(req.DocHash)
	if err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{Code: "INVALID_DOC_HASH", Error: err.Error()})
		return
	}

	txHash, err := h.client.RecordHash(c.Request.Context(), docHash, req.FileType, req.Description)
	if err != nil {
		writeChainError(c, err)
		return
	}

	c.JSON(http.StatusCreated, RecordCreatedResponse{
		TxHash: txHash.Hex(),
		Issuer: h.client.IssuerAddress().Hex(),
	})
}

func (h *Handler) verifyByIssuer(c *gin.Context) {
	docHash, err := eth.ParseDocHash(c.Query("docHash"))
	if err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{Code: "INVALID_DOC_HASH", Error: err.Error()})
		return
	}

	issuerStr := c.Query("issuer")
	if !common.IsHexAddress(issuerStr) {
		c.JSON(http.StatusBadRequest, ErrorResponse{Code: "INVALID_ISSUER", Error: "invalid issuer address"})
		return
	}

	res, err := h.client.VerifyByIssuer(c.Request.Context(), docHash, common.HexToAddress(issuerStr))
	if err != nil {
		writeChainError(c, err)
		return
	}

	c.JSON(http.StatusOK, toVerifyResponse(res))
}

func (h *Handler) findRecordsByHash(c *gin.Context) {
	docHash, err := eth.ParseDocHash(c.Param("docHash"))
	if err != nil {
		c.JSON(http.StatusBadRequest, ErrorResponse{Code: "INVALID_DOC_HASH", Error: err.Error()})
		return
	}

	records, err := h.client.FindRecordsByHash(c.Request.Context(), docHash)
	if err != nil {
		writeChainError(c, err)
		return
	}

	c.JSON(http.StatusOK, RecordListResponse{
		Records: toIssuedRecordResponses(records),
	})
}

func writeChainError(c *gin.Context, err error) {
	switch {
	case errors.Is(err, eth.ErrAlreadyRecorded):
		c.JSON(http.StatusConflict, ErrorResponse{
			Code:  "ALREADY_RECORDED",
			Error: eth.ErrAlreadyRecorded.Error(),
		})
	case errors.Is(err, eth.ErrEmptyDocHash):
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Code:  "EMPTY_DOC_HASH",
			Error: eth.ErrEmptyDocHash.Error(),
		})
	case errors.Is(err, eth.ErrFileTypeTooLong):
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Code:  "FILE_TYPE_TOO_LONG",
			Error: eth.ErrFileTypeTooLong.Error(),
		})
	case errors.Is(err, eth.ErrDescriptionTooLong):
		c.JSON(http.StatusBadRequest, ErrorResponse{
			Code:  "DESCRIPTION_TOO_LONG",
			Error: eth.ErrDescriptionTooLong.Error(),
		})
	case errors.Is(err, eth.ErrTxReverted):
		c.JSON(http.StatusUnprocessableEntity, ErrorResponse{
			Code:  "TX_REVERTED",
			Error: eth.ErrTxReverted.Error(),
		})
	default:
		c.JSON(http.StatusBadGateway, ErrorResponse{
			Code:  "BLOCKCHAIN_ERROR",
			Error: err.Error(),
		})
	}
}

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}