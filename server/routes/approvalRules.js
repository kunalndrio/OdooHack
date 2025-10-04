const express = require("express")
const router = express.Router()
const {
  createApprovalRule,
  getApprovalRules,
  getActiveApprovalRule,
  getApprovalRuleById,
  updateApprovalRule,
  deleteApprovalRule,
  toggleApprovalRule,
} = require("../controllers/approvalRuleController")
const { protect, authorize } = require("../middleware/auth")

// All routes require authentication
router.use(protect)

// Get active rule - available to all authenticated users
router.get("/active", getActiveApprovalRule)

// Admin only routes
router.use(authorize("Admin"))

router.route("/").post(createApprovalRule).get(getApprovalRules)

router.route("/:ruleId").get(getApprovalRuleById).put(updateApprovalRule).delete(deleteApprovalRule)

router.patch("/:ruleId/toggle", toggleApprovalRule)

module.exports = router
