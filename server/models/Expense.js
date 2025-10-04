const mongoose = require("mongoose")

const approverSchema = new mongoose.Schema({
  approverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "Approved", "Rejected"],
    default: "Pending",
  },
  comment: {
    type: String,
  },
  actionDate: {
    type: Date,
  },
})

const expenseSchema = new mongoose.Schema(
  {
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0, "Amount must be positive"],
    },
    currency: {
      type: String,
      required: [true, "Currency is required"],
      uppercase: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Travel", "Food", "Accommodation", "Transportation", "Office Supplies", "Entertainment", "Other"],
    },
    description: {
      type: String,
      trim: true,
    },
    expenseDate: {
      type: Date,
      required: [true, "Expense date is required"],
    },
    status: {
      type: String,
      required: true,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },
    approvers: [approverSchema],
    receiptImageUrl: {
      type: String,
    },
    currentApproverIndex: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Expense", expenseSchema)
