import User from "../models/user.js";
import { sendUserCreated } from "../services/emailService.js";
// Get all users
export const getUser = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

// Add new user
export const addUser = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const user = new User(req.body);
    const saved = await user.save();
    await sendUserCreated(saved);
    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate entry detected" });
    } 
    res.status(400).json({ message: err.message });
  }
};
// Delete user
export const deleteUser = async (req, res) => {
  try { 
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  } 
};
// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Update user
export const updateUser = async (req, res) => {   
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ message: "User updated successfully", user });
  } catch (error) {
    res.status(400).json({ message: error.message });
  } 
};