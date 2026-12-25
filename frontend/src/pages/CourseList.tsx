import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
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

const CourseList: React.FC = () => {
  const [courses, setCourses] = useState<CourseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await api.get('/courses/')
        setCourses(response.data || [])
      } catch (err: any) {
        setError(
          err.response?.data?.detail || 'Unable to load courses'
        )
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [])

  return (
    <div className="page course-list-page">
      <div className="container">
        <h1>Courses</h1>
        <p className="welcome">
          Access the pedagogical course materials for Module 1.
        </p>

        {error && <div className="error">{error}</div>}

        {loading ? (
          <p className="small">Loading courses...</p>
        ) : courses.length === 0 ? (
          <p className="small">No courses available at the moment.</p>
        ) : (
          <div className="course-list">
            <h2 className="section-title">Available modules</h2>
            {courses.map((course) => (
              <div key={course.id} className="course-card">
                <div className="course-info">
                  <h3>{course.title}</h3>
                  <span className="badge">{course.chapter}</span>
                </div>
                {course.content_summary && (
                  <p className="small">{course.content_summary}</p>
                )}
                <div className="course-actions">
                  <Link to={`/courses/${course.id}`}>
                    <button className="btn btn-primary">View</button>
                  </Link>
                  {course.file_path && (
                    <a
                      href={`/api/courses/${course.id}/file`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <button className="btn btn-outline">Download PDF</button>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CourseList
