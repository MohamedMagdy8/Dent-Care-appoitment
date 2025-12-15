import express from "express";
import { getAdminSummary } from "../controllers/admincontroller.js";

const router = express.Router();

router.get("/summary", getAdminSummary);

export default router;
