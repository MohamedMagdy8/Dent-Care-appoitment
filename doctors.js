import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true, minlength: 2 },

    email: { type: String, required: true, unique: true },

    phone: { type: String, required: true },
    specialization: { type: String, required: true },
    availableAppointments: { type: [], required: true },


    password: { type: String, required: true, select: false },

    role: {
        type: String,
        enum: ["user", "doctor", "admin"],
        default: "doctor",
        required: true
    },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

// Auto-update updatedAt
doctorSchema.pre("save", function (next) {
    this.updatedAt = Date.now();
    next();
});

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;