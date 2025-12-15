import express from "express";
import {
  createAppointment,
  getUserAppointments,
  getDoctorAppointments,
  getAllAppointments,
  getMyAppointments,
  getMyDoctorAppointments,
  getDoctorDayAppointments,
  updateAppointmentStatus,
  deleteAppointment
} from "../controllers/appointmentcontroller.js";
import verifyUser from "../middleware/authmiddleware.js";

const router = express.Router();

// Create appointment
router.post("/", verifyUser, createAppointment);

// Get logged-in user's appointments
router.get("/my", verifyUser, getMyAppointments);

// Get logged-in doctor's appointments
router.get("/doctor", verifyUser, getMyDoctorAppointments);

// Get booked appointments for a doctor on a specific day
router.get("/doctor/:doctorId/day/:day", getDoctorDayAppointments);

// Get appointments for a specific user
router.get("/user/:userId", verifyUser, getUserAppointments);

// Get appointments for a specific doctor
router.get("/doctor/:doctorId", verifyUser, getDoctorAppointments);

// Update appointment status
router.put("/:id", verifyUser, updateAppointmentStatus);

// Delete/cancel appointment
router.delete("/:id", verifyUser, deleteAppointment);

// Get all appointments (Admin)
router.get("/", verifyUser, getAllAppointments);

export default router;
