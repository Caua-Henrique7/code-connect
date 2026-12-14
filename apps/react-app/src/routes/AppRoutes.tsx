import { Navigate, Route, Routes } from 'react-router'
import { AboutPage } from '../pages/AboutPage'
import { AppLayout } from '../pages/AppLayout'
import { FeedPage } from '../pages/FeedPage'
import { LoginPage } from '../pages/LoginPage'
import { PostPage } from '../pages/PostPage'
import { ProfilePage } from '../pages/ProfilePage'
import { PublishPage } from '../pages/PublishPage'
import { SignupPage } from '../pages/SignupPage'

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/feed" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/posts/:id" element={<PostPage />} />
        <Route path="/publicar" element={<PublishPage />} />
        <Route path="/sobre" element={<AboutPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/cadastro" element={<SignupPage />} />
      <Route path="/perfil" element={<ProfilePage />} />
      <Route path="*" element={<Navigate to="/feed" replace />} />
    </Routes>
  )
}
