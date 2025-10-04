"use client"

import { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import API from "../api/axios"

const ApprovalRules = () => {
  const { managers } = useSelector((state) => state.users)
  const [rules, setRules] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "Sequential",
    sequence: [],
  })

  useEffect(() => {
    fetchRules()
  }, [])

  const fetchRules = async () => {
    try {
      const { data } = await API.get("/approval-rules")
      setRules(data)
    } catch (error) {
      console.error("Failed to fetch rules:", error)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSequenceChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (option) => option.value)
    setFormData({ ...formData, sequence: selectedOptions })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await API.post("/approval-rules", formData)
      setFormData({ name: "", type: "Sequential", sequence: [] })
      setShowForm(false)
      fetchRules()
    } catch (error) {
      console.error("Failed to create rule:", error)
      alert(error.response?.data?.message || "Failed to create approval rule")
    }
  }

  const handleToggle = async (ruleId) => {
    try {
      await API.patch(`/approval-rules/${ruleId}/toggle`)
      fetchRules()
    } catch (error) {
      console.error("Failed to toggle rule:", error)
      alert(error.response?.data?.message || "Failed to toggle rule")
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700"
        >
          {showForm ? "Cancel" : "Create Approval Rule"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Approval Rule</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Standard Approval Flow"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
              >
                <option value="Sequential">Sequential</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Approval Sequence (Select in order)
              </label>
              <select
                multiple
                value={formData.sequence}
                onChange={handleSequenceChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 h-40"
              >
                {managers.map((manager) => (
                  <option key={manager._id} value={manager._id}>
                    {manager.name} ({manager.role})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple approvers in order</p>
            </div>

            <button type="submit" className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700">
              Create Rule
            </button>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Approval Rules</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {rules.length === 0 ? (
            <div className="px-6 py-8 text-center text-gray-500">No approval rules configured</div>
          ) : (
            rules.map((rule) => (
              <div key={rule._id} className="px-6 py-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-gray-900">{rule.name}</h3>
                      {rule.isActive && (
                        <span className="px-2 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">Type: {rule.type}</p>
                    {rule.sequence && rule.sequence.length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-medium text-gray-700">Approval Sequence:</p>
                        <ol className="list-decimal list-inside text-sm text-gray-600 mt-1">
                          {rule.sequence.map((approver, index) => (
                            <li key={index}>
                              {approver.name} ({approver.role})
                            </li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleToggle(rule._id)}
                    className="ml-4 px-4 py-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    {rule.isActive ? "Deactivate" : "Activate"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default ApprovalRules
