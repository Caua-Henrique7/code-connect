import { Navigate, Route, Routes } from 'react-router'
import { LoginPage } from '../pages/LoginPage'
import { SignupPage } from '../pages/SignupPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignupPage />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}
