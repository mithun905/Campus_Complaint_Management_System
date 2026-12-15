import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { useAuth } from './context/AuthContext.jsx'
import { homeFor } from './components/ProtectedRoute.jsx'
import Landing from './pages/Landing.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import StudentLayout from './pages/StudentLayout.jsx'
import StudentHome from './pages/StudentHome.jsx'
import StudentProfile from './pages/StudentProfile.jsx'
import AdminLayout from './pages/AdminLayout.jsx'
import AdminHome from './pages/AdminHome.jsx'
import AdminComplaints from './pages/AdminComplaints.jsx'
import AdminProfile from './pages/AdminProfile.jsx'
import AdminCategoryBoard from './pages/AdminCategoryBoard.jsx'
import AdminWorkers from './pages/AdminWorkers.jsx'
import AdminWorkerWorks from './pages/AdminWorkerWorks.jsx'
import WorkerLayout from './pages/WorkerLayout.jsx'
import WorkerHome from './pages/WorkerHome.jsx'
import WorkerProfile from './pages/WorkerProfile.jsx'

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login portal="STUDENT" />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin/login" element={<Login portal="ADMIN" />} />
      <Route path="/worker/login" element={<Login portal="WORKER" />} />

      <Route path="/student" element={<ProtectedRoute role="STUDENT"><StudentLayout /></ProtectedRoute>}>
        <Route index element={<StudentHome />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminHome />} />
        <Route path="complaints" element={<AdminComplaints />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="works/:category" element={<AdminCategoryBoard />} />
        <Route path="workers" element={<AdminWorkers />} />
        <Route path="workers/:workerId" element={<AdminWorkerWorks />} />
      </Route>

      <Route path="/worker" element={<ProtectedRoute role="WORKER"><WorkerLayout /></ProtectedRoute>}>
        <Route index element={<WorkerHome />} />
        <Route path="profile" element={<WorkerProfile />} />
      </Route>

      <Route path="*" element={<Navigate to={user ? homeFor(user) : '/'} replace />} />
    </Routes>
  )
}
