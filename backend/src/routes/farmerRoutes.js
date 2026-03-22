const QRCode = require("qrcode");
const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const User = require("../models/User");
const generateHash = require("../crypto/hash");
const { signHash, verifySignature } = require("../crypto/signature");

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
          quantity: entry.quantity ?? 1,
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
    const { productName, origin, quantity, basePrice, privateKey } = req.body;
    const authenticatedUser = await User.findOne({ userId: req.user.userId });

    if (!authenticatedUser) {
      return res.status(401).json({ error: "Authenticated user not found" });
    }

    const normalizedQuantity = Number(quantity);
    const normalizedBasePrice = Number(basePrice);

    if (!Number.isFinite(normalizedQuantity) || normalizedQuantity <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive number" });
    }

    if (!Number.isFinite(normalizedBasePrice) || normalizedBasePrice <= 0) {
      return res.status(400).json({ error: "Base price must be a positive number" });
    }

    const entry = new ProductLedger({
      productName,
      origin,
      quantity: normalizedQuantity,
      basePrice: normalizedBasePrice,
      signerUserId: authenticatedUser.userId,
      ownerRole: "FARMER",
      previousHash: "GENESIS"
    });

    const productId = entry.productId || entry._id.toString();
    entry.productId = productId;

    const dataToHash = {
      productId,
      productName,
      origin,
      quantity: normalizedQuantity,
      basePrice: normalizedBasePrice,
      ownerRole: "FARMER",
      previousHash: "GENESIS",
    };

    const hash = generateHash(dataToHash);
    const signature = signHash(hash, privateKey);

    if (!verifySignature(hash, signature, authenticatedUser.publicKey)) {
      return res.status(400).json({ error: "Provided private key does not match authenticated user" });
    }

    entry.currentHash = hash;
    entry.digitalSignature = signature;

    await entry.save();

    const qrData = productId;
    const qrCode = await QRCode.toDataURL(qrData);

    res.json({ message: "Product added", entry, qrCode });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
