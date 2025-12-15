import Doctor from "../models/doctors.js";
import bcrypt from "bcrypt";

// Get all doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({ role: "doctor" }).select("-password");
    return res.status(200).json({ success: true, doctors });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Get doctors server error" });
  }
};
const addDoctor = async (req, res) => {
  try {
    const { name, email, password, specialization, phone, availableAppointments } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: "Name, email and password are required" });
    }

    const existing = await Doctor.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, error: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDoctor = new Doctor({
      name,
      email,
      password: hashedPassword,
      role: "doctor",
      specialization,
      phone,
      availableAppointments, // هنا بنضيف المواعيد
    });

    await newDoctor.save();

    return res.status(200).json({ success: true, doctor: newDoctor });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Add doctor server error" });
  }
};

// Get single doctor by ID
const getDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const doctor = await Doctor.findOne({ _id: id, role: "doctor" }).select("-password");

    if (!doctor) {
      return res.status(404).json({ success: false, error: "Doctor not found" });
    }

    return res.status(200).json({ success: true, doctor });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Get doctor server error" });
  }
};
// Edit doctor
const editDoctor = async (req, res) => {
  try {
    const { name, email, specialization, phone, availableAppointments } = req.body;
    const { id } = req.params;

    // بناء object التحديث ديناميكي
    const updateData = { name, email, specialization, phone };
    if (availableAppointments) {
      updateData.availableAppointments = availableAppointments;
    }

    const updatedDoctor = await Doctor.findOneAndUpdate(
      { _id: id, role: "doctor" },
      updateData,
      { new: true }
    ).select("-password");

    if (!updatedDoctor) {
      return res.status(404).json({ success: false, error: "Doctor not found" });
    }

    return res.status(200).json({ success: true, doctor: updatedDoctor });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: "Edit doctor server error" });
  }
};

// Delete doctor
const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedDoctor = await Doctor.findOneAndDelete({ _id: id, role: "doctor" });

    if (!deletedDoctor) {
      return res.status(404).json({ success: false, error: "Doctor not found" });
    }

    return res.status(200).json({ success: true, doctor: deletedDoctor });
  } catch (error) {
    console.error("Delete doctor error:", error);
    return res.status(500).json({ success: false, error: "Delete doctor server error" });
  }
};

export { addDoctor, getDoctors, getDoctor, editDoctor, deleteDoctor };
