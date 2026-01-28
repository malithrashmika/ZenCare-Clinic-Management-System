// controllers/authController.js
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import bcrypt from "bcryptjs";



const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "15m" }
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.REFRESH_SECRET,
    { expiresIn: "7d" }
  );
};

// REGISTER (Admin only)
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    console.log(`Registration attempt for: ${email}`);

    const exists = await User.findOne({ email });
    if (exists) {
      console.log(`User already exists: ${email}`);
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await User.create({ name, email, password, role });

    res.status(201).json({ message: "User created successfully", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(`Attempting login for: ${email}`);

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      console.log(`User not found: ${email}`);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      console.log(`Password mismatch for: ${email}`);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    console.log(`Login successful for: ${email}`);

    // Send refresh token via http-only cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // set true in production
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken, user });
  } catch (err) {
    console.error(`Login error for ${req.body.email}:`, err);
    res.status(500).json({ message: err.message });
  }
};


// REFRESH TOKEN
export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;

    if (!token) return res.status(401).json({ message: "No refresh token" });

    const decoded = jwt.verify(token, process.env.REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== token)
      return res.status(401).json({ message: "Invalid refresh token" });

    const newAccessToken = generateAccessToken(user);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(401).json({ message: "Token expired or invalid" });
  }
};

// LOGOUT
export const logoutUser = async (req, res) => {
  try {
    res.clearCookie("refreshToken");
    res.json({ message: "Logged out" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
