import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRouter from './routes/auth.js';
import connectToDatabase from './db/db.js';
import DoctorRouter from './routes/doctor.js';
import userRouter from './routes/user.js';
import adminRoutes from "./routes/admin.js";
import appointmentRoutes from "./routes/appointment.js";
import notificationRoutes from "./routes/notification.js";
import User from "./models/user.js";
import bcrypt from "bcrypt";
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/doctors', DoctorRouter);
app.use('/api/users', userRouter);
app.use("/api/admin", adminRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/notifications", notificationRoutes);

// Seed admin user function
const seedAdminUser = async () => {
  try {
    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });

    if (existingAdmin) {
      console.log("✓ Admin user already exists");
      return;
    }

    const hashpassword = await bcrypt.hash("admin", 10);

    const adminUser = new User({
      firstName: "Super",
      lastName: "Admin",
      email: "admin@gmail.com",
      phoneNumber: "0000000000",
      address: "System Headquarters",
      gender: "other",
      dateOfBirth: new Date("1990-01-01"),
      bloodGroup: "",
      password: hashpassword,
      role: "admin",
      profileImage: ""
    });

    await adminUser.save();
    console.log("✓ Admin user created successfully");
    console.log("  Email: admin@gmail.com");
    console.log("  Password: admin");
  } catch (error) {
    console.error("✗ Error seeding admin user:", error.message);
  }
};

const startServer = async () => {
  try {
    await connectToDatabase();
    console.log('Connected to database successfully');

    // Seed admin user on startup
    await seedAdminUser();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health: http://localhost:${PORT}/api/auth`);
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
