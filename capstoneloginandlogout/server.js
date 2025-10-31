const express = require("express");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const Database = require("better-sqlite3");
const bcrypt = require("bcrypt");
const path = require("path");

const app = express();
const db = new Database("database.db");

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Create tables if not exist
db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_email TEXT,
    rating INTEGER,
    comment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`).run();

// Signup
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.json({ success:false, message:"Missing fields" });

  try {
    const hashed = await bcrypt.hash(password, 10);
    const stmt = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
    stmt.run(name, email, hashed);
    res.json({ success: true, message: "Signup successful" });
  } catch (err) {
    if (err && err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      res.json({ success:false, message: "Email already registered" });
    } else {
      console.error(err);
      res.json({ success:false, message: "Error creating user" });
    }
  }
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user) return res.json({ success:false, message:"Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.json({ success:false, message:"Invalid credentials" });

  // set cookie (simple session)
  res.cookie("userEmail", user.email, { httpOnly: true });
  res.json({ success:true, name: user.name, email: user.email });
});

// Endpoint to get current user (used by frontend)
app.get("/me", (req, res) => {
  const userEmail = req.cookies.userEmail;
  if (!userEmail) return res.json({ loggedIn:false });
  const user = db.prepare("SELECT id, name, email FROM users WHERE email = ?").get(userEmail);
  if (!user) return res.json({ loggedIn:false });
  res.json({ loggedIn:true, user });
});

// Feedback (stores rating + optional comment)
app.post("/feedback", (req, res) => {
  const userEmail = req.cookies.userEmail;
  const { rating, comment } = req.body;
  if (!userEmail) return res.json({ success:false, message:"Not logged in" });

  try {
    db.prepare("INSERT INTO feedback (user_email, rating, comment) VALUES (?, ?, ?)").run(userEmail, rating, comment || "");
    res.json({ success:true, message:"Feedback saved. Thank you!" });
  } catch (err) {
    console.error(err);
    res.json({ success:false, message:"Unable to save feedback" });
  }
});

// Logout
app.get("/logout", (req, res) => {
  res.clearCookie("userEmail");
  res.json({ success:true });
});

// Fallback to static assets (dashboard is in public/)
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running -> http://localhost:${PORT}`));
