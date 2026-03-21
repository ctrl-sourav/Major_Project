const mongoose = require("mongoose");

const ProductLedgerSchema = new mongoose.Schema({
  productId: { type: String, required: true },

  productName: String,
  origin: String,

  ownerRole: {
    type: String,
    enum: ["FARMER", "DISTRIBUTOR", "RETAILER"],
    required: true
  },

  transportInfo: String,
  markSold: Boolean,

  basePrice: Number,
  currentPrice: Number,

  previousHash: { type: String },
  currentHash: { type: String, required: true },

  digitalSignature: { type: String, required: true },

  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ProductLedger", ProductLedgerSchema);
