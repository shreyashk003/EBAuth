const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// ================= CONFIG =================
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";
const JWT_SECRET = process.env.JWT_SECRET || "SUPER_SECRET_KEY";

// ================= DB CONNECT & MODELS =================
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected (Mongoose)");
    seedRoles();
  })
  .catch(err => console.error("DB Error:", err));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "mentor", "admin"], default: "student" },
  college: { type: String },
  usn: { type: String },
  domain: { type: String }
});

const User = mongoose.model("User", userSchema);

async function seedRoles() {
  const adminExists = await User.findOne({ username: "admin" });
  if (!adminExists) {
    const hashed = await bcrypt.hash("admin123", 10);
    await User.create({ name: "Administrator", username: "admin", password: hashed, role: "admin" });
    console.log("Admin account seeded.");
  }
  
  const mentorExists = await User.findOne({ username: "mentor" });
  if (!mentorExists) {
    const hashed = await bcrypt.hash("mentor123", 10);
    await User.create({ name: "Head Mentor", username: "mentor", password: hashed, role: "mentor" });
    console.log("Mentor account seeded.");
  }
}

// ================= MIDDLEWARE =================
const verifyToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader) return res.status(403).json({ message: "No token provided" });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(403).json({ message: "Invalid token format" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
};

// ================= ROUTES =================

// 🔹 REGISTER
app.post("/register", async (req, res) => {
  try {
    const { name, college, usn, username, password, domain } = req.body;

    if (!name || !college || !usn || !username || !password || !domain) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name,
      college,
      usn,
      username,
      password: hashedPassword,
      domain,
      role: "student"
    });

    await newUser.save();
    res.json({ message: "Registration successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error registering user" });
  }
});

// 🔹 LOGIN
app.post("/login", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ message: "All fields required" });
    }

    const user = await User.findOne({ username, role });
    if (!user) return res.status(401).json({ message: "User not found or role mismatch" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ message: "Wrong password" });

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "10h" }
    );

    res.json({ token, message: "Login successful", user: { id: user._id, role: user.role, name: user.name } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login error" });
  }
});

// 🔹 PROTECTED ROUTES

app.get("/user", verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if(!user) return res.status(404).json({ message: "User not found" });
        res.json(user);
    } catch (e) {
        res.status(500).json({ message: "Error fetching user data" });
    }
});

app.get("/dashboard", verifyToken, (req, res) => {
  res.json({ message: `Welcome ${req.user.name || req.user.role}`, data: "Student-specific data here" });
});

app.get("/admin", verifyToken, authorizeRoles("admin"), async (req, res) => {
    try {
        const users = await User.find({ role: 'student' }).select('-password');
        res.json({ message: "Admin panel access granted", users });
    } catch (e) {
        res.status(500).json({ message: "Error fetching users for admin" });
    }
});

app.get("/mentor", verifyToken, authorizeRoles("mentor"), async (req, res) => {
    try {
        const students = await User.find({ role: 'student' }).select('-password');
        res.json({ message: "Mentor panel access granted", students });
    } catch(e) {
        res.status(500).json({ message: "Error fetching students for mentor" });
    }
});

// ================= START =================
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});