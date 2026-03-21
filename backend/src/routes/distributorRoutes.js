const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const generateHash = require("../crypto/hash");
const { signHash } = require("../crypto/signature");

const router = express.Router();

router.post("/update", async (req, res) => {
  const { productId, transportInfo, privateKey } = req.body;

  const lastEntry = await ProductLedger
    .findOne({ productId })
    .sort({ timestamp: -1 });

  const dataToHash = {
    productId,
    transportInfo,
    ownerRole: "DISTRIBUTOR",
    previousHash: lastEntry.currentHash
  };

  const hash = generateHash(dataToHash);
  const signature = signHash(hash, privateKey);

  const entry = await ProductLedger.create({
    productId,
    transportInfo,
    ownerRole: "DISTRIBUTOR",
    previousHash: lastEntry.currentHash,
    currentHash: hash,
    digitalSignature: signature
  });

  res.json({ message: "Distributor update added", entry });
});

module.exports = router;
