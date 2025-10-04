const ApprovalRule = require("../models/ApprovalRule")
const User = require("../models/User")

/**
 * @desc    Create a new approval rule
 * @route   POST /api/approval-rules
 * @access  Private/Admin
 */
exports.createApprovalRule = async (req, res) => {
  try {
    const { name, type, sequence, conditions } = req.body

    // Validate type
    if (!["Sequential", "Conditional"].includes(type)) {
      return res.status(400).json({ message: "Invalid approval rule type" })
    }

    // Validate sequence for Sequential type
    if (type === "Sequential") {
      if (!sequence || sequence.length === 0) {
        return res.status(400).json({ message: "Sequence is required for Sequential approval" })
      }

      // Verify all approvers exist and are Managers or Admins
      for (const approverId of sequence) {
        const approver = await User.findById(approverId)
        if (!approver) {
          return res.status(404).json({ message: `Approver ${approverId} not found` })
        }
        if (!["Manager", "Admin"].includes(approver.role)) {
          return res.status(400).json({
            message: `User ${approver.name} is not a Manager or Admin`,
          })
        }
        if (approver.company.toString() !== req.user.company.toString()) {
          return res.status(400).json({
            message: `User ${approver.name} is not in your company`,
          })
        }
      }
    }

    // Validate conditions for Conditional type
    if (type === "Conditional") {
      if (!conditions || !conditions.type) {
        return res.status(400).json({ message: "Conditions are required for Conditional approval" })
      }

      if (conditions.type === "SpecificApprover" && !conditions.approverId) {
        return res.status(400).json({ message: "Approver ID is required for SpecificApprover condition" })
      }
    }

    // Deactivate other rules of the same type if this is being set as active
    if (req.body.isActive !== false) {
      await ApprovalRule.updateMany({ company: req.user.company, type }, { isActive: false })
    }

    // Create approval rule
    const approvalRule = await ApprovalRule.create({
      company: req.user.company,
      name,
      type,
      sequence: type === "Sequential" ? sequence : [],
      conditions: type === "Conditional" ? conditions : undefined,
      isActive: req.body.isActive !== false,
    })

    const populatedRule = await ApprovalRule.findById(approvalRule._id)
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")

    res.status(201).json(populatedRule)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get all approval rules for the company
 * @route   GET /api/approval-rules
 * @access  Private/Admin
 */
exports.getApprovalRules = async (req, res) => {
  try {
    const rules = await ApprovalRule.find({ company: req.user.company })
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")
      .sort({ createdAt: -1 })

    res.json(rules)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get active approval rule
 * @route   GET /api/approval-rules/active
 * @access  Private
 */
exports.getActiveApprovalRule = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    const rule = await ApprovalRule.findOne({
      company: user.company,
      isActive: true,
    })
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")

    if (!rule) {
      return res.status(404).json({ message: "No active approval rule found" })
    }

    res.json(rule)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get single approval rule by ID
 * @route   GET /api/approval-rules/:ruleId
 * @access  Private/Admin
 */
exports.getApprovalRuleById = async (req, res) => {
  try {
    const rule = await ApprovalRule.findById(req.params.ruleId)
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")

    if (!rule) {
      return res.status(404).json({ message: "Approval rule not found" })
    }

    // Ensure rule belongs to same company
    if (rule.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    res.json(rule)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Update approval rule
 * @route   PUT /api/approval-rules/:ruleId
 * @access  Private/Admin
 */
exports.updateApprovalRule = async (req, res) => {
  try {
    const { name, type, sequence, conditions, isActive } = req.body

    const rule = await ApprovalRule.findById(req.params.ruleId)

    if (!rule) {
      return res.status(404).json({ message: "Approval rule not found" })
    }

    // Ensure rule belongs to same company
    if (rule.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Update fields
    if (name) rule.name = name
    if (type) {
      if (!["Sequential", "Conditional"].includes(type)) {
        return res.status(400).json({ message: "Invalid approval rule type" })
      }
      rule.type = type
    }

    if (sequence !== undefined) {
      if (rule.type === "Sequential" && sequence.length === 0) {
        return res.status(400).json({ message: "Sequence cannot be empty for Sequential approval" })
      }
      rule.sequence = sequence
    }

    if (conditions !== undefined) {
      rule.conditions = conditions
    }

    // If activating this rule, deactivate others
    if (isActive === true && !rule.isActive) {
      await ApprovalRule.updateMany({ company: req.user.company, _id: { $ne: rule._id } }, { isActive: false })
    }

    if (isActive !== undefined) {
      rule.isActive = isActive
    }

    await rule.save()

    const updatedRule = await ApprovalRule.findById(rule._id)
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")

    res.json(updatedRule)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Delete approval rule
 * @route   DELETE /api/approval-rules/:ruleId
 * @access  Private/Admin
 */
exports.deleteApprovalRule = async (req, res) => {
  try {
    const rule = await ApprovalRule.findById(req.params.ruleId)

    if (!rule) {
      return res.status(404).json({ message: "Approval rule not found" })
    }

    // Ensure rule belongs to same company
    if (rule.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Prevent deleting active rule
    if (rule.isActive) {
      return res.status(400).json({
        message: "Cannot delete active approval rule. Please activate another rule first.",
      })
    }

    await rule.deleteOne()

    res.json({ message: "Approval rule deleted successfully" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Toggle approval rule active status
 * @route   PATCH /api/approval-rules/:ruleId/toggle
 * @access  Private/Admin
 */
exports.toggleApprovalRule = async (req, res) => {
  try {
    const rule = await ApprovalRule.findById(req.params.ruleId)

    if (!rule) {
      return res.status(404).json({ message: "Approval rule not found" })
    }

    // Ensure rule belongs to same company
    if (rule.company.toString() !== req.user.company.toString()) {
      return res.status(403).json({ message: "Access denied" })
    }

    // If activating, deactivate all other rules
    if (!rule.isActive) {
      await ApprovalRule.updateMany({ company: req.user.company, _id: { $ne: rule._id } }, { isActive: false })
      rule.isActive = true
    } else {
      // Check if there's at least one other active rule before deactivating
      const otherActiveRules = await ApprovalRule.countDocuments({
        company: req.user.company,
        _id: { $ne: rule._id },
        isActive: true,
      })

      if (otherActiveRules === 0) {
        return res.status(400).json({
          message: "Cannot deactivate the only active rule. Activate another rule first.",
        })
      }

      rule.isActive = false
    }

    await rule.save()

    const updatedRule = await ApprovalRule.findById(rule._id)
      .populate("sequence", "name email role")
      .populate("conditions.approverId", "name email role")

    res.json(updatedRule)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}
