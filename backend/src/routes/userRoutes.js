const express = require("express");
const crypto = require("crypto");
const User = require("../models/User");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { userId, role } = req.body;

  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: {
    type: "spki",        // ✅ modern public key
    format: "pem"
  },
  privateKeyEncoding: {
    type: "pkcs8",       // ✅ modern private key
    format: "pem"
  }
});


  await User.create({
    userId,
    role,
    publicKey
  });

  res.json({
    message: "User registered successfully",
    publicKey,
    privateKey
  });
});

module.exports = router;
