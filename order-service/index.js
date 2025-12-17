const express = require("express");
const mysql = require("mysql2");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// ✅ MySQL connection (ORDER DB)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",        // change if needed
  password: "",        // your MySQL password if any
  database: "orderdb" // our order database
});

db.connect((err) => {
  if (err) {
    console.error("Order DB connection error:", err);
  } else {
    console.log("Connected to orderdb");
  }
});

// Simple home route
app.get("/", (req, res) => {
  res.send("Order Service is running");
});
app.get("/user", authMiddleware, (req, res) => {
  const userId = req.user.id;

  db.query(
    "SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC",
    [userId],
    (err, results) => {
      if (err) return res.status(500).json({ error: "Database error" });
      res.json(results);
    }
  );
});

// 🔐 AUTH MIDDLEWARE (same secret as User Service)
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

// ✅ CREATE ORDER (Protected)
app.post("/create", authMiddleware, (req, res) => {
  const userId = req.userId;
  const { product, amount } = req.body;

  if (!product || !amount) {
    return res.status(400).json({ error: "Product and amount are required" });
  }

  db.query(
    "INSERT INTO orders (userId, product, amount) VALUES (?, ?, ?)",
    [userId, product, amount],
    (err, result) => {
      if (err) {
        console.error("ORDER INSERT ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json({ message: "Order created successfully" });
    }
  );
});

// ✅ GET ALL ORDERS OF LOGGED-IN USER
app.get("/my-orders", authMiddleware, (req, res) => {
  const userId = req.userId;

  db.query(
    "SELECT * FROM orders WHERE userId = ?",
    [userId],
    (err, rows) => {
      if (err) {
        console.error("ORDER FETCH ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }
      res.json(rows);
    }
  );
});


// ✅ Start server
const PORT = 3002;
app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`);
});
