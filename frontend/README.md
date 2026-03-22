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
