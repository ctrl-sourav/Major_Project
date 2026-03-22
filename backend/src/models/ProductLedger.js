const mongoose = require("mongoose");

const ProductLedgerSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true,
    index: true,
    immutable: true,
    default: function () {
      return this._id.toString();
    }
  },

  productName: String,
  origin: String,
  quantity: Number,

  ownerRole: {
    type: String,
    enum: ["FARMER", "DISTRIBUTOR", "RETAILER"],
    required: true
  },

  transportInfo: String,
  quantityReceived: Number,
  markSold: Boolean,

  basePrice: Number,
  currentPrice: Number,

  signerUserId: { type: String },

  previousHash: { type: String },
  currentHash: { type: String, required: true },

  digitalSignature: { type: String, required: true },

  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("ProductLedger", ProductLedgerSchema);
