import User from "./models/user.js";
import bcrypt from "bcrypt";
import connectToDatabase from "./db/db.js";
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

const userRegister = async () => {
  let connectionEstablished = false;

  try {
    await connectToDatabase();
    connectionEstablished = true;
    console.log("Connected to database successfully");

    const existingUser = await User.findOne({
      email: "admin@gmail.com",
    });

    if (existingUser) {
      console.log("Admin user already exists:", existingUser.email);
      return true;
    }

    const hashpassword = await bcrypt.hash("admin", 10);

    const newUser = new User({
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

    await newUser.save();
    console.log("Admin user created successfully:", newUser.email);
    return true;
  } catch (error) {
    console.log("Error creating admin user:", error.message);
    return false;
  } finally {
    if (connectionEstablished && mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("Database connection closed");
    }
  }
};

const runRegistration = async () => {
  try {
    const success = await userRegister();
    if (success) {
      console.log("User registration process completed successfully");
    } else {
      console.log("User registration process failed");
    }
  } catch (error) {
    console.error("Registration failed:", error);
  } finally {
    process.exit(0);
  }
};

runRegistration();
