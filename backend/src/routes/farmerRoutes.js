const QRCode = require("qrcode");
const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const generateHash = require("../crypto/hash");
const { signHash } = require("../crypto/signature");

const router = express.Router();

router.get("/products", async (req, res) => {
  try {
    const entries = await ProductLedger.find({}).sort({ timestamp: 1 });
    const productMap = {};

    for (const entry of entries) {
      if (!productMap[entry.productId]) {
        productMap[entry.productId] = {
          productId: entry.productId,
          productName: entry.productName || "N/A",
          origin: entry.origin || "N/A",
          basePrice: entry.basePrice || 0,
          currentPrice: entry.currentPrice || null,
          lastOwner: entry.ownerRole,
          status: "Active",
          timestamp: entry.timestamp,
        };
      } else {
        productMap[entry.productId].lastOwner = entry.ownerRole;
        if (entry.currentPrice) {
          productMap[entry.productId].currentPrice = entry.currentPrice;
        }
        productMap[entry.productId].timestamp = entry.timestamp;
      }
    }

    res.json(Object.values(productMap));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/add-product", async (req, res) => {
  try {
    const { productId, productName, origin, basePrice, privateKey } = req.body;

    // Ensure the product ID is completely unique before beginning a new chain
    const existing = await ProductLedger.findOne({ productId });
    if (existing) {
      return res.status(400).json({ error: "Product ID already exists in the ledger!" });
    }

    const dataToHash = {
      productId,
      productName,
      origin,
      basePrice,
      ownerRole: "FARMER",
      previousHash: "GENESIS",
    };

    const hash = generateHash(dataToHash);
    const signature = signHash(hash, privateKey);

    const entry = await ProductLedger.create({
      productId,
      productName,
      origin,
      basePrice,
      ownerRole: "FARMER",
      previousHash: "GENESIS",
      currentHash: hash,
      digitalSignature: signature,
    });

    const qrData = `PRODUCT_ID:${productId}`;
    const qrCode = await QRCode.toDataURL(qrData);

    res.json({ message: "Product added", entry, qrCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
