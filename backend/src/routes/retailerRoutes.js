const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const generateHash = require("../crypto/hash");
const { signHash } = require("../crypto/signature");

const router = express.Router();

router.post("/update-price", async (req, res) => {
  try {
    const { productId, currentPrice, markSold, privateKey } = req.body;

    // Get latest ledger entry
    const lastEntry = await ProductLedger.findOne({ productId })
      .sort({ createdAt: -1 });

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

    const newEntry = await ProductLedger.create({
      productId,
      currentPrice,
      markSold,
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
