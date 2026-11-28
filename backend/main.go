package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"strconv"
	"time"

	"verifier-backend/eth"

	"github.com/ethereum/go-ethereum/common"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

type recordRequest struct {
	DocHash     string `json:"docHash" binding:"required"`
	FileType    string `json:"fileType" binding:"required"`
	Description string `json:"description"`
}

func main() {
	deployMode := flag.Bool("deploy", false, "deploy Verifier contract and exit")
	flag.Parse()

	_ = godotenv.Load()

	rpcURL := getEnv("RPC_URL", "http://127.0.0.1:8545")
	privateKey := os.Getenv("ISSUER_PRIVATE_KEY")
	if privateKey == "" {
		log.Fatal("ISSUER_PRIVATE_KEY is required in .env")
	}

	if *deployMode {
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()

		addr, txHash, err := eth.Deploy(ctx, rpcURL, privateKey)
		if err != nil {
			log.Fatalf("deploy failed: %v", err)
		}
		fmt.Printf("Deployed Verifier!\nCONTRACT_ADDRESS=%s\nTxHash=%s\n", addr.Hex(), txHash.Hex())
		return
	}

	contractAddr := os.Getenv("CONTRACT_ADDRESS")
	if contractAddr == "" {
		log.Fatal("CONTRACT_ADDRESS is required in .env (run `go run . -deploy` first)")
	}

	deployBlock, _ := strconv.ParseUint(getEnv("DEPLOY_BLOCK", "0"), 10, 64)

	client, err := eth.NewClient(context.Background(), rpcURL, privateKey, contractAddr, deployBlock)
	if err != nil {
		log.Fatalf("init eth client: %v", err)
	}
	defer client.Close()

	r := gin.Default()
	r.Use(corsMiddleware())

	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status": "ok",
			"issuer": client.IssuerAddress().Hex(),
		})
	})

	r.POST("/api/records", func(c *gin.Context) {
		var req recordRequest
		if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		docHash, err := eth.ParseDocHash(req.DocHash)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		txHash, err := client.RecordHash(c.Request.Context(), docHash, req.FileType, req.Description)
		if err != nil {
			c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusCreated, gin.H{
			"txHash": txHash.Hex(),
			"issuer": client.IssuerAddress().Hex(),
		})
	})

	r.GET("/api/verify", func(c *gin.Context) {
		docHash, err := eth.ParseDocHash(c.Query("hash"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		issuerStr := c.Query("issuer")
		if !common.IsHexAddress(issuerStr) {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid issuer address"})
			return
		}

		res, err := client.VerifyByIssuer(c.Request.Context(), docHash, common.HexToAddress(issuerStr))
		if err != nil {
			c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, res)
	})

	r.GET("/api/records/:hash/issuers", func(c *gin.Context) {
		docHash, err := eth.ParseDocHash(c.Param("hash"))
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		attestations, err := client.FindIssuersByHash(c.Request.Context(), docHash)
		if err != nil {
			c.JSON(http.StatusBadGateway, gin.H{"error": err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"attestations": attestations})
	})

	port := getEnv("PORT", "8080")
	log.Printf("Listening on :%s (issuer: %s)", port, client.IssuerAddress().Hex())
	if err := r.Run(":" + port); err != nil {
		log.Fatal(err)
	}
}

func getEnv(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}

func corsMiddleware() gin.HandlerFunc {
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