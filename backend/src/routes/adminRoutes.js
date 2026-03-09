const express = require("express");
const User = require("../models/User");
const ProductLedger = require("../models/ProductLedger");

const router = express.Router();

router.get("/users", async (req, res) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/ledger", async (req, res) => {
  try {
    const entries = await ProductLedger.find({}).sort({ timestamp: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
