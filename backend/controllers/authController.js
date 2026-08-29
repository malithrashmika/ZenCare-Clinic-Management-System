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

const ALLOWED_ROLES = ["admin", "doctor", "receptionist", "customer"];
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "name, email, password required" });
    if (role && !ALLOWED_ROLES.includes(role)) return res.status(400).json({ message: `Invalid role. Allowed: ${ALLOWED_ROLES.join(", ")}` });
    const isFirstUser = (await User.countDocuments()) === 0;
    if (!isFirstUser && (!req.user || req.user.role !== "admin")) {
      return res.status(403).json({ message: "Only admin can create users" });
    }
    const finalRole = role || "customer";
    if (finalRole === "admin" && !isFirstUser && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admin can create admin users" });
    }
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });
    const user = await User.create({ name, email, password, role: finalRole });
    res.status(201).json({ message: "User created successfully", user });
  } catch (err) {
    const msg = process.env.NODE_ENV === "production" ? "Internal server error" : err.message;
    res.status(500).json({ message: msg });
  }
};

// LOGIN
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(400).json({ message: "Invalid email or password" });
    const match = await user.comparePassword(password);
    if (!match) return res.status(400).json({ message: "Invalid email or password" });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    const isProd = process.env.NODE_ENV === "production";
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "strict" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken, user });
  } catch (err) {
    const msg = process.env.NODE_ENV === "production" ? "Internal server error" : err.message;
    res.status(500).json({ message: msg });
  }
};


// REFRESH TOKEN - rotates refresh token
export const refreshToken = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });
    let decoded;
    try { decoded = jwt.verify(token, process.env.REFRESH_SECRET); } catch { return res.status(401).json({ message: "Token expired or invalid" }); }
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== token) return res.status(401).json({ message: "Invalid refresh token" });
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);
    user.refreshToken = newRefreshToken;
    await user.save();
    const isProd = process.env.NODE_ENV === "production";
    res.cookie("refreshToken", newRefreshToken, { httpOnly: true, secure: isProd, sameSite: isProd ? "strict" : "lax", maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.json({ accessToken: newAccessToken });
  } catch (err) {
    res.status(401).json({ message: "Token expired or invalid" });
  }
};

// LOGOUT - revokes DB token
export const logoutUser = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.REFRESH_SECRET);
        await User.findByIdAndUpdate(decoded.id, { $unset: { refreshToken: 1 } });
      } catch {}
    }
    const isProd = process.env.NODE_ENV === "production";
    res.clearCookie("refreshToken", { httpOnly: true, secure: isProd, sameSite: isProd ? "strict" : "lax" });
    res.json({ message: "Logged out" });
  } catch (err) {
    res.status(500).json({ message: "Internal server error" });
  }
};
