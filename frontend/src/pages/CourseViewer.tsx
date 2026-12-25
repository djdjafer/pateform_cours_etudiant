import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/client'

interface CourseItem {
  id: number
  title: string
  chapter: string
  content_summary?: string
  file_path?: string
  display_order: number
  is_active: boolean
}

const CourseViewer: React.FC = () => {
  const { id } = useParams()
  const [course, setCourse] = useState<CourseItem | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCourse = async () => {
      if (!id) return
      try {
        const response = await api.get(`/courses/${id}/`)
        setCourse(response.data)
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Unable to load course'
        )
      }
    }
    fetchCourse()
  }, [id])

  if (!course) {
    if (error) return <div className="error">{error}</div>
    return <div className="small">Loading course...</div>
  }

  return (
    <div className="page course-viewer-page">
      <div className="container">
        <nav className="breadcrumb" style={{ marginBottom: '1rem' }}>
          <Link to="/courses">Courses</Link> &gt; <span>{course.title}</span>
        </nav>

        <h1>{course.title}</h1>
        <p className="welcome">{course.chapter}</p>

        {course.content_summary && (
          <div className="course-summary">
            <p>{course.content_summary}</p>
          </div>
        )}

        {course.file_path ? (
          <div className="course-file">
            <h2 className="section-title">Course document</h2>
            <p className="small">
              Download or view the PDF handbook for this module.
            </p>
            <a
              href={`/api/courses/${course.id}/file`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary btn-large"
            >
              📄 Open PDF
            </a>
          </div>
        ) : (
          <div className="error">
            No course document available for this module.
          </div>
        )}

        <div style={{ marginTop: '2rem' }}>
          <Link to="/courses" className="btn btn-outline">
            ← Back to courses
          </Link>
        </div>
      </div>
    </div>
  )
}

export default CourseViewer
