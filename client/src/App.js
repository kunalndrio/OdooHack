"use client"

import { useEffect } from "react"
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom"
import { useSelector, useDispatch } from "react-redux"
import { getMe } from "./store/slices/authSlice"

// Pages
import SignupPage from "./pages/SignupPage"
import LoginPage from "./pages/LoginPage"
import EmployeeDashboard from "./pages/EmployeeDashboard"
import ManagerDashboard from "./pages/ManagerDashboard"
import AdminDashboard from "./pages/AdminDashboard"

// Components
import PrivateRoute from "./components/PrivateRoute"

function App() {
  const dispatch = useDispatch()
  const { user, token } = useSelector((state) => state.auth)

  useEffect(() => {
    if (token && !user?.company) {
      dispatch(getMe())
    }
  }, [dispatch, token, user])

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/signup" element={!token ? <SignupPage /> : <Navigate to="/dashboard" />} />
          <Route path="/login" element={!token ? <LoginPage /> : <Navigate to="/dashboard" />} />

          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                {user?.role === "Employee" && <EmployeeDashboard />}
                {user?.role === "Manager" && <ManagerDashboard />}
                {user?.role === "Admin" && <AdminDashboard />}
              </PrivateRoute>
            }
          />

          <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
