// product-service/index.js
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(cors());

// ⭐ REQUIRED so proxy body is parsed correctly
app.use(express.text({ type: "application/json" }));

app.use((req, res, next) => {
  if (req.headers["content-type"] === "application/json") {
    try {
      req.body = JSON.parse(req.body);
    } catch {
      req.body = {};
    }
  }
  next();
});


// ✅ MySQL connection (PRODUCT DB)
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "productdb",
});

db.connect((err) => {
  if (err) {
    console.error("Product DB connection error:", err);
  } else {
    console.log("Connected to productdb");
  }
});

// Test route
app.get("/", (req, res) => {
  res.send("Product Service is running");
});

// 🔐 Auth Middleware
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

// ===========================
// ⭐ PRODUCT CRUD API
// ===========================

// CREATE PRODUCT
app.post("/create", (req, res) => {
  const { name, price, description } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: "Name and price are required" });
  }

  db.query(
    "INSERT INTO products (name, price, description, createdAt, updatedAt) VALUES (?, ?, ?, NOW(), NOW())",
    [name, price, description],
    (err, result) => {
      if (err) {
        console.error("PRODUCT INSERT ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }

      res.json({
        message: "Product created successfully",
        id: result.insertId,
      });
    }
  );
});

// GET ALL PRODUCTS
app.get("/all", (req, res) => {
  db.query("SELECT * FROM products", (err, rows) => {
    if (err) {
      console.error("PRODUCT FETCH ERROR:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(rows);
  });
});

// GET PRODUCT BY ID
app.get("/:id", (req, res) => {
  const productId = req.params.id;

  db.query("SELECT * FROM products WHERE id = ?", [productId], (err, rows) => {
    if (err) {
      console.error("PRODUCT FIND ERROR:", err);
      return res.status(500).json({ error: "Database error" });
    }

    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json(rows[0]);
  });
});

// UPDATE PRODUCT
// UPDATE PRODUCT (🔐 Protected)
app.put("/update/:id", authMiddleware, (req, res) => {
  const productId = req.params.id;
  const { name, price, description } = req.body;

  if (!name && !price && !description) {
    return res
      .status(400)
      .json({ error: "At least one field (name, price, description) is required" });
  }

  db.query(
    "UPDATE products SET name = COALESCE(?, name), price = COALESCE(?, price), description = COALESCE(?, description), updatedAt = NOW() WHERE id = ?",
    [name, price, description, productId],
    (err, result) => {
      if (err) {
        console.error("PRODUCT UPDATE ERROR:", err);
        return res.status(500).json({ error: "Database error" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Product not found" });
      }

      res.json({ message: "Product updated successfully" });
    }
  );
});

// DELETE PRODUCT
app.delete("/delete/:id", (req, res) => {
  const productId = req.params.id;

  db.query("DELETE FROM products WHERE id=?", [productId], (err) => {
    if (err) {
      console.error("PRODUCT DELETE ERROR:", err);
      return res.status(500).json({ error: "Database error" });
    }

    res.json({ message: "Product deleted successfully" });
  });
});

// Start server
const PORT = 3003;
app.listen(PORT, () => {
  console.log(`Product Service running on port ${PORT}`);
});
