import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCourse } from '../api/courseApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'

export default function PublicCourseDetails() {
  const { id } = useParams()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    getCourse(id)
      .then((record) => { if (active) setCourse(record) })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load course details.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, reloadToken])

  if (loading) return <LoadingState label="Loading course details…" />
  if (error) return <ErrorState message={error} onRetry={() => {
    setLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }} />
  if (!course) return null

  return (
    <section className="public-page public-course-details">
      <Link to="/courses" className="back-link"><Icon name="arrowLeft" size={17} /> Back to courses</Link>
      <div className="public-detail-hero">
        <span className="public-course-card-icon"><Icon name="book" size={22} /></span>
        <span className="section-kicker">{course.courseCode}</span>
        <h1>{course.courseName}</h1>
        <p>{course.description || 'No course description has been added.'}</p>
        <div className="public-detail-meta">
          <span><Icon name="graduation" size={17} /> {course.department || 'Department not listed'}</span>
          <span><Icon name="calendar" size={17} /> Semester {course.semester || '—'}</span>
        </div>
        <Button to="/login" icon="arrow">Sign in to your account</Button>
      </div>
    </section>
  )
}
