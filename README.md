# AgriTrace Frontend

AgriTrace is a farmer supply chain application that tracks agricultural produce from the farmer to the end consumer with cryptographic integrity checks.

The frontend is responsible for:
- role-based user flows
- registration and login
- storing and reusing the RSA private key locally
- creating and signing ledger entries through the backend
- scanning and verifying product IDs
- showing the full product history and chain validity

## Project Architecture

The application is built with:
- React
- TypeScript
- Vite
- React Router
- Axios
- Framer Motion
- Tailwind CSS
- Leaflet for route visualization

The frontend communicates with the backend through REST APIs under `/api`.

## Core Data Flow

1. A user registers or logs in.
2. The backend issues a JWT and, on registration, generates an RSA keypair.
3. The frontend stores the JWT and the private key in browser state/local storage.
4. The farmer creates the first ledger entry for a product.
5. Distributor and retailer append new signed blocks to the same product chain.
6. A consumer scans the QR code or enters a product ID to verify the chain.

## Product ID Rule

The product ID is not manually entered by the farmer anymore.

The backend now uses the MongoDB document `_id` as the product identifier for the initial farmer entry. The frontend:
- no longer asks the farmer to type a product ID
- uses the generated product ID returned by the backend
- renders the QR code from that value
- passes the same ID into verification and follow-up chain actions

This keeps the UI aligned with the actual ledger identity source.

## Role Based Flows

### Farmer

The farmer:
- registers and receives a private/public keypair once
- signs in with the JWT
- stores the private key in browser state for reuse
- opens the add-product screen
- submits product name, origin, and base price
- lets the frontend send the stored private key automatically
- receives the generated product ID and QR code after the product is created

### Distributor

The distributor:
- scans or opens a product by product ID
- provides transport details
- uses the stored private key to sign the update
- appends a distributor block to the ledger

### Retailer

The retailer:
- opens the product by product ID
- enters the retail price and sold status
- signs the final update with the stored private key
- appends the retailer block to the ledger

### Consumer

The consumer:
- scans the QR code or types a product ID
- calls the verification endpoint
- sees whether the hash chain is intact
- reviews the full audit trail and certificate view

### Admin

The admin:
- views all ledger entries
- inspects users and chain data
- monitors product history and verification results

## Frontend Structure

- `src/context`
  - auth state and hooks
- `src/services`
  - API client and request interception
- `src/pages`
  - all role-specific screens
- `src/components`
  - reusable UI blocks
- `src/layouts`
  - dashboard chrome and navigation
- `src/types`
  - shared TypeScript contracts

## Security Model

The frontend does not generate signatures itself. It only:
- stores the private key locally after registration or recovery
- sends that private key to the backend when a signed action is requested
- relies on JWT-authenticated routes

The backend performs the actual hash generation, signing, and verification.

## RSA Key Roles

Each user gets an RSA keypair during registration.

The public key is used for:
- verifying that a block was signed by the correct user
- validating the authenticity of ledger history
- allowing anyone with the blockchain record to confirm integrity without exposing secrets

The private key is used for:
- signing the farmer genesis block
- signing distributor transport updates
- signing retailer price and sale updates
- proving that the authenticated user approved the new ledger state

The private key must never be treated as a normal public form input. In this app it is:
- shown only once at registration
- stored locally for the signed-in user
- reused automatically for later ledger actions
- recoverable only if the browser still has the saved key or the farmer pastes it back manually

If the private key is missing, the frontend cannot create a valid signed block for that user.

## Inventory Tracking

The project now also records product quantity at the origin and quantity received at the distributor step.

This is used to:
- compare what the farmer declared with what the distributor received
- make later verification stricter and more useful
- keep the audit trail closer to real supply-chain reconciliation

The farmer enters the initial quantity when creating the product. The distributor records the received quantity when signing the transport block.

## Current Notes

The system now assumes:
- each signed action is tied to the authenticated user
- each ledger entry stores the signer user ID
- product IDs are derived from MongoDB document IDs
- QR codes and product routes use that generated identifier

## Environment

The frontend expects the backend API at:

```bash
VITE_API_BASE_URL=http://localhost:5000/api
```

If this variable is not set, the app falls back to `http://localhost:5000/api`.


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

