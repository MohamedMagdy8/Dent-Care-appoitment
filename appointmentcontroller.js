import Appointment from "../models/appointment.js";
import User from "../models/user.js";
import Doctor from "../models/doctors.js";

// =========== CREATE APPOINTMENT ===========
export const createAppointment = async (req, res) => {
  try {
    const { userId, doctorId, day, startTime, endTime } = req.body;

    const user = await User.findById(userId);
    if (!user || user.role !== "user") {
      return res.status(400).json({ success: false, error: "Invalid user or user role must be 'user'" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, error: "Doctor not found" });
    }

    // day is already a weekday name like "monday", "tuesday" etc.
    const weekday = day.toLowerCase();

    // Find the schedule for this day
    const daySchedule = (doctor.availableAppointments || []).find(
      apt => apt.day.toLowerCase() === weekday
    );

    if (!daySchedule) {
      return res.status(400).json({ success: false, error: "Doctor is not available on this day" });
    }

    // Check if the requested time slot exists in the doctor's available slots
    if (daySchedule.slots && daySchedule.slots.length > 0) {
      const requestedSlot = `${Math.floor(startTime)}:${String(Math.round((startTime % 1) * 60)).padStart(2, '0')}`;

      if (!daySchedule.slots.includes(requestedSlot)) {
        return res.status(400).json({
          success: false,
          error: `Time slot ${requestedSlot} is not available. Available slots: ${daySchedule.slots.join(', ')}`
        });
      }
    }

    // Check if this time is already booked
    const existing = await Appointment.findOne({
      doctor: doctorId,
      day: weekday,
      startTime: startTime
    });

    if (existing) {
      return res.status(400).json({ success: false, error: "This time is already booked" });
    }

    // Create the appointment
    const appointment = await Appointment.create({
      user: userId,
      doctor: doctorId,
      day: weekday,
      startTime: startTime,
      endTime: endTime || (startTime + 0.5)
    });

    res.status(201).json({ success: true, appointment });

  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// =========== GET USER APPOINTMENTS ===========
export const getUserAppointments = async (req, res) => {
  try {
    const { userId } = req.params;
    const appointments = await Appointment.find({ user: userId })
      .populate("doctor", "name email specialization")
      .sort({ day: 1, startTime: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== GET DOCTOR APPOINTMENTS ===========
export const getDoctorAppointments = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const appointments = await Appointment.find({ doctor: doctorId })
      .populate("user", "firstName lastName email")
      .sort({ day: 1, startTime: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== GET ALL APPOINTMENTS ===========
export const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate("user", "firstName lastName email")
      .populate("doctor", "name email");
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== GET MY APPOINTMENTS (for logged-in user) ===========
export const getMyAppointments = async (req, res) => {
  try {
    const userId = req.user._id; // From auth middleware
    const appointments = await Appointment.find({ user: userId })
      .populate("doctor", "name email specialization phone")
      .sort({ day: 1, startTime: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== GET LOGGED-IN DOCTOR'S APPOINTMENTS ===========
export const getMyDoctorAppointments = async (req, res) => {
  try {
    const doctorId = req.user._id; // From auth middleware
    const appointments = await Appointment.find({ doctor: doctorId })
      .populate("user", "firstName lastName email phoneNumber")
      .sort({ day: 1, startTime: 1 });
    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== GET BOOKED SLOTS FOR A DOCTOR ON A SPECIFIC DAY ===========
export const getDoctorDayAppointments = async (req, res) => {
  try {
    const { doctorId, day } = req.params;
    const weekday = day.toLowerCase();

    const appointments = await Appointment.find({
      doctor: doctorId,
      day: weekday,
      status: { $in: ["scheduled", "completed"] } // Don't count cancelled
    }).select("startTime endTime");

    res.json({ success: true, appointments });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== UPDATE APPOINTMENT STATUS ===========
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["scheduled", "completed", "cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status. Must be: scheduled, completed, or cancelled"
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    )
      .populate("user", "firstName lastName email")
      .populate("doctor", "name email specialization");

    if (!appointment) {
      return res.status(404).json({ success: false, error: "Appointment not found" });
    }

    res.json({ success: true, appointment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// =========== DELETE/CANCEL APPOINTMENT ===========
export const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findByIdAndDelete(id);

    if (!appointment) {
      return res.status(404).json({ success: false, error: "Appointment not found" });
    }

    res.json({ success: true, message: "Appointment cancelled successfully" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
