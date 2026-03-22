const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const User = require("../models/User");
const generateHash = require("../crypto/hash");
const { signHash, verifySignature } = require("../crypto/signature");

const router = express.Router();

router.post("/update-price", async (req, res) => {
  try {
    const { productId, currentPrice, markSold, privateKey } = req.body;
    const authenticatedUser = await User.findOne({ userId: req.user.userId });

    if (!authenticatedUser) {
      return res.status(401).json({ message: "Authenticated user not found" });
    }

    // Get latest ledger entry
    const lastEntry = await ProductLedger.findOne({ productId })
      .sort({ timestamp: -1 });

    if (!lastEntry) {
      return res.status(404).json({ message: "Product not found" });
    }

    const dataToHash = {
      productId,
      currentPrice,
      markSold,
      ownerRole: "RETAILER",
      previousHash: lastEntry.currentHash,
    };

    const newHash = generateHash(dataToHash);

    const signature = signHash(newHash, privateKey);

    if (!verifySignature(newHash, signature, authenticatedUser.publicKey)) {
      return res.status(400).json({ message: "Provided private key does not match authenticated user" });
    }

    const newEntry = await ProductLedger.create({
      productId,
      currentPrice,
      markSold,
      signerUserId: authenticatedUser.userId,
      ownerRole: "RETAILER",
      previousHash: lastEntry.currentHash,
      currentHash: newHash,
      digitalSignature: signature,
    });

    res.json({
      message: "Retailer update successful",
      entry: newEntry,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Retailer update failed" });
  }
});

module.exports = router;
