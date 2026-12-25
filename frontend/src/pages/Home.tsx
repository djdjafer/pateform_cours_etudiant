import { Link } from 'react-router-dom'

const Home: React.FC = () => {
  const token = localStorage.getItem('token')

  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-content">
          <div className="hero-text">
            <h1>Elements of Applied Artificial Intelligence</h1>
            <p className="subtitle">
              Pedagogical platform for bachelor's and master's students.
              Discover the fundamentals of AI through courses, interactive QCM
              and practical exercises.
            </p>
            {!token ? (
              <>
                <Link to="/register" className="btn btn-primary btn-large">
                  Create my account
                </Link>
                <Link to="/login" className="btn btn-outline">
                  Log in
                </Link>
              </>
            ) : (
              <Link to="/dashboard" className="btn btn-primary btn-large">
                Go to dashboard
              </Link>
            )}
          </div>
          <div className="hero-image">
            <img
              src="/logo_univ.jpeg"
              alt="University logo"
              className="hero-logo"
            />
            <div className="identity-card">
              <img
                src="/photo_djelloul.jpg"
                alt="Mr. Djelloul Djafer, pedagogical manager"
                className="photo-djelloul"
              />
              <h3>Pedagogical manager</h3>
              <p>Mr. Djelloul Djafer</p>
              <p className="small">Teacher-researcher • University</p>
            </div>
          </div>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2>What you will find on the platform</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>📚 Courses</h3>
              <p>Access the complete handbook of the Applied AI course (180 pages) and Module 1 pedagogical materials.</p>
            </div>
            <div className="feature-card">
              <h3>📝 Interactive QCM</h3>
              <p>Test your knowledge with auto-correcting QCM and get a detailed correction for each question.</p>
            </div>
            <div className="feature-card">
              <h3>📊 Dashboard</h3>
              <p>Track your progress, your scores and completed QCM directly from your personal space.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home