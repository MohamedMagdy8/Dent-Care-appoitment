import express from "express";
import { login, verify, register } from "../controllers/authcontroller.js";
import authmiddleware from "../middleware/authmiddleware.js";

const router = express.Router();

// Register new user
router.post("/register", register);

// Login user
router.post("/login", login);

// Verify token
router.get("/verify", authmiddleware, verify);

export default router;
