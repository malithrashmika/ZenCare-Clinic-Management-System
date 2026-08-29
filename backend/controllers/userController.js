import User from "../models/user.js";
import { sendUserCreated } from "../services/emailService.js";
import bcrypt from "bcryptjs";

// ================== GET ALL USERS ==================
// Admin only
export const getUsers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find().select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments()
    ]);
    res.status(200).json({ data: users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    console.error("❌ getUsers error:", err);
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

// ================== GET USER BY ID ==================
// Admin can fetch any user, user can fetch own profile
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ownership check: normal users can only access their own profile
    if (req.user.role !== "admin" && req.user.id !== user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    res.status(200).json(user);
  } catch (err) {
    console.error("❌ getUserById error:", err);
    res.status(500).json({ message: "Failed to fetch user" });
  }
};

// ================== CREATE NEW USER ==================
// Admin only
export const addUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: "User already exists" });

    const allowedRoles = ["admin","doctor","receptionist","customer"];
    if (role && !allowedRoles.includes(role)) return res.status(400).json({ message: `Invalid role. Allowed: ${allowedRoles.join(", ")}` });
    const user = await User.create({
      name,
      email,
      password,
      role: role || "customer",
    });

    try {
      await sendUserCreated(user); // send welcome email
    } catch (err) {
      console.error("❌ sendUserCreated error:", err);
    }

    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    res.status(201).json({ message: "User created successfully", user: userWithoutPassword });
  } catch (err) {
    console.error("❌ addUser error:", err);
    res.status(500).json({ message: "Failed to create user" });
  }
};

// ================== UPDATE USER ==================
// Admin can update any user, user can update own profile
export const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ownership check
    if (req.user.role !== "admin" && req.user.id !== user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    // Only allow updating specific fields
    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.email) updates.email = req.body.email;
    if (req.body.password) updates.password = await bcrypt.hash(req.body.password, 10);
    if (req.body.role && req.user.role === "admin") updates.role = req.body.role; // only admin can update roles

    const updatedUser = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).select("-password");

    res.status(200).json({ message: "User updated successfully", user: updatedUser });
  } catch (err) {
    console.error("❌ updateUser error:", err);
    res.status(500).json({ message: "Failed to update user" });
  }
};

// ================== DELETE USER ==================
// Admin only
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Prevent self-delete
    if (req.user.id === user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete yourself" });
    }

    await User.findByIdAndDelete(user._id);
    res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("❌ deleteUser error:", err);
    res.status(500).json({ message: "Failed to delete user" });
  }
};
