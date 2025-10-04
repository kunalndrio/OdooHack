const express = require("express")
const router = express.Router()
const {
  createExpense,
  getMyExpenses,
  getTeamExpenses,
  getPendingApprovals,
  getAllExpenses,
  getExpenseById,
  approveExpense,
  rejectExpense,
} = require("../controllers/expenseController")
const { scanReceipt } = require("../controllers/ocrController")
const { protect, authorize } = require("../middleware/auth")
const upload = require("../middleware/upload")

// All routes require authentication
router.use(protect)

router.post("/scan-receipt", upload.single("receipt"), scanReceipt)

// Employee, Manager, Admin can submit expenses and view their own
router.post("/", createExpense)
router.get("/my-expenses", getMyExpenses)

// Manager and Admin routes
router.get("/team-expenses", authorize("Manager", "Admin"), getTeamExpenses)
router.get("/pending-approval", authorize("Manager", "Admin"), getPendingApprovals)

// Admin only
router.get("/all", authorize("Admin"), getAllExpenses)

// Expense details and actions
router.get("/:expenseId", getExpenseById)
router.put("/:expenseId/approve", authorize("Manager", "Admin"), approveExpense)
router.put("/:expenseId/reject", authorize("Manager", "Admin"), rejectExpense)

module.exports = router
