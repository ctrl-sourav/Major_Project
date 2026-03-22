const express = require("express");
const ProductLedger = require("../models/ProductLedger");
const User = require("../models/User");
const generateHash = require("../crypto/hash");
const { signHash, verifySignature } = require("../crypto/signature");

const router = express.Router();

router.post("/update", async (req, res) => {
  try {
    const { productId, transportInfo, quantityReceived, privateKey } = req.body;
    const authenticatedUser = await User.findOne({ userId: req.user.userId });

    if (!authenticatedUser) {
      return res.status(401).json({ error: "Authenticated user not found" });
    }

    const normalizedQuantityReceived = Number(quantityReceived);
    if (!Number.isFinite(normalizedQuantityReceived) || normalizedQuantityReceived <= 0) {
      return res.status(400).json({ error: "Quantity received must be a positive number" });
    }

    const lastEntry = await ProductLedger
      .findOne({ productId })
      .sort({ timestamp: -1 });

    if (!lastEntry) {
      return res.status(404).json({ error: "Product not found" });
    }

    const dataToHash = {
      productId,
      quantityReceived: normalizedQuantityReceived,
      transportInfo,
      ownerRole: "DISTRIBUTOR",
      previousHash: lastEntry.currentHash
    };

    const hash = generateHash(dataToHash);
    const signature = signHash(hash, privateKey);

    if (!verifySignature(hash, signature, authenticatedUser.publicKey)) {
      return res.status(400).json({ error: "Provided private key does not match authenticated user" });
    }

    const entry = await ProductLedger.create({
      productId,
      quantityReceived: normalizedQuantityReceived,
      transportInfo,
      signerUserId: authenticatedUser.userId,
      ownerRole: "DISTRIBUTOR",
      previousHash: lastEntry.currentHash,
      currentHash: hash,
      digitalSignature: signature
    });

    res.json({ message: "Distributor update added", entry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
