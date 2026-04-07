const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const multer = require("multer");
const { parse: parseCsv } = require("csv-parse/sync");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const uploadCsv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      (file.mimetype && file.mimetype.includes("csv")) ||
      (file.originalname && file.originalname.toLowerCase().endsWith(".csv"));
    if (ok) cb(null, true);
    else cb(new Error("Upload a .csv file only"));
  },
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentDB";
const JWT_SECRET = process.env.JWT_SECRET || "SUPER_SECRET_KEY";

const DOMAIN_OPTIONS = ["Java Full Stack", "Python Data Science", "Embedded"];

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected (Mongoose)");
    seedRoles();
  })
  .catch((err) => console.error("DB Error:", err));

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["student", "mentor", "admin"], default: "student" },
  college: { type: String },
  usn: { type: String },
  domain: { type: String },
  email: { type: String, default: "" },
  batchId: { type: String, default: "" },
});

const attendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    batchId: { type: String, required: true },
    dateKey: { type: String, required: true },
    status: { type: String, enum: ["present", "absent"], required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
attendanceSchema.index({ userId: 1, batchId: 1, dateKey: 1 }, { unique: true });

const mockResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    mockIndex: { type: Number, required: true, min: 1 },
    technicalScore: { type: Number, required: true },
    communicationScore: { type: Number, required: true },
    totalScore: { type: Number, required: true },
    feedback: { type: String, default: "" },
    interviewerName: { type: String, default: "" },
  },
  { timestamps: true }
);
mockResultSchema.index({ userId: 1, mockIndex: 1 }, { unique: true });

const questionSchema = new mongoose.Schema(
  {
    setTitle: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    question: { type: String, required: true },
    options: { type: [String], validate: [(a) => a.length >= 2 && a.length <= 6, "Need 2–6 options"] },
    correctIndex: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ["aptitude", "technical"], default: "aptitude" },
    domain: { type: String, default: "" },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
questionSchema.index({ setTitle: 1, order: 1 });

const User = mongoose.model("User", userSchema);
const AttendanceRecord = mongoose.model("AttendanceRecord", attendanceSchema);
const MockResult = mongoose.model("MockResult", mockResultSchema);
const Question = mongoose.model("Question", questionSchema);

async function seedRoles() {
  const adminExists = await User.findOne({ username: "admin" });
  if (!adminExists) {
    const hashed = await bcrypt.hash("admin123", 10);
    await User.create({
      name: "Administrator",
      username: "admin",
      password: hashed,
      role: "admin",
    });
    console.log("Admin account seeded.");
  }

  const mentorExists = await User.findOne({ username: "mentor" });
  if (!mentorExists) {
    const hashed = await bcrypt.hash("mentor123", 10);
    await User.create({
      name: "Head Mentor",
      username: "mentor",
      password: hashed,
      role: "mentor",
    });
    console.log("Mentor account seeded.");
  }
}

function verifyToken(req, res, next) {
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
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}

function toDateKey(d) {
  if (!d || typeof d !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return null;
  return d;
}

function normalizeCsvKey(k) {
  return String(k || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/_/g, "");
}

function normalizeCsvRow(row) {
  const o = {};
  for (const [k, v] of Object.entries(row)) {
    o[normalizeCsvKey(k)] = v == null ? "" : String(v).trim();
  }
  return o;
}

function parseCorrectIndex(raw, numOptions) {
  const s = String(raw ?? "")
    .trim()
    .toUpperCase();
  if (!s) return null;
  const letter = s.match(/^[ABCD]$/);
  if (letter) return letter[0].charCodeAt(0) - 65;
  const n = parseInt(s, 10);
  if (!Number.isNaN(n)) {
    if (n >= 1 && n <= numOptions) return n - 1;
    if (n >= 0 && n < numOptions) return n;
  }
  return null;
}

function studentPublic(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    username: u.username,
    usn: u.usn || "",
    email: u.email || "",
    domain: u.domain || "",
    batchId: u.batchId || "",
    college: u.college || "",
  };
}

// ================= REGISTER =================
app.post("/register", async (req, res) => {
  try {
    const { name, college, usn, username, password, domain, email, batchId } = req.body;

    if (!name || !college || !usn || !username || !password || !domain || !batchId) {
      return res.status(400).json({ message: "All fields are required, including internship batch" });
    }

    if (!DOMAIN_OPTIONS.includes(domain)) {
      return res.status(400).json({ message: "Invalid domain selected" });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      college,
      usn,
      username,
      password: hashedPassword,
      domain,
      email: typeof email === "string" ? email.trim() : "",
      batchId: String(batchId).trim(),
      role: "student",
    });

    res.json({ message: "Registration successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error registering user" });
  }
});

// ================= LOGIN =================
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

    res.json({
      token,
      message: "Login successful",
      user: { id: user._id, role: user.role, name: user.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Login error" });
  }
});

// ================= USER =================
app.get("/user", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (e) {
    res.status(500).json({ message: "Error fetching user data" });
  }
});

app.get("/dashboard", verifyToken, (req, res) => {
  res.json({ message: `Welcome ${req.user.name || req.user.role}`, data: "Student-specific data here" });
});

// ================= ADMIN =================
app.get("/admin", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const users = await User.find({ role: "student" }).select("-password");
    res.json({ message: "Admin panel access granted", users });
  } catch (e) {
    res.status(500).json({ message: "Error fetching users for admin" });
  }
});

app.patch("/admin/students/:id", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { batchId, domain, email } = req.body;
    const u = await User.findOne({ _id: req.params.id, role: "student" });
    if (!u) return res.status(404).json({ message: "Student not found" });

    if (domain !== undefined) {
      if (!DOMAIN_OPTIONS.includes(domain)) {
        return res.status(400).json({ message: "Invalid domain" });
      }
      u.domain = domain;
    }
    if (batchId !== undefined) u.batchId = String(batchId).trim();
    if (email !== undefined) u.email = String(email).trim();

    await u.save();
    res.json({ message: "Updated", student: studentPublic(u) });
  } catch (e) {
    res.status(500).json({ message: "Error updating student" });
  }
});

app.post("/admin/mock-result", verifyToken, authorizeRoles("admin"), async (req, res) => {
  try {
    const { userId, mockIndex, technicalScore, communicationScore, totalScore, feedback, interviewerName } =
      req.body;

    if (!userId || mockIndex == null) {
      return res.status(400).json({ message: "userId and mockIndex are required" });
    }

    const st = await User.findOne({ _id: userId, role: "student" });
    if (!st) return res.status(404).json({ message: "Student not found" });

    const tech = Number(technicalScore);
    const comm = Number(communicationScore);
    let total = totalScore != null ? Number(totalScore) : tech + comm;
    if ([tech, comm, total].some((n) => Number.isNaN(n))) {
      return res.status(400).json({ message: "Scores must be numbers" });
    }

    const doc = await MockResult.findOneAndUpdate(
      { userId, mockIndex: Number(mockIndex) },
      {
        userId,
        mockIndex: Number(mockIndex),
        technicalScore: tech,
        communicationScore: comm,
        totalScore: total,
        feedback: feedback != null ? String(feedback) : "",
        interviewerName: interviewerName != null ? String(interviewerName) : "",
      },
      { upsert: true, new: true }
    );

    res.json({ message: "Saved", result: doc });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error saving mock result" });
  }
});

// ================= MENTOR =================

function mentorUploadCsvMiddleware(req, res, next) {
  uploadCsv.single("file")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || "File upload error" });
    next();
  });
}

app.post(
  "/mentor/questions/upload",
  verifyToken,
  authorizeRoles("mentor"),
  mentorUploadCsvMiddleware,
  async (req, res) => {
    try {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({ message: "CSV file is required (field name: file)" });
      }

      const setTitle = String(req.body.setTitle || "").trim();
      if (!setTitle) {
        return res.status(400).json({ message: "setTitle is required (name this question set)" });
      }

      let type = String(req.body.type || "aptitude").toLowerCase();
      if (!["aptitude", "technical"].includes(type)) type = "aptitude";

      let domain = String(req.body.domain || "").trim();
      if (domain && !DOMAIN_OPTIONS.includes(domain)) {
        return res.status(400).json({ message: "Invalid domain" });
      }

      let rows;
      try {
        const text = req.file.buffer.toString("utf8").replace(/^\uFEFF/, "");
        rows = parseCsv(text, {
          columns: true,
          skip_empty_lines: true,
          trim: true,
          relax_column_count: true,
        });
      } catch (e) {
        return res.status(400).json({ message: "Could not parse CSV. Check format and headers." });
      }

      if (!rows.length) {
        return res.status(400).json({ message: "CSV has no data rows" });
      }

      const mentorId = req.user.id;
      const docs = [];
      const rowErrors = [];

      rows.forEach((row, i) => {
        const line = i + 2;
        const r = normalizeCsvRow(row);

        const qtext =
          r.question ||
          r.questiontext ||
          r.prompt ||
          r.q ||
          "";
        if (!qtext) {
          rowErrors.push({ line, error: "Missing question text" });
          return;
        }

        const oa = r.optiona || r.option1 || r.a || "";
        const ob = r.optionb || r.option2 || r.b || "";
        const oc = r.optionc || r.option3 || r.c || "";
        const od = r.optiond || r.option4 || r.d || "";

        const options = [oa, ob, oc, od].filter((x) => x.length > 0);
        if (options.length < 2) {
          rowErrors.push({ line, error: "Need question plus at least two options (optionA, optionB, …)" });
          return;
        }

        const correctRaw = r.correctanswer || r.correct || r.answer || r.key || "";
        const idx = parseCorrectIndex(correctRaw, options.length);
        if (idx == null) {
          rowErrors.push({
            line,
            error: `Invalid correct answer "${correctRaw}" (use A–D or 1–${options.length})`,
          });
          return;
        }

        const rowType = String(r.type || type).toLowerCase();
        const finalType = ["aptitude", "technical"].includes(rowType) ? rowType : type;

        docs.push({
          setTitle,
          order: docs.length,
          question: qtext,
          options,
          correctIndex: idx,
          type: finalType,
          domain,
          uploadedBy: mentorId,
        });
      });

      if (!docs.length) {
        return res.status(400).json({
          message: "No valid questions found",
          rowErrors,
        });
      }

      await Question.insertMany(docs, { ordered: false });

      res.json({
        message: "Questions uploaded",
        imported: docs.length,
        setTitle,
        skippedRows: rowErrors.length,
        rowErrors: rowErrors.slice(0, 25),
      });
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Error saving questions" });
    }
  }
);

app.get("/mentor/question-sets", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const sets = await Question.aggregate([
      {
        $group: {
          _id: "$setTitle",
          count: { $sum: 1 },
          type: { $first: "$type" },
          domain: { $first: "$domain" },
          updatedAt: { $max: "$updatedAt" },
        },
      },
      { $sort: { updatedAt: -1 } },
      { $limit: 40 },
    ]);

    res.json({
      sets: sets.map((s) => ({
        setTitle: s._id,
        count: s.count,
        type: s.type,
        domain: s.domain || "",
        updatedAt: s.updatedAt,
      })),
    });
  } catch (e) {
    res.status(500).json({ message: "Error listing question sets" });
  }
});

app.get("/mentor/roster", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const { batchId, domain } = req.query;
    if (!batchId || !domain) {
      return res.status(400).json({ message: "batchId and domain are required" });
    }
    if (!DOMAIN_OPTIONS.includes(domain)) {
      return res.status(400).json({ message: "Invalid domain" });
    }

    const students = await User.find({
      role: "student",
      batchId: String(batchId),
      domain: String(domain),
    })
      .select("-password")
      .sort({ name: 1 });

    res.json({ students: students.map(studentPublic) });
  } catch (e) {
    res.status(500).json({ message: "Error fetching roster" });
  }
});

app.get("/mentor/attendance", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const { batchId, domain, date } = req.query;
    const dateKey = toDateKey(date);
    if (!batchId || !domain || !dateKey) {
      return res.status(400).json({ message: "batchId, domain, and date (YYYY-MM-DD) are required" });
    }
    if (!DOMAIN_OPTIONS.includes(domain)) {
      return res.status(400).json({ message: "Invalid domain" });
    }

    const students = await User.find({
      role: "student",
      batchId: String(batchId),
      domain: String(domain),
    })
      .select("-password")
      .sort({ name: 1 });

    const ids = students.map((s) => s._id);
    const records = await AttendanceRecord.find({
      batchId: String(batchId),
      dateKey,
      userId: { $in: ids },
    });

    const byUser = {};
    records.forEach((r) => {
      byUser[r.userId.toString()] = r.status;
    });

    const rows = students.map((s) => ({
      ...studentPublic(s),
      status: byUser[s._id.toString()] ?? null,
    }));

    const present = rows.filter((r) => r.status === "present").length;
    const absent = rows.filter((r) => r.status === "absent").length;
    const unmarked = rows.length - present - absent;

    res.json({
      dateKey,
      totalStudents: rows.length,
      present,
      absent,
      unmarked,
      rows,
    });
  } catch (e) {
    res.status(500).json({ message: "Error fetching attendance" });
  }
});

app.put("/mentor/attendance", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const mentorId = req.user.id;
    const { batchId, domain, date, entries } = req.body;
    const dateKey = toDateKey(date);

    if (!batchId || !domain || !dateKey || !Array.isArray(entries)) {
      return res.status(400).json({ message: "batchId, domain, date, and entries[] are required" });
    }
    if (!DOMAIN_OPTIONS.includes(domain)) {
      return res.status(400).json({ message: "Invalid domain" });
    }

    const students = await User.find({
      role: "student",
      batchId: String(batchId),
      domain: String(domain),
    }).select("_id");

    const allowed = new Set(students.map((s) => s._id.toString()));

    const ops = [];
    for (const e of entries) {
      if (!e || !e.userId || !["present", "absent"].includes(e.status)) continue;
      if (!allowed.has(String(e.userId))) continue;
      ops.push({
        updateOne: {
          filter: { userId: e.userId, batchId: String(batchId), dateKey },
          update: {
            $set: {
              userId: e.userId,
              batchId: String(batchId),
              dateKey,
              status: e.status,
              updatedBy: mentorId,
            },
          },
          upsert: true,
        },
      });
    }

    if (ops.length) {
      await AttendanceRecord.bulkWrite(ops);
    }

    res.json({ message: "Attendance saved" });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: "Error saving attendance" });
  }
});

app.get("/mentor/students/search", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    if (!q) {
      return res.json({ students: [] });
    }

    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");

    const students = await User.find({
      role: "student",
      $or: [{ name: rx }, { usn: rx }, { username: rx }, { email: rx }],
    })
      .select("-password")
      .limit(30)
      .sort({ name: 1 });

    res.json({ students: students.map(studentPublic) });
  } catch (e) {
    res.status(500).json({ message: "Error searching students" });
  }
});

app.get("/mentor/students/:id/results", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student id" });
    }

    const st = await User.findOne({ _id: req.params.id, role: "student" }).select("-password");
    if (!st) return res.status(404).json({ message: "Student not found" });

    const mocks = await MockResult.find({ userId: st._id }).sort({ mockIndex: 1 }).lean();

    const mockPayload = mocks.map((m) => ({
      mockIndex: m.mockIndex,
      label: `Mock test ${m.mockIndex}`,
      technicalScore: m.technicalScore,
      communicationScore: m.communicationScore,
      totalScore: m.totalScore,
      feedback: m.feedback || "",
      interviewerName: m.interviewerName || "",
      evaluatedAt: m.updatedAt,
    }));

    let overall = null;
    if (mockPayload.length) {
      const n = mockPayload.length;
      const technicalScore = Math.round(
        mockPayload.reduce((s, m) => s + m.technicalScore, 0) / n
      );
      const communicationScore = Math.round(
        mockPayload.reduce((s, m) => s + m.communicationScore, 0) / n
      );
      const totalScore = Math.round(mockPayload.reduce((s, m) => s + m.totalScore, 0) / n);
      const feedback = mockPayload
        .map((m) => `Mock ${m.mockIndex}: ${m.feedback || "—"}`)
        .join("\n");
      overall = { technicalScore, communicationScore, totalScore, feedback };
    }

    res.json({
      student: studentPublic(st),
      mocks: mockPayload,
      overall,
    });
  } catch (e) {
    res.status(500).json({ message: "Error fetching results" });
  }
});

app.get("/mentor", verifyToken, authorizeRoles("mentor"), async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password").sort({ name: 1 });
    res.json({ message: "Mentor panel access granted", students: students.map(studentPublic) });
  } catch (e) {
    res.status(500).json({ message: "Error fetching students for mentor" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
