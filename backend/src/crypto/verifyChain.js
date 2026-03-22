const generateHash = require("./hash");
const { verifySignature } = require("./signature");

/**
 * Verifies entire product hash chain
 */
async function verifyChain(ledgerEntries, userKeyMap) {
  for (let i = 0; i < ledgerEntries.length; i++) {
    const entry = ledgerEntries[i];

    if (entry.productId !== ledgerEntries[0].productId) {
      return { valid: false, reason: `Product mismatch at index ${i}` };
    }

    // Dynamically reconstruct the specific mathematical payload 
    // that was originally hashed by the role routes
    let dataToHash;
    if (entry.ownerRole === "FARMER") {
      dataToHash = {
        productId: entry.productId,
        productName: entry.productName,
        origin: entry.origin,
        quantity: entry.quantity,
        basePrice: entry.basePrice,
        ownerRole: "FARMER",
        previousHash: "GENESIS",
      };
    } else if (entry.ownerRole === "DISTRIBUTOR") {
      dataToHash = {
        productId: entry.productId,
        quantityReceived: entry.quantityReceived,
        transportInfo: entry.transportInfo,
        ownerRole: "DISTRIBUTOR",
        previousHash: entry.previousHash
      };
    } else if (entry.ownerRole === "RETAILER") {
      dataToHash = {
        productId: entry.productId,
        currentPrice: entry.currentPrice,
        markSold: entry.markSold,
        ownerRole: "RETAILER",
        previousHash: entry.previousHash,
      };
    } else {
      return { valid: false, reason: `Unsupported owner role at index ${i}` };
    }

    // Recalculate hash
    const recalculatedHash = generateHash(dataToHash);

    if (recalculatedHash !== entry.currentHash) {
      return { valid: false, reason: `Hash mismatch at index ${i} (${entry.ownerRole})` };
    }

    // Verify signature
    let publicKey = null;

    if (entry.signerUserId && userKeyMap.byUserId[entry.signerUserId]) {
      publicKey = userKeyMap.byUserId[entry.signerUserId];
    } else if (userKeyMap.byRole[entry.ownerRole]) {
      // Legacy fallback for ledger rows created before signerUserId existed.
      publicKey = userKeyMap.byRole[entry.ownerRole];
    }

    if (!publicKey) {
      return { valid: false, reason: `Missing public key for entry at index ${i}` };
    }

    const isValidSignature = verifySignature(
      entry.currentHash,
      entry.digitalSignature,
      publicKey
    );

    if (!isValidSignature) {
      return { valid: false, reason: "Invalid signature" };
    }

    if (entry.ownerRole === "DISTRIBUTOR") {
      const farmerQuantity = ledgerEntries[0]?.quantity;
      if (
        farmerQuantity != null &&
        entry.quantityReceived != null &&
        Number(entry.quantityReceived) !== Number(farmerQuantity)
      ) {
        return {
          valid: false,
          reason: `Quantity received mismatch at index ${i}: expected ${farmerQuantity}, got ${entry.quantityReceived}`,
        };
      }
    }

    // Verify hash chaining
    if (i === 0) {
      if (entry.ownerRole !== "FARMER" || entry.previousHash !== "GENESIS") {
        return { valid: false, reason: "Invalid genesis block" };
      }
    } else if (entry.previousHash !== ledgerEntries[i - 1].currentHash) {
      return { valid: false, reason: `Broken hash chain at index ${i}` };
    }
  }

  return { valid: true };
}

module.exports = verifyChain;
