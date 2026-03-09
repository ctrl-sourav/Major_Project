const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const User = require("../models/User");
const verifyChain = require("../crypto/verifyChain");

const router = express.Router();

router.get("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    // 1. Fetch full ledger history (ordered)
    const ledgerEntries = await ProductLedger
      .find({ productId })
      .sort({ timestamp: 1 });

    if (ledgerEntries.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2. Build role → publicKey map
    const users = await User.find({});
    const userKeyMap = {};

    users.forEach(user => {
      userKeyMap[user.role] = user.publicKey;
    });

    // 3. Verify hash chain & signatures
    const verificationResult = await verifyChain(
      ledgerEntries,
      userKeyMap
    );

    // 4. Send response
    res.json({
      productId,
      verified: verificationResult.valid,
      reason: verificationResult.reason || "All checks passed",
      history: ledgerEntries
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
