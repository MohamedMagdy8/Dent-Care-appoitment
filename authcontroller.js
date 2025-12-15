import User from '../models/user.js'
import Doctor from '../models/doctors.js'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'


const register = async (req, res) => {
  try { 
    const {
      firstName,
      lastName,
      email,
      phoneNumber,
      address,
      gender,
      dateOfBirth,
      bloodGroup,
      password,
      role,
      profileImage
    } = req.body;

    // ===== VALIDATION =====
    if (
      !firstName ||
      !lastName ||
      !email ||
      !phoneNumber ||
      !address ||
      !gender ||
      !dateOfBirth ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
        data: null
      });
    }

    // ===== Validate gender =====
    const allowedGenders = ["male", "female", "other"];
    if (!allowedGenders.includes(gender.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Gender must be male, female, or other",
        data: null
      });
    }

    // ===== Validate role =====
    const allowedRoles = ["user", "doctor", "admin"];
    if (role && !allowedRoles.includes(role.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: "Invalid role",
        data: null
      });
    }

    // ===== Validate phone =====
    if (!/^[0-9]+$/.test(phoneNumber)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must contain digits only",
        data: null
      });
    }

    // ===== Validate date =====
    if (isNaN(new Date(dateOfBirth).getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid date format",
        data: null
      });
    }

    // ===== CHECK IF USER EXISTS =====
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
        data: null
      });
    }

    // ===== HASH PASSWORD =====
    const hashedPassword = await bcrypt.hash(password, 10);

    // ===== CREATE USER =====
    const newUser = await User.create({
      firstName,
      lastName,
      email,
      phoneNumber,
      address,
      gender,
      dateOfBirth: new Date(dateOfBirth),
      bloodGroup: bloodGroup || "",
      password: hashedPassword,
      profileImage: profileImage || "",
      role: role?.toLowerCase() || "user"
    });

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: {
        id: newUser._id,
        fullName: `${newUser.firstName} ${newUser.lastName}`,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber,
        gender: newUser.gender,
        address: newUser.address,
        dateOfBirth: newUser.dateOfBirth,
        bloodGroup: newUser.bloodGroup,
        role: newUser.role,
        profileImage: newUser.profileImage
      }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
      data: null
    });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "Email and password are required",
      });
    }

    let user;
    let isDoctor = false;

    // ===================================
    // 1) البحث أولاً في User model
    // ===================================
    user = await User.findOne({ email }).select("+password");

    // ===================================
    // 2) لو مش موجود → ابحث في Doctor model
    // ===================================
    if (!user) {
      user = await Doctor.findOne({ email }).select("+password");
      if (user) isDoctor = true;
    }

    // لو لم يجد بأي منهما
    if (!user) {
      return res.status(404).json({
        success: false,
        error: "User Not Found",
      });
    }

    // التأكد من وجود كلمة السر
    if (!user.password) {
      return res.status(500).json({
        success: false,
        error: "Authentication error",
      });
    }

    // مقارنة كلمة السر
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: "Invalid email or password",
      });
    }

    // التأكد من وجود مفتاح JWT
    if (!process.env.JWT_KEY) {
      return res.status(500).json({
        success: false,
        error: "Server configuration error",
      });
    }

    // تسجيل الدخول وإنشاء التوكن
    const token = jwt.sign(
      {
        _id: user._id,
        role: isDoctor ? "doctor" : user.role,
      },
      process.env.JWT_KEY,
      { expiresIn: "10d" }
    );

    return res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: isDoctor ? "doctor" : user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};


// ====================== VERIFY ======================
const verify = async (req, res) => {
  try {
    let user;

    // Check if user is in User model
    user = await User.findById(req.user._id).select("-password");

    // If not found then check Doctor model
    if (!user) {
      user = await Doctor.findById(req.user._id).select("-password");
    }

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
};



export { register, login, verify }
