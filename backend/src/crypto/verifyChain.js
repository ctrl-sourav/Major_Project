const generateHash = require("./hash");
const { verifySignature } = require("./signature");

/**
 * Verifies entire product hash chain
 */
async function verifyChain(ledgerEntries, userKeyMap) {
  for (let i = 0; i < ledgerEntries.length; i++) {
    const entry = ledgerEntries[i];

    // Recalculate hash
    const recalculatedHash = generateHash({
      productId: entry.productId,
      productName: entry.productName,
      origin: entry.origin,
      basePrice: entry.basePrice,
      currentPrice: entry.currentPrice,
      ownerRole: entry.ownerRole,
      previousHash: entry.previousHash,
      timestamp: entry.timestamp
    });

    if (recalculatedHash !== entry.currentHash) {
      return { valid: false, reason: "Hash mismatch" };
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
