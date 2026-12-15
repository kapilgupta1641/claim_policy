
const express = require("express");
const router = express.Router();

const UserPolicy = require("../models/UserPolicy");
const Policy = require("../models/Policy");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Submit policy request (User)
router.post("/:policyId", authMiddleware, async (req, res) => {
  try {
    const policy = await Policy.findOne({
      _id: req.params.policyId,
      isActive: true,
    });

    if (!policy) {
      return res.status(404).json({
        message: "Policy not found or inactive",
      });
    }

    const userPolicy = await UserPolicy.create({
      user: req.user.id,
      policy: policy._id,
      status: "pending",
      remainingCoverage: 0,
    });

    return res.status(201).json({
      message:
        "Policy request submitted successfully. Waiting for admin approval.",
      userPolicy,
    });
  } catch (error) {
    console.error("POLICY REQUEST ERROR:", error);
    return res.status(500).json({
      message: "Error submitting policy request",
    });
  }
});

// Get logged-in user's policies
router.get("/", authMiddleware, async (req, res) => {
  try {
    const policies = await UserPolicy.find({
      user: req.user.id,
    }).populate("policy");

    return res.status(200).json({
      message: "My policies fetched successfully",
      policies,
    });
  } catch (error) {
    console.error("GET MY POLICIES ERROR:", error);
    return res.status(500).json({
      message: "Error fetching my policies",
    });
  }
});

// Pay Premium (User - Demo Payment)
router.post("/:id/pay-premium", authMiddleware, async (req, res) => {
  try {
    const userPolicy = await UserPolicy.findOne({
      _id: req.params.id,
      user: req.user.id,
      status: "active",
    }).populate("policy");

    if (!userPolicy) {
      return res.status(404).json({
        message: "Active policy not found",
      });
    }

    if (userPolicy.paymentStatus === "paid") {
      return res.status(400).json({
        message: "Premium already paid",
      });
    }

    if (!userPolicy.policy) {
      return res.status(404).json({
        message: "Policy details not found",
      });
    }

    userPolicy.paymentStatus = "paid";
    userPolicy.paidAt = new Date();

    await userPolicy.save();

    return res.status(200).json({
      message: "Demo premium payment successful",
      payment: {
        policyId: userPolicy._id,
        policyName: userPolicy.policy.name,
        amount: userPolicy.policy.premium,
        paymentStatus: userPolicy.paymentStatus,
        paidAt: userPolicy.paidAt,
      },
    });
  } catch (error) {
    console.error("PREMIUM PAYMENT ERROR:", error);

    return res.status(500).json({
      message: "Error processing premium payment",
    });
  }
});

// Cancel purchased policy (User)
router.put("/:id/cancel", authMiddleware, async (req, res) => {
  try {
    const userPolicy = await UserPolicy.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!userPolicy) {
      return res.status(404).json({
        message: "Purchased policy not found",
      });
    }

    if (userPolicy.status !== "active") {
      return res.status(400).json({
        message: "Policy is not active",
      });
    }

    userPolicy.status = "cancelled";
    await userPolicy.save();

    return res.status(200).json({
      message: "Policy cancelled successfully",
      userPolicy,
    });
  } catch (error) {
    console.error("CANCEL POLICY ERROR:", error);
    return res.status(500).json({
      message: "Error cancelling policy",
    });
  }
});

// Get all pending policy requests (Admin)
router.get(
  "/admin/pending",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const requests = await UserPolicy.find({
        status: "pending",
      })
        .populate("user", "name email")
        .populate("policy");

      return res.status(200).json({ requests });
    } catch (error) {
      console.error("PENDING REQUEST ERROR:", error);
      return res.status(500).json({
        message: "Error fetching pending requests",
      });
    }
  }
);

// Approve policy request (Admin)
router.put(
  "/admin/:id/approve",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const userPolicy = await UserPolicy.findOne({
        _id: req.params.id,
        status: "pending",
      }).populate("policy");

      if (!userPolicy) {
        return res.status(404).json({
          message: "Pending policy request not found",
        });
      }

      if (!userPolicy.policy) {
        return res.status(404).json({
          message: "Policy details not found",
        });
      }

      const purchaseDate = new Date();
      const expiryDate = new Date(purchaseDate);

      expiryDate.setFullYear(
        expiryDate.getFullYear() + userPolicy.policy.duration
      );

      userPolicy.status = "active";
      userPolicy.purchaseDate = purchaseDate;
      userPolicy.expiryDate = expiryDate;
      userPolicy.remainingCoverage = userPolicy.policy.coverage;

      await userPolicy.save();

      return res.status(200).json({
        message: "Policy approved successfully",
        userPolicy,
      });
    } catch (error) {
      console.error("APPROVE POLICY ERROR:", error);
      return res.status(500).json({
        message: "Error approving policy",
      });
    }
  }
);

// Reject policy request (Admin)
router.put(
  "/admin/:id/reject",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const userPolicy = await UserPolicy.findOne({
        _id: req.params.id,
        status: "pending",
      });

      if (!userPolicy) {
        return res.status(404).json({
          message: "Pending policy request not found",
        });
      }

      userPolicy.status = "rejected";
      await userPolicy.save();

      return res.status(200).json({
        message: "Policy request rejected",
        userPolicy,
      });
    } catch (error) {
      console.error("REJECT POLICY ERROR:", error);
      return res.status(500).json({
        message: "Error rejecting policy request",
      });
    }
  }
);

module.exports = router;
