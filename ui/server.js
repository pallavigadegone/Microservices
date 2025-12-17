const express = require("express");
const path = require("path");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Landing page
app.get("/", (req, res) => {
  res.render("index");
});

app.get("/checkout", (req, res) => {
  res.render("checkout");
});

app.get("/success", (req, res) => {
  res.render("success");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/register", (req, res) => {
  res.render("register");  
});

app.get("/profile", (req, res) => {
  res.render("profile");
});


const PORT = 4000;
app.listen(PORT, () => {
  console.log(`UI running at http://localhost:${PORT}`);
});
