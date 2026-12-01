package main

import (
	"context"
	"flag"
	"fmt"
	"log"
	"os"
	"strconv"
	"time"

	"verifier-backend/api"
	"verifier-backend/eth"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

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
	r.Use(api.CORSMiddleware())
	api.NewHandler(client).RegisterRoutes(r)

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