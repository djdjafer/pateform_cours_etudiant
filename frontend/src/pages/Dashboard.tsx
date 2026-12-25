import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

interface QCMItem {
  id: number
  libelle_question: string
  chapitre_id?: number | null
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

interface ChapterProgress {
  chapterId: number | null
  chapterName: string
  qcms: QCMItem[]
  answered: number
  totalScore: number
  progress: number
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

  // Set des QCM déjà répondus par cet étudiant
  const answeredQcmIds = new Set(results.map((r) => r.qcm_id))
  // Score par QCM (dernier résultat, une seule réponse possible par QCM)
  const scoreByQcm = new Map(
    results.map((r) => [r.qcm_id, r.score])
  )

  // Regrouper les QCM par chapitre pour la progression par module
  const chapterMap = new Map<number | null, QCMItem[]>()
  qcms.forEach((qcm) => {
    const key = qcm.chapitre_id ?? null
    const group = chapterMap.get(key) ?? []
    group.push(qcm)
    chapterMap.set(key, group)
  })

  const chapters: ChapterProgress[] = Array.from(chapterMap.entries()).map(
    ([chapterId, chapterQcms]) => {
      const answeredInChapter = chapterQcms.filter((q) =>
        answeredQcmIds.has(q.id)
      )
      const totalScoreInChapter = answeredInChapter.reduce(
        (sum, q) => sum + (scoreByQcm.get(q.id) ?? 0),
        0
      )
      const progress =
        chapterQcms.length > 0
          ? Math.round(
              (totalScoreInChapter / chapterQcms.length) * 100
            )
          : 0
      return {
        chapterId,
        chapterName: chapterId !== null ? `Chapitre ${chapterId}` : 'Autres',
        qcms: chapterQcms,
        answered: answeredInChapter.length,
        totalScore: totalScoreInChapter,
        progress,
      }
    }
  )

  const completedCount = results.filter((r) => r.est_correct).length
  const totalScore = results.reduce((sum, r) => sum + r.score, 0)
  const globalProgress =
    qcms.length > 0
      ? Math.round(
          (totalScore / qcms.length) * 100
        )
      : 0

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
            <div className="stat-value">{globalProgress}%</div>
            <div className="stat-label">Module 1 success rate</div>
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        {/* Progression par chapitre/module */}
        <h2 className="section-title">Progress by chapter</h2>
        {loading ? (
          <p className="small">Loading progress...</p>
        ) : (
          <div className="chapter-progress">
            {chapters.map((chapter) => (
              <div key={chapter.chapterId ?? 'null'} className="chapter-card">
                <div className="chapter-header">
                  <h3>{chapter.chapterName}</h3>
                  <span className="badge">
                    {chapter.answered}/{chapter.qcms.length} answered
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${chapter.progress}%` }}
                  ></div>
                </div>
                <div className="progress-label">
                  {chapter.progress}% success rate
                </div>
              </div>
            ))}
          </div>
        )}

        <h2 className="section-title">Available QCM</h2>
        {loading ? (
          <p className="small">Loading QCM...</p>
        ) : qcms.length === 0 ? (
          <p className="small">No QCM available at the moment.</p>
        ) : (
          <div className="qcm-list">
            {chapters.map((chapter) => (
              <div key={chapter.chapterId ?? 'null'} className="chapter-group">
                <h3 className="chapter-group-title">
                  {chapter.chapterName}
                </h3>
                <div className="qcm-list">
                  {chapter.qcms.map((qcm) => {
                    const alreadyAnswered = answeredQcmIds.has(qcm.id)
                    return (
                      <div key={qcm.id} className="qcm-card">
                        <div className="qcm-info">
                          <h3>{qcm.libelle_question}</h3>
                          <span className="badge">
                            {qcm.niveau_difficulte}
                          </span>
                          {alreadyAnswered && (
                            <span className="badge badge-done">Answered</span>
                          )}
                        </div>
                        <div className="qcm-actions">
                          {alreadyAnswered ? (
                            <button
                              className="btn btn-primary"
                              disabled
                              title="You have already answered this QCM"
                            >
                              Answered
                            </button>
                          ) : (
                            <Link to={`/qcm/${qcm.id}/answer`}>
                              <button className="btn btn-primary">Answer</button>
                            </Link>
                          )}
                        </div>
                      </div>
                    )
                  })}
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
