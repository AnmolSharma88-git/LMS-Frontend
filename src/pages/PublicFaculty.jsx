import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getPublicFaculty } from '../api/facultyApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'

export default function PublicFaculty() {
  const [faculty, setFaculty] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    getPublicFaculty()
      .then((records) => { if (active) setFaculty(records) })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load faculty information.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [reloadToken])

  return (
    <section className="public-page public-directory">
      <div className="public-page-heading">
        <span className="section-kicker">People who make learning happen</span>
        <h1>Meet our faculty</h1>
        <p>Learn about the faculty members and academic areas represented in the campus community.</p>
      </div>
      {loading ? <LoadingState label="Loading faculty…" /> : null}
      {!loading && error ? <ErrorState message={error} onRetry={() => {
        setLoading(true)
        setError('')
        setReloadToken((token) => token + 1)
      }} /> : null}
      {!loading && !error && faculty.length === 0 ? (
        <EmptyState title="Faculty information is not available yet" description="Please check back later." />
      ) : null}
      {!loading && !error && faculty.length > 0 ? (
        <div className="public-faculty-grid">
          {faculty.map((member) => (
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
  )
}
