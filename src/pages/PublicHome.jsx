import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCourses } from '../api/courseApi.js'
import { getPublicFaculty } from '../api/facultyApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'

export default function PublicHome() {
  const [discovery, setDiscovery] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    async function loadDiscovery() {
      setLoading(true)
      setError('')
      try {
        const [courses, faculty] = await Promise.all([getCourses(), getPublicFaculty()])
        if (active) setDiscovery({ courses, faculty })
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'Could not load campus information.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDiscovery()
    return () => { active = false }
  }, [reloadToken])

  const courses = discovery?.courses || []
  const faculty = discovery?.faculty || []

  return (
    <div className="public-page">
      <section className="public-hero">
        <div className="public-hero-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> A connected campus community</span>
          <h1>Learning grows<br />when we <em>grow together.</em></h1>
          <p>Discover courses, meet the educators behind them, and find a more thoughtful way to stay connected to campus life.</p>
          <div className="public-hero-actions">
            <Button to="/courses" size="large" icon="book">Explore courses</Button>
            <Link className="public-text-link" to="/faculty">Meet our faculty <Icon name="arrow" size={17} /></Link>
          </div>
          <div className="public-trust-row">
            <span><Icon name="shield" size={16} /> Secure role-based workspace</span>
            <span><Icon name="users" size={16} /> Built for the campus community</span>
          </div>
        </div>
        <div className="public-hero-visual" aria-hidden="true">
          <div className="public-visual-glow" />
          <div className="public-visual-card public-visual-card--main">
            <span className="public-visual-icon"><Icon name="book" size={28} /></span>
            <span className="public-visual-kicker">LEARN WITH PURPOSE</span>
            <strong>Make your next<br />chapter count.</strong>
            <span className="public-visual-line" />
            <span className="public-visual-caption">Curiosity has a place here.</span>
          </div>
          <span className="public-floating-icon public-floating-icon--one"><Icon name="spark" size={19} /></span>
          <span className="public-floating-icon public-floating-icon--two"><Icon name="graduation" size={20} /></span>
        </div>
      </section>

      <section className="public-stat-strip" aria-label="Campus information">
        <div><strong>{loading ? '—' : courses.length}</strong><span>Courses to explore</span></div>
        <div><strong>{loading ? '—' : faculty.length}</strong><span>Faculty to meet</span></div>
        <div><strong>3</strong><span>Connected campus roles</span></div>
      </section>

      <section className="public-section">
        <div className="public-section-heading">
          <div>
            <span className="section-kicker">Start exploring</span>
            <h2>Find a course that moves you forward.</h2>
            <p>Browse the current course catalogue. Course details are drawn from the campus system.</p>
          </div>
          <Link className="public-text-link" to="/courses">View all courses <Icon name="arrow" size={17} /></Link>
        </div>
        {error ? <ErrorState message={error} onRetry={() => setReloadToken((token) => token + 1)} /> : null}
        {loading ? <LoadingState label="Loading courses and faculty…" /> : null}
        {!loading && !error && courses.length === 0 ? (
          <EmptyState title="No courses are published yet" description="Please check back when your campus has added courses." />
        ) : null}
        {!loading && !error && courses.length > 0 ? (
          <div className="public-card-grid">
            {courses.slice(0, 3).map((course) => (
              <Link className="public-course-card" key={course._id} to={`/courses/${course._id}`}>
                <span className="public-course-card-icon"><Icon name="book" size={20} /></span>
                <span className="public-course-code">{course.courseCode}</span>
                <strong>{course.courseName}</strong>
                <span className="public-course-description">{course.description || 'Course information is available from the campus catalogue.'}</span>
                <span className="public-course-meta">{course.department || 'Department not listed'} <span>·</span> Semester {course.semester || '—'}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section className="public-section public-home-faculty">
        <div className="public-section-heading">
          <div>
            <span className="section-kicker">People who make learning happen</span>
            <h2>Meet the faculty behind your learning.</h2>
            <p>Explore the educators and academic areas represented in your campus community.</p>
          </div>
          <Link className="public-text-link" to="/faculty">Meet all faculty <Icon name="arrow" size={17} /></Link>
        </div>
        {!loading && !error && faculty.length === 0 ? (
          <EmptyState title="Faculty information is not available yet" description="Please check back later." />
        ) : null}
        {!loading && !error && faculty.length > 0 ? (
          <div className="public-faculty-grid">
            {faculty.slice(0, 4).map((member) => (
              <Link className="public-faculty-card" key={member._id} to={`/faculty/${member._id}`}>
                <span className="public-faculty-avatar">{member.name?.slice(0, 1) || 'F'}</span>
                <span className="section-kicker">Faculty</span>
                <strong>{member.name}</strong>
                <span className="public-faculty-specialization">{member.specialization}</span>
                <span className="public-faculty-department"><Icon name="graduation" size={15} /> {member.department}</span>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section className="public-cta">
        <div>
          <span className="section-kicker">Your learning community</span>
          <h2>Ready to get back to Campusly?</h2>
          <p>Sign in with your institution-provided account to access your campus workspace.</p>
        </div>
        <Button to="/login" size="large" icon="arrow">Sign in</Button>
      </section>
    </div>
  )
}
