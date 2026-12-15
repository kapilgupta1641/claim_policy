
const express = require("express");
const router = express.Router();

const Claim = require("../models/Claim");
const UserPolicy = require("../models/UserPolicy");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
/** 
 * @swagger
 * tags:
 *   - name: Claims
 *     description: Claims management APIs
 */

/**
 * @swagger
 * /api/claims:
 *   post:
 *     summary: Submit a claim
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *   get:
 *     summary: Get all claims (Admin)
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *
 * /api/claims/my-claims:
 *   get:
 *     summary: Get logged-in user's claims
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 *
 * /api/claims/{id}/review:
 *   put:
 *     summary: Approve or reject a claim (Admin)
 *     tags: [Claims]
 *     security:
 *       - bearerAuth: []
 */

// Reusable population for user and policy details
const populateClaimDetails = (query) =>
  query
    .populate("user", "name email")
    .populate({
      path: "userPolicy",
      populate: {
        path: "policy",
        select: "name premium coverage",
      },
    });

// Submit a claim
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { userPolicyId, claimAmount, reason } = req.body;

    if (!userPolicyId || !claimAmount || !reason) {
      return res.status(400).json({
        message: "User policy ID, claim amount and reason are required",
      });
    }

    if (
      !Number.isFinite(Number(claimAmount)) ||
      Number(claimAmount) <= 0
    ) {
      return res.status(400).json({
        message: "Claim amount must be greater than zero",
      });
    }

    const userPolicy = await UserPolicy.findOne({
      _id: userPolicyId,
      user: req.user.id,
      status: "active",
      paymentStatus: "paid",
      expiryDate: { $gt: new Date() },
    });

    if (!userPolicy) {
      return res.status(404).json({
        message: "Active purchased policy not found",
      });
    }

    if (Number(claimAmount) > userPolicy.remainingCoverage) {
      return res.status(400).json({
        message: "Claim amount exceeds remaining coverage",
        remainingCoverage: userPolicy.remainingCoverage,
      });
    }

    const claim = await Claim.create({
      user: req.user.id,
      userPolicy: userPolicy._id,
      claimAmount: Number(claimAmount),
      reason: reason.trim(),
    });

    return res.status(201).json({
      message: "Claim submitted successfully",
      claim,
    });
  } catch (error) {
    console.error("SUBMIT CLAIM ERROR:", error);

    return res.status(500).json({
      message: "Error submitting claim",
    });
  }
});

// Get logged-in user's claims
router.get("/my-claims", authMiddleware, async (req, res) => {
  try {
    const claims = await populateClaimDetails(
      Claim.find({ user: req.user.id })
    ).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "My claims fetched successfully",
      claims,
    });
  } catch (error) {
    console.error("MY CLAIMS ERROR:", error);

    return res.status(500).json({
      message: "Error fetching claims",
    });
  }
});

// Admin: view all claims
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const claims = await populateClaimDetails(
      Claim.find()
    ).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "All claims fetched successfully",
      claims,
    });
  } catch (error) {
    console.error("GET ALL CLAIMS ERROR:", error);

    return res.status(500).json({
      message: "Error fetching claims",
    });
  }
});

// Admin: approve or reject a claim
router.put("/:id/review", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        message: "Status must be approved or rejected",
      });
    }

    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        message: "Claim not found",
      });
    }

    if (claim.status !== "pending") {
      return res.status(400).json({
        message: "Claim has already been reviewed",
      });
    }

    if (status === "approved") {
      const userPolicy = await UserPolicy.findOneAndUpdate(
        {
          _id: claim.userPolicy,
          user: claim.user,
          status: "active",
          expiryDate: { $gt: new Date() },
          remainingCoverage: { $gte: claim.claimAmount },
        },
        {
          $inc: {
            remainingCoverage: -claim.claimAmount,
          },
        },
        { new: true }
      );

      if (!userPolicy) {
        return res.status(400).json({
          message:
            "Policy is inactive, expired, or has insufficient coverage",
        });
      }
    }

    claim.status = status;
    claim.reviewedAt = new Date();

    await claim.save();

    

    const updatedClaim = await populateClaimDetails(
      Claim.findById(claim._id)
    );

    return res.status(200).json({
      message: `Claim ${status} successfully`,
      claim: updatedClaim,
    });
  } catch (error) {
    console.error("REVIEW CLAIM ERROR:", error);

    return res.status(500).json({
      message: "Error reviewing claim",
    });
  }
});

module.exports = router;
