import User from "../models/user.js";
import Doctor from "../models/doctors.js";
import Notification from "../models/notification.js";
import transporter from "../transporter.js"; // استدعاء الملف السابق

export const sendNotification = async (req, res) => {
  try {
    const { userId, subject, message } = req.body;
    const doctorId = req.user._id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return res.status(403).json({ success: false, message: "Doctor not found" });

    const notification = await Notification.create({
      user: user._id,
      doctor: doctor._id,
      subject,
      message,
      isRead: false,
    });

    const mailOptions = {
      from: `"Dr. ${doctor.name}" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject,
      text: message,
    };

    await transporter.sendMail(mailOptions);

    res.status(200).json({ success: true, message: "Notification sent successfully", notification });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};
