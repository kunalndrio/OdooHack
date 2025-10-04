"use client"

import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { logout } from "../store/slices/authSlice"
import { createExpense, getMyExpenses, clearSuccess } from "../store/slices/expenseSlice"
import ExpenseForm from "../components/ExpenseForm"
import MyExpenses from "../components/MyExpenses"

const EmployeeDashboard = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { success } = useSelector((state) => state.expenses)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    dispatch(getMyExpenses())
  }, [dispatch])

  useEffect(() => {
    if (success) {
      setShowForm(false)
      dispatch(clearSuccess())
    }
  }, [success, dispatch])

  const handleLogout = () => {
    dispatch(logout())
  }

  const handleSubmitExpense = (expenseData) => {
    dispatch(createExpense(expenseData))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Employee Dashboard</h1>
            <p className="text-sm text-gray-600">
              Welcome, {user?.name} | {user?.company?.name}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Submit Expense Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            {showForm ? "Cancel" : "Submit New Expense"}
          </button>
        </div>

        {/* Expense Form */}
        {showForm && (
          <div className="mb-8">
            <ExpenseForm onSubmit={handleSubmitExpense} />
          </div>
        )}

        {/* My Expenses */}
        <MyExpenses />
      </main>
    </div>
  )
}

export default EmployeeDashboard
