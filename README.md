# DocVerifier (CSCI2730 Project)

DocVerifier is a small Ethereum dApp for recording and checking document fingerprints. The browser hashes a local file with SHA-256. An issuer then stores that hash on Sepolia, together with a file type, a short description, and the block timestamp. A later check recomputes the hash and asks the contract whether that issuer recorded it.

The file stays on the user's machine, while only the hash and the metadata, is stored on the contract.

## Functionalities

### Record Hash

Account Connection is required.
- **Record Hash**<br>
Hash a file in the browser *locally* with SHA-256. <br>
Input or Adjust the metadata of the file. <br>
Record the hash on Sepolia with MetaMask (`recordHash`).<br>
*Double confirmation* on the transaction details is required before it is sent.
- **Check Records Issued** <br>
User can check all the records he/she has issued.

### Verify Document
No wallet or gas is needed.
- **Verify 1 Hash against 1 Issuer** <br>
Input the document hash (in *0x-HEX*) of the file to verify <br>
Input the address of the issuer (in *0x-HEX*) <br>
Verify Document with a read-only call (`verifyDoc`).
- **Look up every issuer that recorded the hash**<br>
Input the document hash (in *0x-HEX*) of the file to verify <br>
All transactions issuing that hash would be listed.


## Deployed Contract

| | |
| --- | --- |
| Network | Sepolia |
| Chain id | 11155111 |
| Contract | [`0x3B7ecb66D8B8B9776D70C2c5B08aCAE5A89Fd956`](https://sepolia.etherscan.io/address/0x3B7ecb66D8B8B9776D70C2c5B08aCAE5A89Fd956) |
| Deploy block | 12273695 |

The frontend already points at this address. 

## Run the Frontend

### Requirements

- Node.js
- [pnpm](https://pnpm.io/) 10 or newer (the contracts package pins pnpm 12)
- A browser with [MetaMask](https://metamask.io/) for recording
- A little Sepolia ETH for recording only. Verification does not need a wallet.

### Run

```bash
cd frontend
pnpm install
pnpm dev
```