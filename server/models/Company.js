const mongoose = require("mongoose")

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    defaultCurrency: {
      type: String,
      required: [true, "Default currency is required"],
      uppercase: true,
      default: "USD",
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Company", companySchema)
