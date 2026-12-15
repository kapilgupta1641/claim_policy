
const express = require("express");
const router = express.Router();
const Policy = require("../models/Policy");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
/**
 * @swagger
 * /api/policies:
 *   get:
 *     
 *     tags: [Policies]
 *     responses:
 *       200:
 *         description: Policies fetched successfully
 *       500:
 *         description: Error fetching policies
 */
router.get("/", async (req, res) => {
  try {
    const policies = await Policy.find({ isActive: true });

    return res.status(200).json({
      message: "Policies fetched successfully",
      policies,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error fetching policies",
    });
  }
});

/**
 * @swagger
 * /api/policies:
 *   post:
 *    
 *     tags: [Policies]
 *     security: 
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - premium
 *               - coverage
 *               - duration
 *             properties:
 *               name:
 *                 type: string
 *               premium:
 *                 type: number
 *               coverage:
 *                 type: number
 *               duration:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Policy created successfully
 *       400:
 *         description: Required fields missing
 *       500:
 *         description: Server error
 */
router.post("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { name, premium, coverage, duration, description } = req.body;

    if (!name || premium == null || coverage == null || duration == null) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    const policy = await Policy.create({
      name,
      premium,
      coverage,
      duration,
      description,
    });

    return res.status(201).json({
      message: "Policy created successfully",
      policy,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error creating policy",
    });
  }
});
router.put("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const updatedPolicy = await Policy.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedPolicy) {
      return res.status(404).json({
        message: "Policy not found",
      });
    }

    return res.status(200).json({
      message: "Policy updated successfully",
      policy: updatedPolicy,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error updating policy",
    });
  }
});


router.delete("/:id", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const deletedPolicy = await Policy.findByIdAndDelete(req.params.id);

    if (!deletedPolicy) {
      return res.status(404).json({
        message: "Policy not found",
      });
    }

    return res.status(200).json({
      message: "Policy deleted successfully",
      policy: deletedPolicy,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Error deleting policy",
    });
  }
});
module.exports = router;
