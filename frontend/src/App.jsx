import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { CourseDetailPage } from './pages/CourseDetailPage'
import { CreateLivePage } from './pages/CreateLivePage'
import { DashboardPage } from './pages/DashboardPage'
import { HomePage } from './pages/HomePage'
import { LiveRoomPage } from './pages/LiveRoomPage'
import { LoginPage } from './pages/LoginPage'
import { MyEnrollmentsPage } from './pages/MyEnrollmentsPage'
import { ProfilePage } from './pages/ProfilePage'
import { TeacherCoursesPage } from './pages/TeacherCoursesPage'
import { TeacherLiveDetailPage } from './pages/TeacherLiveDetailPage'
import { TeacherLivesPage } from './pages/TeacherLivesPage'
import { VisitorLandingPage } from './pages/VisitorLandingPage'

export default function App() {
  return (
    <Routes>
      {/* Page vitrine visiteur (sans sidebar) */}
      <Route path="/" element={<VisitorLandingPage />} />

      {/* Catalogue hybride (visiteur sans sidebar / connecté dans son espace avec sidebar) */}
      <Route path="/catalogue" element={<HomePage />} />
      <Route path="/home" element={<Navigate to="/tableau-de-bord" replace />} />

      {/* Authentification & salle en direct (plein écran) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<LoginPage defaultMode="register" />} />
      <Route path="/live/:publicToken" element={<LiveRoomPage />} />

      {/* Espaces connectés communs (avec sidebar adaptée au rôle) */}
      <Route
        path="/tableau-de-bord"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/mes-formations"
        element={
          <ProtectedRoute>
            <MyEnrollmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profil"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/courses/:id"
        element={
          <ProtectedRoute>
            <CourseDetailPage />
          </ProtectedRoute>
        }
      />

      {/* Espace Formateur : formations et gestion des directs */}
      <Route
        path="/formateur/cours"
        element={
          <ProtectedRoute allowedRoles={['teacher', 'admin']}>
            <TeacherCoursesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/formateur/directs"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherLivesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/formateur/directs/creer"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <CreateLivePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/formateur/directs/:liveId"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <TeacherLiveDetailPage />
          </ProtectedRoute>
        }
      />

      {/* Espace Administrateur */}
      <Route
        path="/admin/utilisateurs"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUsersPage />
          </ProtectedRoute>
        }
      />

      {/* Toute URL inconnue renvoie vers la page vitrine */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
