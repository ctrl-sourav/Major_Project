# Backend Overview

## Project Purpose

This backend supports a farmer supply chain tracking system for agricultural produce.

The core idea is to create a tamper-evident ledger for each product as it moves through the supply chain:

1. A farmer creates the first ledger entry for a product.
2. A distributor appends the next ledger entry when the product is transported.
3. A retailer appends the final ledger entry when price and sale status are updated.
4. A verification endpoint recomputes hashes and validates digital signatures to detect tampering.

Each ledger entry stores:

- product details relevant to that stage
- the hash of the previous stage
- the current stage hash
- a digital signature over the current hash

This creates a simple chained record so that if any previous data is changed later, the chain should fail verification.

## Tech Stack

- Node.js
- Express
- MongoDB
- Mongoose
- JWT authentication
- RSA key pairs for signing
- SHA-256 hashing

## Entry Point

Main backend entry file:

- `src/server.js`

This file:

- sets up Express
- enables CORS and JSON parsing
- connects to MongoDB
- mounts route groups
- applies auth and role middleware where required

## Main Domain Models

### User

Stored in `src/models/User.js`.

Fields:

- `userId`
- `password` (bcrypt hash)
- `role`
- `publicKey`
- `createdAt`

When a user registers, the server generates an RSA key pair:

- `publicKey` is stored in the database
- `privateKey` is returned in the registration response

Roles supported:

- `FARMER`
- `DISTRIBUTOR`
- `RETAILER`
- `ADMIN`

### ProductLedger

Stored in `src/models/ProductLedger.js`.

Each document represents one stage in a product’s lifecycle.

Fields:

- `productId`
- `productName`
- `origin`
- `ownerRole`
- `transportInfo`
- `markSold`
- `basePrice`
- `currentPrice`
- `previousHash`
- `currentHash`
- `digitalSignature`
- `timestamp`

## Cryptographic Design

### Hashing

Implemented in `src/crypto/hash.js`.

The backend uses SHA-256 over `JSON.stringify(dataToHash)`.

That means the exact structure and property order of `dataToHash` must remain consistent between:

- block creation
- block verification

### Signing

Implemented in `src/crypto/signature.js`.

The current hash is signed using an RSA private key.
Verification uses the matching RSA public key.

### Chain Verification

Implemented in `src/crypto/verifyChain.js`.

For every ledger entry, verification currently does three things:

1. Rebuilds the role-specific payload that should have been hashed
2. Recomputes the hash and compares it with `currentHash`
3. Verifies the signature and checks that `previousHash` matches the previous ledger block’s `currentHash`

## Route Structure

### Public Routes

#### `/api/users`

Defined in `src/routes/userRoutes.js`.

Endpoints:

- `POST /register`
- `POST /login`

Responsibilities:

- register a new user
- generate RSA key pair
- hash user password
- issue JWT token

#### `/api/verify`

Defined in `src/routes/verifyRoutes.js`.

Endpoint:

- `GET /:productId`

Responsibilities:

- fetch complete ledger history for a product
- load public keys
- run chain verification
- return verification result plus ledger history

### Protected Routes

Protected using:

- `authMiddleware`
- `roleMiddleware`

Defined in `src/middleware/authMiddleware.js`.

#### `/api/farmer`

Defined in `src/routes/farmerRoutes.js`.

Available to `FARMER` users.

Endpoints:

- `GET /products`
- `POST /add-product`

Responsibilities:

- create the genesis ledger entry for a product
- generate product QR code
- list product summaries

Farmer genesis payload currently hashed:

- `productId`
- `productName`
- `origin`
- `basePrice`
- `ownerRole: "FARMER"`
- `previousHash: "GENESIS"`

#### `/api/distributor`

Defined in `src/routes/distributorRoutes.js`.

Available to `DISTRIBUTOR` users.

Endpoint:

- `POST /update`

Responsibilities:

- fetch latest ledger entry for a product
- append transport update

Distributor payload currently hashed:

- `productId`
- `transportInfo`
- `ownerRole: "DISTRIBUTOR"`
- `previousHash: lastEntry.currentHash`

#### `/api/retailer`

Defined in `src/routes/retailerRoutes.js`.

Available to `RETAILER` users.

Endpoint:

- `POST /update-price`

Responsibilities:

- fetch latest ledger entry for a product
- append pricing and sale status update

Retailer payload currently hashed:

- `productId`
- `currentPrice`
- `markSold`
- `ownerRole: "RETAILER"`
- `previousHash: lastEntry.currentHash`

#### `/api/admin`

Defined in `src/routes/adminRoutes.js`.

Available to `ADMIN` users.

Endpoints:

- `GET /users`
- `GET /ledger`

Responsibilities:

- inspect registered users
- inspect raw ledger entries

## End-to-End User Flow

### 1. User Registration

Each participant registers with:

- `userId`
- `password`
- `role`

Backend actions:

- checks uniqueness of `userId`
- generates RSA key pair
- stores hashed password
- stores public key
- returns JWT token, public key, and private key

Important current behavior:

- the backend returns the private key to the client at registration time
- the private key is not stored on the server

### 2. User Login

User logs in with:

- `userId`
- `password`

Backend actions:

- verifies password
- returns JWT token and user identity

### 3. Farmer Creates Product

Authenticated farmer calls `POST /api/farmer/add-product`.

Input includes:

- `productId`
- `productName`
- `origin`
- `basePrice`
- `privateKey`

Backend actions:

- checks that `productId` does not already exist
- builds genesis payload
- generates SHA-256 hash
- signs the hash with supplied private key
- stores first ledger block
- generates QR code using `PRODUCT_ID:<productId>`

Output:

- success message
- created ledger entry
- QR code

### 4. Distributor Updates Product

Authenticated distributor calls `POST /api/distributor/update`.

Input includes:

- `productId`
- `transportInfo`
- `privateKey`

Backend actions:

- loads the latest product ledger entry
- uses its `currentHash` as `previousHash`
- hashes distributor payload
- signs the new hash
- stores new ledger block

### 5. Retailer Updates Product

Authenticated retailer calls `POST /api/retailer/update-price`.

Input includes:

- `productId`
- `currentPrice`
- `markSold`
- `privateKey`

Backend actions:

- loads the latest product ledger entry
- uses its `currentHash` as `previousHash`
- hashes retailer payload
- signs the new hash
- stores new ledger block

### 6. Consumer or Client Verifies Product

Client calls `GET /api/verify/:productId`.

Backend actions:

- fetches all ledger entries for that product in ascending order
- loads users and public keys
- recomputes role-specific payloads
- checks current hash integrity
- verifies digital signatures
- verifies each block points to the previous block hash

Expected outcome:

- if no tampering happened, verification should pass
- if any entry was changed or chain links were broken, verification should fail

## What the Backend Currently Gets Right

- clear separation by role
- simple append-only ledger model
- basic hash chaining design
- role-protected write routes
- RSA signing support
- verification endpoint already exists

## Current Flaws and Defects

These are the main issues in the current codebase and are the defects to solve next.

### 1. Signature Verification Uses Role Instead of Actual User Identity

Current verification builds a map like:

- `FARMER -> publicKey`
- `DISTRIBUTOR -> publicKey`
- `RETAILER -> publicKey`

Problem:

- if there are multiple users with the same role, only one public key survives in the map
- older or different users of the same role cannot be verified reliably

Impact:

- verification becomes incorrect as soon as more than one user exists for a role

### 2. Ledger Entries Do Not Store the Signer Identity

`ProductLedger` stores:

- `ownerRole`
- `digitalSignature`

But it does not store:

- the authenticated `userId`
- the signer’s public key
- a key fingerprint

Problem:

- there is no reliable way to know which user actually signed a specific ledger block

Impact:

- correct signature verification is impossible in a multi-user system

### 3. Write Routes Trust Any Private Key Sent by the Client

Current write routes accept `privateKey` directly in request body.

Problem:

- JWT auth confirms only the user’s claimed identity and role
- the submitted private key is not checked against the authenticated user’s stored public key

Impact:

- a logged-in user can submit a private key that does not belong to them
- signature provenance is not cryptographically bound to the authenticated account

### 4. Retailer Route Sorts by a Non-Existent Field

In `retailerRoutes.js`, the latest block is fetched using:

- `sort({ createdAt: -1 })`

Problem:

- `ProductLedger` does not define `createdAt`
- the schema uses `timestamp`

Impact:

- retailer may read the wrong previous block
- resulting `previousHash` may be wrong
- valid-looking updates can break the chain

### 5. Distributor Route Does Not Guard Against Missing Product

Distributor route reads `lastEntry.currentHash` without verifying that `lastEntry` exists.

Impact:

- updating a non-existent product can throw an error instead of returning a controlled response

### 6. Verification Does Not Explicitly Validate Genesis Rules

Current chain verification checks continuity only for entries after index `0`.

Problem:

- the first entry is not strongly validated as the required genesis block beyond hash reconstruction logic

Impact:

- genesis constraints are weaker than they should be

### 7. Missing Public Key Can Trigger Server Error Instead of Clean Verification Failure

Verification assumes the public key exists for a role before calling signature verification.

Problem:

- if the key is missing or undefined, crypto key creation may fail

Impact:

- API may return `500` instead of a proper verification failure response

### 8. Trust Model Is Incomplete

The current design protects data integrity only partially.

What is missing:

- signer identity on ledger entries
- strict binding between authenticated user and signature
- robust handling for multiple actors in the same role

Impact:

- the system works as a demo chain, but not yet as a trustworthy multi-actor cryptographic audit trail

## Recommended Fix Direction

These are the likely next changes:

- add signer identity such as `userId` to each ledger entry
- verify signatures using signer-specific public keys
- bind write operations to `req.user`
- stop relying on role-only key lookup
- fix retailer previous-entry query to use `timestamp`
- add stronger validation and failure handling around verification

## Current Backend Summary

This backend already has the right overall structure for a supply chain traceability system:

- users authenticate
- farmers create genesis records
- downstream actors append new signed blocks
- verification recomputes hashes and validates integrity

The main weakness is not the idea of the chain itself. The weakness is that the implementation does not yet securely connect:

- authenticated user identity
- private key ownership
- ledger block authorship
- signature verification

That is the main correction area for the next round of changes.
