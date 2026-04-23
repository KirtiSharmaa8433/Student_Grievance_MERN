const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(express.json());
app.use(cors());

/* ===========================
   MongoDB Connection
=========================== */
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ DB Error:", err));

/* ===========================
   Student Schema
=========================== */
const studentSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }
}, { timestamps: true });

const Student = mongoose.model("Student", studentSchema);

/* ===========================
   Grievance Schema
=========================== */
const grievanceSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
        type: String,
        enum: ["Academic", "Hostel", "Transport", "Other"],
        required: true
    },
    date: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ["Pending", "Resolved"],
        default: "Pending"
    }
}, { timestamps: true });

const Grievance = mongoose.model("Grievance", grievanceSchema);

/* ===========================
   Auth Middleware
=========================== */
const authMiddleware = (req, res, next) => {
    try {
        const header = req.headers.authorization;

        if (!header || !header.startsWith("Bearer ")) {
            return res.status(401).json({ message: "Unauthorized: No token" });
        }

        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded; // { id }

        next();

    } catch (error) {
        return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }
};

/* ===========================
   Auth Routes
=========================== */

/* 🔹 Register */
app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields required" });
        }

        const existingUser = await Student.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Duplicate email" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newStudent = new Student({
            name,
            email,
            password: hashedPassword
        });

        await newStudent.save();

        res.status(201).json({ message: "Registration successful" });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* 🔹 Login */
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const student = await Student.findOne({ email });
        if (!student) {
            return res.status(400).json({ message: "Invalid login" });
        }

        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid login" });
        }

        const token = jwt.sign(
            { id: student._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email
            }
        });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* ===========================
   Grievance Routes
=========================== */

/* 🔹 Submit Grievance */
app.post("/api/grievances", authMiddleware, async (req, res) => {
    try {
        const { title, description, category } = req.body;

        const grievance = new Grievance({
            student: req.user.id,
            title,
            description,
            category
        });

        await grievance.save();

        res.status(201).json(grievance);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* 🔹 Get All Grievances */
app.get("/api/grievances", authMiddleware, async (req, res) => {
    try {
        const data = await Grievance.find({ student: req.user.id });
        res.json(data);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* 🔹 Search */
app.get("/api/grievances/search", authMiddleware, async (req, res) => {
    try {
        const title = req.query.title || "";

        const data = await Grievance.find({
            student: req.user.id,
            title: { $regex: title, $options: "i" }
        });

        res.json(data);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});
/* 🔹 Get by ID */
app.get("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findOne({
            _id: req.params.id,
            student: req.user.id
        });

        if (!grievance) {
            return res.status(404).json({ message: "Not found" });
        }

        res.json(grievance);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* 🔹 Update */
app.put("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        const grievance = await Grievance.findOne({
            _id: req.params.id,
            student: req.user.id
        });

        if (!grievance) {
            return res.status(404).json({ message: "Not found" });
        }

        grievance.title = req.body.title || grievance.title;
        grievance.description = req.body.description || grievance.description;
        grievance.category = req.body.category || grievance.category;
        grievance.status = req.body.status || grievance.status;

        await grievance.save();

        res.json(grievance);

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

/* 🔹 Delete */
app.delete("/api/grievances/:id", authMiddleware, async (req, res) => {
    try {
        await Grievance.deleteOne({
            _id: req.params.id,
            student: req.user.id
        });

        res.json({ message: "Deleted successfully" });

    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});




/* ===========================
   Server Start
=========================== */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});