import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCourses } from '../api/courseApi.js'
import { getFaculty } from '../api/facultyApi.js'
import { getStudents } from '../api/studentApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'
import Table from '../components/Table.jsx'
import { useAuth } from '../context/useAuth.js'

function formatToday() {
  return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())
}

function getGreeting(name) {
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  return `${greeting}, ${name?.split(' ')[0] || 'there'}`
}

function StatCard({ label, value, note, icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon stat-icon--${tone}`}><Icon name={icon} size={19} /></div>
      <div className="stat-card-content">
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        <span className="stat-note">{note}</span>
      </div>
    </article>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [dashboardData, setDashboardData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      setLoading(true)
      setError('')
      try {
        const [courses, students, faculty] = await Promise.all([
          getCourses(),
          user.role === 'student' ? Promise.resolve([]) : getStudents(),
          user.role === 'admin' ? getFaculty() : Promise.resolve([]),
        ])
        if (active) setDashboardData({ courses, students, faculty })
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError, 'Could not load your overview.'))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()
    return () => { active = false }
  }, [user.role, reloadToken])

  const courses = dashboardData?.courses || []
  const myCourses = courses
  const recentCourses = [...myCourses].slice(0, 4)
  const courseColumns = [
    { key: 'courseName', label: 'Course', render: (course) => (
      <Link className="table-course-link" to={`${user.role === 'admin' ? '/admin' : `/${user.role}`}/courses/${course._id}`}>
        <span className="course-code-avatar">{course.courseCode?.slice(0, 2)}</span>
        <span><strong>{course.courseName}</strong><small>{course.courseCode}</small></span>
      </Link>
    ) },
    { key: 'department', label: 'Department', render: (course) => (
      <span className="department-cell">{course.department || 'General'}</span>
    ) },
    { key: 'semester', label: 'Semester', render: (course) => <span className="semester-tag">Semester {course.semester || '—'}</span> },
  ]

  return (
    <div className="page-stack">
      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="eyebrow"><span className="eyebrow-line" /> {formatToday()}</span>
          <h2>{getGreeting(user.name)}<span className="greeting-dot">.</span></h2>
          <p>
            {user.role === 'admin'
              ? 'Here’s what’s happening across your learning community.'
              : user.role === 'faculty'
                ? 'Your teaching workspace is ready. Here’s the latest at a glance.'
                : 'A little progress adds up. Pick up where your learning left off.'}
          </p>
          <div className="welcome-actions">
            <Button to={user.role === 'admin' ? '/admin/courses' : user.role === 'faculty' ? '/faculty/courses' : '/student/courses'} icon="book">
              Explore courses
            </Button>
            {user.role === 'admin' ? (
              <Button to="/admin/students" variant="light">View students</Button>
            ) : null}
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-orbit art-orbit--one" />
          <div className="art-orbit art-orbit--two" />
          <div className="art-book"><Icon name="book" size={36} /></div>
          <div className="art-spark art-spark--one">✦</div>
          <div className="art-spark art-spark--two">✦</div>
        </div>
      </section>

      {loading ? <LoadingState label="Loading your overview…" /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => setReloadToken((token) => token + 1)} /> : null}

      {!loading && !error && dashboardData ? (
        <>
          <section className="stats-grid" aria-label="Workspace statistics">
            <StatCard
              label={user.role === 'student' ? 'Courses available' : 'Courses'}
              value={courses.length}
              note={user.role === 'student' ? 'Ready to explore' : 'Across your campus'}
              icon="book"
              tone="mint"
            />
            {user.role !== 'student' ? (
              <StatCard label="Students" value={dashboardData.students.length} note="In your directory" icon="users" tone="blue" />
            ) : (
              <StatCard label="Your semester" value={user.semester || '—'} note={user.department || 'Student'} icon="calendar" tone="peach" />
            )}
            {user.role === 'admin' ? (
              <StatCard label="Faculty" value={dashboardData.faculty.length} note="Teaching community" icon="graduation" tone="lavender" />
            ) : (
              <StatCard label="Your role" value={user.role === 'faculty' ? 'Faculty' : 'Learner'} note="Campusly member" icon="shield" tone="lavender" />
            )}
          </section>

          <section className="content-card course-overview-card">
            <div className="section-heading">
              <div>
                <span className="section-kicker">Your learning space</span>
                <h2>{user.role === 'student' ? 'Explore courses' : user.role === 'faculty' ? 'Course library' : 'Recently added courses'}</h2>
                <p>A quick look at courses currently listed in the campus catalogue.</p>
              </div>
              <Link className="text-link" to={user.role === 'admin' ? '/admin/courses' : user.role === 'faculty' ? '/faculty/courses' : '/student/courses'}>
                View all <Icon name="arrow" size={16} />
              </Link>
            </div>
            <Table
              columns={courseColumns}
              rows={recentCourses}
              emptyState={(
                <div className="table-empty">
                  <span className="empty-state-icon"><Icon name="book" size={21} /></span>
                  <strong>No courses yet</strong>
                  <p>Your course list will appear here when courses are available.</p>
                </div>
              )}
            />
          </section>
        </>
      ) : null}
    </div>
  )
}