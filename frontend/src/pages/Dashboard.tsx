import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

interface QCMItem {
  id: number
  libelle_question: string
  niveau_difficulte: string
}

interface StudentResult {
  id: number
  qcm_id: number
  libelle_question: string
  bonne_reponse: string
  score: number
  date_reponse?: string
  reponse_etudiant: string
  est_correct: boolean
  explication?: string
}

const Dashboard: React.FC = () => {
  const [qcms, setQcms] = useState<QCMItem[]>([])
  const [results, setResults] = useState<StudentResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qcmResponse, resultsResponse] = await Promise.all([
          api.get('/qcms/'),
          api.get('/users/me/results'),
        ])
        setQcms(qcmResponse.data || [])
        setResults(resultsResponse.data || [])
      } catch (err: any) {
        setError(
          err.response?.data?.detail ||
            'Unable to load dashboard data'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const completedCount = results.filter((r) => r.est_correct).length
  const totalScore = results.reduce((sum, r) => sum + r.score, 0)
  const progress =
    results.length > 0 ? Math.round((totalScore / results.length) * 100) : 0

  return (
    <div className="page dashboard-page">
      <div className="container">
        <h1>Dashboard</h1>
        <p className="welcome">
          Welcome to your student space. Here is your progress on Module 1.
        </p>

        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-value">{qcms.length}</div>
            <div className="stat-label">QCM available</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{results.length}</div>
            <div className="stat-label">QCM answered</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{completedCount}</div>
            <div className="stat-label">Correct answers</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{progress}%</div>
            <div className="stat-label">Module 1 progress</div>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <h2 className="section-title">Available QCM</h2>
        {loading ? (
          <p className="small">Loading QCM...</p>
        ) : qcms.length === 0 ? (
          <p className="small">No QCM available at the moment.</p>
        ) : (
          <div className="qcm-list">
            {qcms.map((qcm) => (
              <div key={qcm.id} className="qcm-card">
                <div className="qcm-info">
                  <h3>{qcm.libelle_question}</h3>
                  <span className="badge">{qcm.niveau_difficulte}</span>
                </div>
                <div className="qcm-actions">
                  <Link to={`/qcm/${qcm.id}/answer`}>
                    <button className="btn btn-primary">Answer</button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
