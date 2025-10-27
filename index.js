const express = require("express");
const { UserModel, TodoModel } = require("./db");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const JWT_SECRET = "shashankfyghjskw13";

mongoose.connect("mongodb+srv://23071a6749_db_user:Wan9SXVXYJwQldTj@cluster0.ltbaavk.mongodb.net/todo-shashank-2");

const app = express();
app.use(express.json());

// --------------------------- SIGNUP ---------------------------
app.post("/signup", async function (req, res) {
  const { email, password, name } = req.body;

  try {
    // check if user already exists
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    await UserModel.create({
      email,
      name,
      password,
    });

    res.json({
      message: "User signed up successfully",
    });
  } catch (err) {
    res.status(500).json({ message: "Error signing up", error: err.message });
  }
});

// --------------------------- SIGNIN ---------------------------
app.post("/signin", async function (req, res) {
  const { email, password } = req.body;

  const user = await UserModel.findOne({ email, password });
  if (user) {
    const token = jwt.sign(
      {
        userId: user._id,
      },
      JWT_SECRET
    );
    res.json({
      message: "User signed in successfully",
      token: token,
    });
  } else {
    res.status(401).json({
      message: "Invalid credentials",
    });
  }
});

// --------------------------- AUTH MIDDLEWARE ---------------------------
function auth(req, res, next) {
  const token = req.headers.token;

  try {
    const decodedData = jwt.verify(token, JWT_SECRET);
    if (decodedData) {
      req.userId = decodedData.userId;
      next();
    } else {
      res.status(401).json({ message: "Unauthenticated" });
    }
  } catch (e) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}

// --------------------------- CREATE TODO ---------------------------
app.post("/todo", auth, async function (req, res) {
  const userId = req.userId;
  const { title, done } = req.body;

  try {
    const newTodo = await TodoModel.create({
      title,
      done: done || false,
      userId,
    });

    res.json({
      message: "Todo created successfully",
      todo: newTodo,
    });
  } catch (err) {
    res.status(500).json({ message: "Error creating todo", error: err.message });
  }
});

// --------------------------- GET ALL TODOS ---------------------------
app.get("/todos", auth, async function (req, res) {
  const userId = req.userId;

  try {
    const todos = await TodoModel.find({ userId });
    res.json({
      todos,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching todos", error: err.message });
  }
});

// --------------------------- START SERVER ---------------------------
app.listen(3000, () => {
  console.log("Server running on port 3000");
});
