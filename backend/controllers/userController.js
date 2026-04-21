const User = require('../models/User');

// @desc  Get all users (for dropdowns)
// @route GET /api/users
// @access Private
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('name email role').sort({ name: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getUsers };
