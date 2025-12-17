const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ MySQL connection (USER DB)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",       
  password: "",        
  database: "userdb",
});

db.connect((err) => {
  if (err) {
    console.error("User DB connection error:", err);
  } else {
    console.log("Connected to userdb");
  }
});

// Simple home route (optional)
app.get("/", (req, res) => {
  res.send("User Service is running");
});

// 🔐 Helper: Generate JWT
function generateToken(userId) {
  return jwt.sign({ id: userId }, "secret123", { expiresIn: "30m" });
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secret123");
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ✅ REGISTER USER
app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
      "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
      [name, email, hashedPassword],
      (err, result) => {
        if (err) {
          console.error(err);
          // duplicate email case
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ error: "Email already registered" });
          }
          return res.status(500).json({ error: "Database error" });
        }
        res.json({ message: "User registered successfully" });
      }
    );
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// ✅ LOGIN USER
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: "Email and password are required" });

  db.query("SELECT * FROM users WHERE email = ?", [email], async (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Database error" });
    }

    if (rows.length === 0) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = generateToken(user.id);

    res.json({
      message: "Login successful",
      token,
    });
  });
});

// 🔐 AUTH MIDDLEWARE (for protected routes)
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, "secret123");
    req.userId = decoded.id;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// ✅ GET PROFILE (Protected)
app.get("/profile", authMiddleware, (req, res) => {
  const userId = req.userId;

  db.query(
    "SELECT id, name, email FROM users WHERE id = ?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Database error" });
      }
      if (rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(rows[0]);
    }
  );
});

// GET ALL USERS (Protected)
app.get("/users", authMiddleware, (req, res) => {
  db.query(
    "SELECT id, name, email FROM users",
    (err, users) => {
      if (err) {
        console.error("Error fetching users:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json(users);
    }
  );
});


// ✅ Start server
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`User Service running on port ${PORT}`);
});