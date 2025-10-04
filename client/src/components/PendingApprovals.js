"use client"

import { useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { approveExpense, rejectExpense } from "../store/slices/expenseSlice"
import { format } from "date-fns"
import ApprovalModal from "./ApprovalModal"

const PendingApprovals = () => {
  const dispatch = useDispatch()
  const { pendingApprovals, loading } = useSelector((state) => state.expenses)
  const { user } = useSelector((state) => state.auth)
  const [selectedExpense, setSelectedExpense] = useState(null)
  const [modalAction, setModalAction] = useState(null)

  const handleOpenModal = (expense, action) => {
    setSelectedExpense(expense)
    setModalAction(action)
  }

  const handleCloseModal = () => {
    setSelectedExpense(null)
    setModalAction(null)
  }

  const handleSubmit = (comment) => {
    if (modalAction === "approve") {
      dispatch(approveExpense({ expenseId: selectedExpense._id, comment }))
    } else {
      dispatch(rejectExpense({ expenseId: selectedExpense._id, comment }))
    }
    handleCloseModal()
  }

  if (loading) {
    return <div className="text-center py-8">Loading pending approvals...</div>
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Pending Approvals</h2>
        </div>

        {pendingApprovals.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">No expenses pending your approval</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Converted
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pendingApprovals.map((expense) => (
                  <tr key={expense._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {expense.submittedBy.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(expense.expenseDate), "MMM dd, yyyy")}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{expense.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {expense.currency} {expense.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {expense.convertedCurrency && expense.convertedCurrency !== expense.currency
                        ? `${expense.convertedCurrency} ${expense.convertedAmount.toFixed(2)}`
                        : "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">{expense.description || "-"}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => handleOpenModal(expense, "approve")}
                        className="text-green-600 hover:text-green-900"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleOpenModal(expense, "reject")}
                        className="text-red-600 hover:text-red-900"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedExpense && (
        <ApprovalModal
          expense={selectedExpense}
          action={modalAction}
          onClose={handleCloseModal}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default PendingApprovals
