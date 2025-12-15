import User from "../models/user.js";
import Doctor from "../models/doctors.js";
import Appointment from "../models/appointment.js";

export const getAdminSummary = async (req, res) => {
  try {
    // Count documents
    const patientsCount = await User.countDocuments({ role: "user" });
    const doctorsCount = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();

    // Appointment statistics
    const scheduledAppointments = await Appointment.countDocuments({ status: "scheduled" });
    const completedAppointments = await Appointment.countDocuments({ status: "completed" });
    const cancelledAppointments = await Appointment.countDocuments({ status: "cancelled" });

    // Get recent patients (last 5)
    const recentPatients = await User.find({ role: "user" })
      .select("firstName lastName email createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    // Get recent appointments (last 5)
    const recentAppointments = await Appointment.find()
      .populate("user", "firstName lastName")
      .populate("doctor", "name specialization")
      .sort({ createdAt: -1 })
      .limit(5);

    // Appointments by day of week
    const appointmentsByDay = await Appointment.aggregate([
      {
        $group: {
          _id: "$day",
          count: { $sum: 1 }
        }
      }
    ]);

    // Appointments by status for chart
    const appointmentsByStatus = {
      scheduled: scheduledAppointments,
      completed: completedAppointments,
      cancelled: cancelledAppointments
    };

    // Top doctors by appointments
    const topDoctors = await Appointment.aggregate([
      {
        $group: {
          _id: "$doctor",
          appointmentCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "doctors",
          localField: "_id",
          foreignField: "_id",
          as: "doctorInfo"
        }
      },
      { $unwind: "$doctorInfo" },
      {
        $project: {
          doctorName: "$doctorInfo.name",
          specialization: "$doctorInfo.specialization",
          appointmentCount: 1
        }
      },
      { $sort: { appointmentCount: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        patients: patientsCount,
        doctors: doctorsCount,
        totalAppointments,
        scheduledAppointments,
        completedAppointments,
        cancelledAppointments,
        appointmentsByStatus,
        appointmentsByDay,
        recentPatients,
        recentAppointments,
        topDoctors
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server Error" });
  }
};

