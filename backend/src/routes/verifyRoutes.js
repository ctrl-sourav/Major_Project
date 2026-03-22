const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const User = require("../models/User");
const verifyChain = require("../crypto/verifyChain");

const router = express.Router();

router.get("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;

    const ledgerEntries = await ProductLedger
      .find({ productId })
      .sort({ timestamp: 1 });

    if (ledgerEntries.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    const users = await User.find({});
    const userKeyMap = {
      byUserId: {},
      byRole: {}
    };

    users.forEach((user) => {
      userKeyMap.byUserId[user.userId] = user.publicKey;
      if (!userKeyMap.byRole[user.role]) {
        userKeyMap.byRole[user.role] = user.publicKey;
      }
    });

    const verificationResult = await verifyChain(ledgerEntries, userKeyMap);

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
