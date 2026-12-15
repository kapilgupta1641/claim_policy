
const express = require("express");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB user ID
 *     responses:
 *       200:
 *         description: Profile fetched successfully
 *       401:
 *         description: Missing or invalid token
 *       403:
 *         description: Cannot access another user's profile
 *       404:
 *         description: User not found
 */



const adminMiddleware = require("../middleware/adminMiddleware");

// GET ALL USERS (ADMIN ONLY)
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Users fetched successfully",
      users,
    });
  } catch (error) {
    console.error("Fetch users error:", error);

    return res.status(500).json({
      message: "Unable to fetch users",
    });
  }
});

// GET USER PROFILE
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    // User can access only their own profile
    if (req.user.id !== req.params.id) {
      return res.status(403).json({
        message: "Access denied. You can only view your own profile.",
      });
    }

    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user,
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid user ID",
    });
  }
});

module.exports = router;
