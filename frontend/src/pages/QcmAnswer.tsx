import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/client'

interface QCMItem {
  id: number
  libelle_question: string
  proposition_a: string
  proposition_b: string
  proposition_c: string
  proposition_d: string
  bonne_reponse: string
  explication?: string
  niveau_difficulte: string
}

interface QCMResult {
  qcm_id: number
  bonne_reponse: string
  reponse_etudiant: string
  est_correct: boolean
  explication?: string
  score: number
}

const QcmAnswer: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [qcm, setQcm] = useState<QCMItem | null>(null)
  const [answer, setAnswer] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<QCMResult | null>(null)
  const [error, setError] = useState('')
  const [alreadyAnswered, setAlreadyAnswered] = useState(false)

  useEffect(() => {
    const fetchQcm = async () => {
      if (!id) return
      try {
        const response = await api.get(`/qcms/${id}/`)
        setQcm(response.data)
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Unable to load QCM'
        )
      }
    }
    fetchQcm()
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!answer || !id) return
    setSubmitting(true)
    try {
      const response = await api.post(`/qcms/${id}/submit`, {
        qcm_id: parseInt(id),
        reponse_etudiant: answer,
      })
      setResult(response.data)
    } catch (err: any) {
      if (err.response?.status === 409) {
        setAlreadyAnswered(true)
        setError("Vous avez déjà répondu à ce QCM")
      } else {
        setError(
          err.response?.data?.detail || 'Unable to submit answer'
        )
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!qcm) {
    if (error) return <div className="error">{error}</div>
    return <div className="small">Loading QCM...</div>
  }

  if (alreadyAnswered) {
    return (
      <div className="page qcm-answer-page">
        <div className="container">
          <h1>Answer the QCM</h1>
          <div className="qcm-card">
            <div className="qcm-info">
              <h3>{qcm.libelle_question}</h3>
              <span className="badge">{qcm.niveau_difficulte}</span>
              <span className="badge badge-done">Answered</span>
            </div>
            <div className="error">Vous avez déjà répondu à ce QCM</div>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (result) {
    return (
      <div className="page qcm-answer-page">
        <div className="container">
          <h1>QCM Result</h1>
          <div className="qcm-card">
            <div className="qcm-info">
              <h3>{qcm.libelle_question}</h3>
              <span className="badge">{qcm.niveau_difficulte}</span>
            </div>
            <div className="result-box">
              <p>
                <strong>Your answer:</strong> {result.reponse_etudiant}
              </p>
              <p>
                <strong>Correct answer:</strong> {result.bonne_reponse}
              </p>
              <p className={result.est_correct ? 'result-correct' : 'result-incorrect'}>
                {result.est_correct
                  ? 'Correct! Well done.'
                  : 'Incorrect. Keep trying.'}
              </p>
              <p>
                <strong>Score:</strong> {result.score * 100}%
              </p>
              {result.explication && (
                <p><strong>Explanation:</strong> {result.explication}</p>
              )}
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page qcm-answer-page">
      <div className="container">
        <h1>Answer the QCM</h1>
        <div className="qcm-card">
          <div className="qcm-info">
            <h3>{qcm.libelle_question}</h3>
            <span className="badge">{qcm.niveau_difficulte}</span>
          </div>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleSubmit} className="answer-form">
            {[
              { label: 'A', value: qcm.proposition_a },
              { label: 'B', value: qcm.proposition_b },
              { label: 'C', value: qcm.proposition_c },
              { label: 'D', value: qcm.proposition_d },
            ].map((option) => (
              <label key={option.label} className="answer-option">
                <input
                  type="radio"
                  name="answer"
                  value={option.label}
                  checked={answer === option.label}
                  onChange={(e) => setAnswer(e.target.value)}
                />
                <span>{option.label}. {option.value}</span>
              </label>
            ))}
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!answer || submitting}
            >
              {submitting ? 'Submitting...' : 'Submit Answer'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default QcmAnswer
