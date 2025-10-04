const mongoose = require("mongoose")

const approvalRuleSchema = new mongoose.Schema(
  {
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    name: {
      type: String,
      required: [true, "Rule name is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["Sequential", "Conditional"],
      required: true,
    },
    // For sequential approval: ordered list of approvers
    sequence: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    // For conditional approval: rules based on amount, category, etc.
    conditions: {
      type: {
        type: String,
        enum: ["Percentage", "SpecificApprover", "AmountThreshold"],
      },
      value: mongoose.Schema.Types.Mixed,
      approverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("ApprovalRule", approvalRuleSchema)
