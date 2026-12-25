import { useEffect, useState } from 'react'
import api from '../api/client'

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

const Results: React.FC = () => {
  const [results, setResults] = useState<StudentResult[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await api.get('/users/me/results')
        setResults(response.data || [])
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Unable to load results'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchResults()
  }, [])

  const correctCount = results.filter((r) => r.est_correct).length
  const totalScore = results.reduce((sum, r) => sum + r.score, 0)
  const averageScore =
    results.length > 0 ? Math.round((totalScore / results.length) * 100) : 0

  return (
    <div className="page results-page">
      <div className="container">
        <h1>My Results</h1>
        <p className="welcome">
          Here is your history of QCM answers for Module 1.
        </p>

        <div className="stats-cards">
          <div className="stat-card">
            <div className="stat-value">{results.length}</div>
            <div className="stat-label">QCM answered</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{correctCount}</div>
            <div className="stat-label">Correct answers</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{averageScore}%</div>
            <div className="stat-label">Average score</div>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {loading ? (
          <p className="small">Loading results...</p>
        ) : results.length === 0 ? (
          <p className="small">No results yet. Start answering QCM!</p>
        ) : (
          <div className="results-list">
            <h2 className="section-title">Answer history</h2>
            <table>
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Your answer</th>
                  <th>Correct answer</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td>{r.libelle_question}</td>
                    <td>{r.reponse_etudiant}</td>
                    <td>{r.bonne_reponse}</td>
                    <td>{Math.round(r.score * 100)}%</td>
                    <td>{r.date_reponse ? new Date(r.date_reponse).toLocaleDateString() : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Results
