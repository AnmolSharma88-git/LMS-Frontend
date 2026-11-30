import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCourses } from '../api/courseApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'

export default function PublicCourses() {
  const [courses, setCourses] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    getCourses()
      .then((records) => { if (active) setCourses(records) })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load the course catalogue.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadToken])

  const filteredCourses = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return courses
    return courses.filter((course) =>
      [course.courseName, course.courseCode, course.department, course.description]
        .some((value) => String(value || '').toLowerCase().includes(query)),
    )
  }, [courses, search])

  return (
    <section className="public-page public-directory">
      <div className="public-page-heading">
        <span className="section-kicker">The course catalogue</span>
        <h1>Explore courses</h1>
        <p>Browse course names, codes, departments, semesters, and descriptions published by your campus.</p>
        <label className="public-search">
          <Icon name="search" size={18} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search courses or departments"
            aria-label="Search courses"
          />
        </label>
      </div>
      {loading ? <LoadingState label="Loading courses…" /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => {
        setLoading(true)
        setError('')
        setReloadToken((token) => token + 1)
      }} /> : null}
      {!loading && !error && filteredCourses.length === 0 ? (
        <EmptyState
          title={search ? 'No matching courses' : 'No courses are published yet'}
          description={search ? 'Try another course name, code, or department.' : 'Please check back when courses are available.'}
        />
      ) : null}
      {!loading && !error && filteredCourses.length > 0 ? (
        <div className="public-card-grid">
          {filteredCourses.map((course) => (
            <Link className="public-course-card" key={course._id} to={`/courses/${course._id}`}>
              <span className="public-course-card-icon"><Icon name="book" size={20} /></span>
              <span className="public-course-code">{course.courseCode}</span>
              <strong>{course.courseName}</strong>
              <span className="public-course-description">{course.description || 'No description has been added.'}</span>
              <span className="public-course-meta">{course.department || 'Department not listed'} <span>·</span> Semester {course.semester || '—'}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  )
}
