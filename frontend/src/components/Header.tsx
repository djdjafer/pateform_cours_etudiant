import { Link, useNavigate } from 'react-router-dom'

interface HeaderProps {}

const Header: React.FC<HeaderProps> = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')
  const firstName = localStorage.getItem('firstName')

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('firstName')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <header className="header">
      <div className="container">
        <Link to="/" className="logo">
          IA Pedagogical Platform
        </Link>
        <nav className="nav">
          {token ? (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <Link to="/ml">ML Visualizations</Link>
              <Link to="/results">Results</Link>
              <Link to="/courses">Courses</Link>
              {role === 'admin' && <Link to="/admin">Administration</Link>}
              <button
                className="btn btn-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
              <span className="user-greeting">
                Hello, {firstName || ''}
              </span>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-primary">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header