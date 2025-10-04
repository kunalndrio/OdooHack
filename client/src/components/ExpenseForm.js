"use client"

import { useState } from "react"
import { useSelector } from "react-redux"
import API from "../api/axios"

const CATEGORIES = ["Travel", "Food", "Accommodation", "Transportation", "Office Supplies", "Entertainment", "Other"]

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AUD", "CAD", "CNY"]

const ExpenseForm = ({ onSubmit }) => {
  const { loading, error } = useSelector((state) => state.expenses)

  const [formData, setFormData] = useState({
    amount: "",
    currency: "USD",
    category: "",
    description: "",
    expenseDate: new Date().toISOString().split("T")[0],
    receiptImageUrl: "",
  })

  const [scanning, setScanning] = useState(false)
  const [scanError, setScanError] = useState(null)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleReceiptUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setScanning(true)
    setScanError(null)

    try {
      const formDataUpload = new FormData()
      formDataUpload.append("receipt", file)

      const { data } = await API.post("/expenses/scan-receipt", formDataUpload, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      // Auto-fill form with extracted data
      if (data.parsedData) {
        const updates = {}

        if (data.parsedData.amount) {
          updates.amount = data.parsedData.amount.toString()
        }

        if (data.parsedData.date) {
          try {
            const parsedDate = new Date(data.parsedData.date)
            if (!isNaN(parsedDate.getTime())) {
              updates.expenseDate = parsedDate.toISOString().split("T")[0]
            }
          } catch (err) {
            console.error("Date parsing error:", err)
          }
        }

        if (data.parsedData.description || data.parsedData.merchant) {
          updates.description = data.parsedData.description || data.parsedData.merchant
        }

        setFormData((prev) => ({ ...prev, ...updates }))

        alert("Receipt scanned successfully! Please review and adjust the extracted data.")
      }
    } catch (error) {
      console.error("Receipt scanning error:", error)
      setScanError(error.response?.data?.message || "Failed to scan receipt. Please enter details manually.")
    } finally {
      setScanning(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Submit New Expense</h2>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">{error}</div>}

      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Scan Receipt (Optional)</h3>
        <p className="text-xs text-blue-700 mb-3">Upload a receipt image to automatically extract expense details</p>

        <input
          type="file"
          accept="image/*,.pdf"
          onChange={handleReceiptUpload}
          disabled={scanning}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 disabled:opacity-50"
        />

        {scanning && (
          <div className="mt-2 text-sm text-blue-600 flex items-center">
            <svg className="animate-spin h-4 w-4 mr-2" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Scanning receipt...
          </div>
        )}

        {scanError && <div className="mt-2 text-sm text-red-600">{scanError}</div>}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={handleChange}
              required
              min="0"
              step="0.01"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="100.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
            <select
              name="currency"
              value={formData.currency}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a category</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            name="expenseDate"
            value={formData.expenseDate}
            onChange={handleChange}
            required
            max={new Date().toISOString().split("T")[0]}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Brief description of the expense..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Receipt URL (Optional)</label>
          <input
            type="url"
            name="receiptImageUrl"
            value={formData.receiptImageUrl}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/receipt.jpg"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {loading ? "Submitting..." : "Submit Expense"}
        </button>
      </form>
    </div>
  )
}

export default ExpenseForm
