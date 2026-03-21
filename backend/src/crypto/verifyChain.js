const generateHash = require("./hash");
const { verifySignature } = require("./signature");

/**
 * Verifies entire product hash chain
 */
async function verifyChain(ledgerEntries, userKeyMap) {
  for (let i = 0; i < ledgerEntries.length; i++) {
    const entry = ledgerEntries[i];

    // Dynamically reconstruct the specific mathematical payload 
    // that was originally hashed by the role routes
    let dataToHash;
    if (entry.ownerRole === "FARMER") {
      dataToHash = {
        productId: entry.productId,
        productName: entry.productName,
        origin: entry.origin,
        basePrice: entry.basePrice,
        ownerRole: "FARMER",
        previousHash: "GENESIS",
      };
    } else if (entry.ownerRole === "DISTRIBUTOR") {
      dataToHash = {
        productId: entry.productId,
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
    }

    // Recalculate hash
    const recalculatedHash = generateHash(dataToHash);

    if (recalculatedHash !== entry.currentHash) {
      return { valid: false, reason: `Hash mismatch at index ${i} (${entry.ownerRole})` };
    }

    // Verify signature
    const publicKey = userKeyMap[entry.ownerRole];
    const isValidSignature = verifySignature(
      entry.currentHash,
      entry.digitalSignature,
      publicKey
    );

    if (!isValidSignature) {
      return { valid: false, reason: "Invalid signature" };
    }

    // Verify hash chaining
    if (i > 0 && entry.previousHash !== ledgerEntries[i - 1].currentHash) {
      return { valid: false, reason: "Broken hash chain" };
    }
  }

  return { valid: true };
}

module.exports = verifyChain;
