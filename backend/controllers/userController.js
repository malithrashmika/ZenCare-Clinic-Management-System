import User from "../models/user.js";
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
    res.status(201).json(saved);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate entry detected" });
    } 
    res.status(400).json({ message: err.message });
  }
};
