import express from "express";
import { getUsers, getMyProfile, updateMyProfile, getUserById } from "../controllers/usercontroller.js";
import authMiddleware from "../middleware/authmiddleware.js";

const router = express.Router();

// Get logged-in user's profile
router.get("/profile/me", authMiddleware, getMyProfile);

// Update logged-in user's profile
router.put("/profile/me", authMiddleware, updateMyProfile);

// Get all users
router.get("/", authMiddleware, getUsers);

// Get specific user by ID
router.get("/:id", authMiddleware, getUserById);

export default router;
