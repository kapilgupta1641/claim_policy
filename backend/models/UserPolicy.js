
const mongoose = require("mongoose");

const userPolicySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    policy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Policy",
      required: true,
    },
    purchaseDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "active", "expired", "cancelled"],
      default: "pending",
    },
    expiryDate: {
      type: Date,
      default: null,
    },
    remainingCoverage: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
  type: String,
  enum: ["unpaid", "paid"],
  default: "unpaid",
},
paidAt: {
  type: Date,
  default: null,
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserPolicy", userPolicySchema);
