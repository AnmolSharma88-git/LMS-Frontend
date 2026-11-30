import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCourse } from '../api/courseApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'
import { useAuth } from '../context/useAuth.js'

export default function CourseDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)
  const canEdit = user.role === 'admin' || user.role === 'faculty'
  const backPath = user.role === 'admin' ? '/admin/courses' : user.role === 'faculty' ? '/faculty/courses' : '/student/courses'

  useEffect(() => {
    let active = true
    async function loadCourse() {
      setLoading(true)
      setError('')
      try {
        const record = await getCourse(id)
        if (!active) return
        setCourse(record)
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'Could not load this course.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCourse()
    return () => { active = false }
  }, [id, reloadToken])

  if (loading) return <LoadingState label="Loading course details…" />
  if (error) return <ErrorState message={error} onRetry={() => setReloadToken((token) => token + 1)} />
  if (!course) return null

  return (
    <div className="page-stack">
      <Link to={backPath} className="back-link"><Icon name="arrowLeft" size={17} /> Back to course library</Link>
      <section className="course-detail-hero">
        <div className="course-detail-copy">
          <span className="course-code-pill">{course.courseCode || 'COURSE'} <span>·</span> Semester {course.semester || '—'}</span>
          <h2>{course.courseName}</h2>
          <p>{course.description || 'Course details will be added soon.'}</p>
          <div className="course-detail-meta">
            <span><Icon name="graduation" size={17} /> {course.department || 'General department'}</span>
            {course.instructorName ? <span><Icon name="user" size={17} /> {course.instructorName}</span> : null}
          </div>
        </div>
        <div className="course-detail-art"><Icon name="book" size={50} /></div>
      </section>

      <div className="course-detail-grid">
        <section className="content-card course-about-card">
          <div className="section-heading">
            <div><span className="section-kicker">Course overview</span><h2>About this course</h2></div>
            {canEdit ? (
              <Button to={`${backPath}/${course._id}/edit`} variant="secondary" size="small" icon="edit">
                Edit course
              </Button>
            ) : null}
          </div>
          <p className="course-long-description">{course.description || 'There is no course description yet.'}</p>
          <div className="course-facts">
            <div><span>Course code</span><strong>{course.courseCode || '—'}</strong></div>
            <div><span>Department</span><strong>{course.department || '—'}</strong></div>
            <div><span>Semester</span><strong>{course.semester || '—'}</strong></div>
          </div>
        </section>

        {user.role === 'faculty' ? (
          <section className="content-card roster-card">
            <div className="section-heading">
              <div><span className="section-kicker">Learning community</span><h2>Student rosters</h2></div>
            </div>
            <p className="roster-empty">The backend does not currently link courses to enrolled students, so rosters cannot be loaded.</p>
          </section>
        ) : null}
      </div>
    </div>
  )
}
