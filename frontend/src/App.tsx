import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import AdminPanel from './pages/AdminPanel'
import QcmAnswer from './pages/QcmAnswer'
import Results from './pages/Results'
import CourseList from './pages/CourseList'
import CourseViewer from './pages/CourseViewer'
import MLVisualizer from './pages/MLVisualizer'
import Header from './components/Header'

// Vérifie si un token JWT est présent dans le localStorage
const isAuthenticated = (): boolean => {
  return !!localStorage.getItem('token')
}

const isAdmin = (): boolean => {
  const role = localStorage.getItem('role')
  return role === 'admin'
}

// Composant privé : protège les routes réservées aux utilisateurs connectés
const PrivateRoute = ({ element }: { element: React.ReactElement }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }
  return <>{element}</>
}

// Composant admin : protège les routes réservées à l'administrateur
const AdminRoute = ({ element }: { element: React.ReactElement }) => {
  if (!isAuthenticated() || !isAdmin()) {
    return <Navigate to="/login" replace />
  }
  return <>{element}</>
}

function App() {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoute element={<Dashboard />} />
          }
        />
        <Route
          path="/admin"
          element={
            <AdminRoute element={<AdminPanel />} />
          }
        />
        <Route
          path="/qcm/:id/answer"
          element={
            <PrivateRoute element={<QcmAnswer />} />
          }
        />
        <Route
          path="/results"
          element={
            <PrivateRoute element={<Results />} />
          }
        />
        <Route
          path="/courses"
          element={
            <PrivateRoute element={<CourseList />} />
          }
        />
        <Route
          path="/courses/:id"
          element={
            <PrivateRoute element={<CourseViewer />} />
          }
        />
        <Route
          path="/ml"
          element={
            <PrivateRoute element={<MLVisualizer />} />
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App