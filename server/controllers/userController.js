const User = require("../models/User")
const Company = require("../models/Company")

/**
 * @desc    Create new user (Employee or Manager)
 * @route   POST /api/users
 * @access  Private/Admin
 */
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, managerId } = req.body

    // Check if user already exists
    const userExists = await User.findOne({ email })
    if (userExists) {
      return res.status(400).json({ message: "User already exists" })
    }

    // Validate role
    if (!["Employee", "Manager", "Admin"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" })
    }

    // If manager is specified, verify they exist and are a Manager or Admin
    if (managerId) {
      const manager = await User.findById(managerId)
      if (!manager) {
        return res.status(404).json({ message: "Manager not found" })
      }
      if (!["Manager", "Admin"].includes(manager.role)) {
        return res.status(400).json({ message: "Specified user is not a Manager or Admin" })
      }
    }

    // Create user with the same company as the admin
    const user = await User.create({
      name,
      email,
      password,
      role,
      company: req.user.company,
      manager: managerId || null,
    })

    // Return user without password
    const userResponse = await User.findById(user._id)
      .populate("manager", "name email")
      .populate("company", "name defaultCurrency")

    res.status(201).json(userResponse)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get all users in the company
 * @route   GET /api/users
 * @access  Private/Admin
 */
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ company: req.user.company })
      .populate("manager", "name email role")
      .populate("company", "name defaultCurrency")
      .select("-password")
      .sort({ createdAt: -1 })

    res.json(users)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get single user by ID
 * @route   GET /api/users/:userId
 * @access  Private/Admin
 */
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)
      .populate("manager", "name email role")
      .populate("company", "name defaultCurrency")
      .select("-password")

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Ensure user belongs to same company
    if (user.company._id.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(user)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Update user (role or manager)
 * @route   PUT /api/users/:userId
 * @access  Private/Admin
 */
exports.updateUser = async (req, res) => {
  try {
    const { role, managerId } = req.body

    const user = await User.findById(req.params.userId)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Ensure user belongs to same company
    if (user.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Update role if provided
    if (role) {
      if (!["Employee", "Manager", "Admin"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" })
      }
      user.role = role
    }

    // Update manager if provided
    if (managerId !== undefined) {
      if (managerId) {
        const manager = await User.findById(managerId)
        if (!manager) {
          return res.status(404).json({ message: "Manager not found" })
        }
        if (!["Manager", "Admin"].includes(manager.role)) {
          return res.status(400).json({ message: "Specified user is not a Manager or Admin" })
        }
        user.manager = managerId
      } else {
        user.manager = null
      }
    }

    await user.save()

    const updatedUser = await User.findById(user._id)
      .populate("manager", "name email")
      .populate("company", "name defaultCurrency")
      .select("-password")

    res.json(updatedUser)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Delete user
 * @route   DELETE /api/users/:userId
 * @access  Private/Admin
 */
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId)

    if (!user) {
      return res.status(404).json({ message: "User not found" })
    }

    // Ensure user belongs to same company
    if (user.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Prevent deleting yourself
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete yourself" })
    }

    await user.deleteOne()

    res.json({ message: "User deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get all managers in the company
 * @route   GET /api/users/managers/list
 * @access  Private/Admin
 */
exports.getManagers = async (req, res) => {
  try {
    const managers = await User.find({
      company: req.user.company,
      role: { $in: ["Manager", "Admin"] },
    })
      .select("name email role")
      .sort({ name: 1 })

    res.json(managers)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}
