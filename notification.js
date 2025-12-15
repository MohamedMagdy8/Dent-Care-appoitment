// routes/notification.js
import express from "express";
import { sendNotification } from "../controllers/notificationcontroller.js";
import authMiddleware from "../middleware/authmiddleware.js";

const router = express.Router();

// إرسال إشعار من الطبيب
router.post("/send", authMiddleware, sendNotification);



export default router;

