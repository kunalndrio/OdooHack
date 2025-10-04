const Expense = require("../models/Expense")
const User = require("../models/User")
const ApprovalRule = require("../models/ApprovalRule")
const { convertCurrency } = require("../utils/currencyConverter")

/**
 * @desc    Submit a new expense
 * @route   POST /api/expenses
 * @access  Private (Employee, Manager, Admin)
 */
exports.createExpense = async (req, res) => {
  try {
    const { amount, currency, category, description, expenseDate, receiptImageUrl } = req.body

    // Get the default approval rule for the company
    const approvalRule = await ApprovalRule.findOne({
      company: req.user.company,
      type: "Sequential",
      isActive: true,
    }).populate("sequence", "name email role")

    if (!approvalRule || approvalRule.sequence.length === 0) {
      return res.status(400).json({
        message: "No approval workflow configured. Please contact admin.",
      })
    }

    // Create approvers array from the approval rule sequence
    const approvers = approvalRule.sequence.map((approver) => ({
      approverId: approver._id,
      status: "Pending",
    }))

    // Create expense
    const expense = await Expense.create({
      submittedBy: req.user._id,
      amount,
      currency,
      category,
      description,
      expenseDate,
      receiptImageUrl,
      status: "Pending",
      approvers,
      currentApproverIndex: 0,
    })

    const populatedExpense = await Expense.findById(expense._id)
      .populate("submittedBy", "name email role")
      .populate("approvers.approverId", "name email role")

    res.status(201).json(populatedExpense)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get employee's own expenses
 * @route   GET /api/expenses/my-expenses
 * @access  Private (Employee, Manager, Admin)
 */
exports.getMyExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ submittedBy: req.user._id })
      .populate("submittedBy", "name email")
      .populate("approvers.approverId", "name email role")
      .sort({ createdAt: -1 })

    res.json(expenses)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get team expenses (for managers)
 * @route   GET /api/expenses/team-expenses
 * @access  Private (Manager, Admin)
 */
exports.getTeamExpenses = async (req, res) => {
  try {
    // Find all employees who report to this manager
    const teamMembers = await User.find({ manager: req.user._id })

    const teamMemberIds = teamMembers.map((member) => member._id)

    // Get expenses submitted by team members
    const expenses = await Expense.find({
      submittedBy: { $in: teamMemberIds },
    })
      .populate("submittedBy", "name email")
      .populate("approvers.approverId", "name email role")
      .sort({ createdAt: -1 })

    // Get company default currency for conversion
    const user = await User.findById(req.user._id).populate("company")
    const defaultCurrency = user.company.defaultCurrency

    // Convert amounts to default currency if needed
    const expensesWithConversion = await Promise.all(
      expenses.map(async (expense) => {
        const expenseObj = expense.toObject()
        if (expense.currency !== defaultCurrency) {
          try {
            expenseObj.convertedAmount = await convertCurrency(expense.amount, expense.currency, defaultCurrency)
            expenseObj.convertedCurrency = defaultCurrency
          } catch (error) {
            console.error("Currency conversion failed:", error.message)
            expenseObj.convertedAmount = expense.amount
            expenseObj.convertedCurrency = expense.currency
          }
        } else {
          expenseObj.convertedAmount = expense.amount
          expenseObj.convertedCurrency = expense.currency
        }
        return expenseObj
      }),
    )

    res.json(expensesWithConversion)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get expenses pending approval
 * @route   GET /api/expenses/pending-approval
 * @access  Private (Manager, Admin)
 */
exports.getPendingApprovals = async (req, res) => {
  try {
    // Find expenses where current user is in the approvers list with Pending status
    const expenses = await Expense.find({
      "approvers.approverId": req.user._id,
      "approvers.status": "Pending",
      status: "Pending",
    })
      .populate("submittedBy", "name email")
      .populate("approvers.approverId", "name email role")
      .sort({ createdAt: -1 })

    // Filter to only show expenses where it's the user's turn to approve
    const expensesForApproval = expenses.filter((expense) => {
      const currentApprover = expense.approvers[expense.currentApproverIndex]
      return currentApprover && currentApprover.approverId._id.toString() === req.user._id.toString()
    })

    // Get company default currency for conversion
    const user = await User.findById(req.user._id).populate("company")
    const defaultCurrency = user.company.defaultCurrency

    // Convert amounts to default currency if needed
    const expensesWithConversion = await Promise.all(
      expensesForApproval.map(async (expense) => {
        const expenseObj = expense.toObject()
        if (expense.currency !== defaultCurrency) {
          try {
            expenseObj.convertedAmount = await convertCurrency(expense.amount, expense.currency, defaultCurrency)
            expenseObj.convertedCurrency = defaultCurrency
          } catch (error) {
            console.error("Currency conversion failed:", error.message)
            expenseObj.convertedAmount = expense.amount
            expenseObj.convertedCurrency = expense.currency
          }
        } else {
          expenseObj.convertedAmount = expense.amount
          expenseObj.convertedCurrency = expense.currency
        }
        return expenseObj
      }),
    )

    res.json(expensesWithConversion)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get all expenses (Admin only)
 * @route   GET /api/expenses/all
 * @access  Private (Admin)
 */
exports.getAllExpenses = async (req, res) => {
  try {
    // Get all users in the company
    const companyUsers = await User.find({ company: req.user.company })
    const userIds = companyUsers.map((user) => user._id)

    // Get all expenses for company users
    const expenses = await Expense.find({
      submittedBy: { $in: userIds },
    })
      .populate("submittedBy", "name email role")
      .populate("approvers.approverId", "name email role")
      .sort({ createdAt: -1 })

    // Get company default currency for conversion
    const user = await User.findById(req.user._id).populate("company")
    const defaultCurrency = user.company.defaultCurrency

    // Convert amounts to default currency if needed
    const expensesWithConversion = await Promise.all(
      expenses.map(async (expense) => {
        const expenseObj = expense.toObject()
        if (expense.currency !== defaultCurrency) {
          try {
            expenseObj.convertedAmount = await convertCurrency(expense.amount, expense.currency, defaultCurrency)
            expenseObj.convertedCurrency = defaultCurrency
          } catch (error) {
            console.error("Currency conversion failed:", error.message)
            expenseObj.convertedAmount = expense.amount
            expenseObj.convertedCurrency = expense.currency
          }
        } else {
          expenseObj.convertedAmount = expense.amount
          expenseObj.convertedCurrency = expense.currency
        }
        return expenseObj
      }),
    )

    res.json(expensesWithConversion)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Get single expense by ID
 * @route   GET /api/expenses/:expenseId
 * @access  Private
 */
exports.getExpenseById = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.expenseId)
      .populate("submittedBy", "name email role")
      .populate("approvers.approverId", "name email role")

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    // Check if user has access to this expense
    const isSubmitter = expense.submittedBy._id.toString() === req.user._id.toString()
    const isApprover = expense.approvers.some(
      (approver) => approver.approverId._id.toString() === req.user._id.toString(),
    )
    const isAdmin = req.user.role === "Admin"

    if (!isSubmitter && !isApprover && !isAdmin) {
      return res.status(403).json({ message: "Access denied" })
    }

    // Get company default currency for conversion
    const user = await User.findById(req.user._id).populate("company")
    const defaultCurrency = user.company.defaultCurrency

    const expenseObj = expense.toObject()
    if (expense.currency !== defaultCurrency) {
      try {
        expenseObj.convertedAmount = await convertCurrency(expense.amount, expense.currency, defaultCurrency)
        expenseObj.convertedCurrency = defaultCurrency
      } catch (error) {
        console.error("Currency conversion failed:", error.message)
        expenseObj.convertedAmount = expense.amount
        expenseObj.convertedCurrency = expense.currency
      }
    } else {
      expenseObj.convertedAmount = expense.amount
      expenseObj.convertedCurrency = expense.currency
    }

    res.json(expenseObj)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Approve an expense
 * @route   PUT /api/expenses/:expenseId/approve
 * @access  Private (Manager, Admin)
 */
exports.approveExpense = async (req, res) => {
  try {
    const { comment } = req.body

    const expense = await Expense.findById(req.params.expenseId)

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    if (expense.status !== "Pending") {
      return res.status(400).json({ message: "Expense is not pending approval" })
    }

    // Check if user is the current approver
    const currentApprover = expense.approvers[expense.currentApproverIndex]
    if (!currentApprover || currentApprover.approverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not authorized to approve this expense at this stage" })
    }

    // Update the current approver's status
    expense.approvers[expense.currentApproverIndex].status = "Approved"
    expense.approvers[expense.currentApproverIndex].comment = comment
    expense.approvers[expense.currentApproverIndex].actionDate = new Date()

    // Move to next approver or mark as fully approved
    if (expense.currentApproverIndex < expense.approvers.length - 1) {
      expense.currentApproverIndex += 1
    } else {
      // All approvers have approved
      expense.status = "Approved"
    }

    await expense.save()

    const updatedExpense = await Expense.findById(expense._id)
      .populate("submittedBy", "name email")
      .populate("approvers.approverId", "name email role")

    res.json(updatedExpense)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}

/**
 * @desc    Reject an expense
 * @route   PUT /api/expenses/:expenseId/reject
 * @access  Private (Manager, Admin)
 */
exports.rejectExpense = async (req, res) => {
  try {
    const { comment } = req.body

    if (!comment) {
      return res.status(400).json({ message: "Comment is required when rejecting an expense" })
    }

    const expense = await Expense.findById(req.params.expenseId)

    if (!expense) {
      return res.status(404).json({ message: "Expense not found" })
    }

    if (expense.status !== "Pending") {
      return res.status(400).json({ message: "Expense is not pending approval" })
    }

    // Check if user is the current approver
    const currentApprover = expense.approvers[expense.currentApproverIndex]
    if (!currentApprover || currentApprover.approverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You are not authorized to reject this expense at this stage" })
    }

    // Update the current approver's status
    expense.approvers[expense.currentApproverIndex].status = "Rejected"
    expense.approvers[expense.currentApproverIndex].comment = comment
    expense.approvers[expense.currentApproverIndex].actionDate = new Date()

    // Mark entire expense as rejected
    expense.status = "Rejected"

    await expense.save()

    const updatedExpense = await Expense.findById(expense._id)
      .populate("submittedBy", "name email")
      .populate("approvers.approverId", "name email role")

    res.json(updatedExpense)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: error.message })
  }
}
