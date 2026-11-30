import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getPublicFacultyMember } from '../api/facultyApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'

export default function PublicFacultyDetails() {
  const { id } = useParams()
  const [faculty, setFaculty] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadToken, setReloadToken] = useState(0)

  useEffect(() => {
    let active = true
    getPublicFacultyMember(id)
      .then((record) => { if (active) setFaculty(record) })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, 'Could not load faculty information.'))
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id, reloadToken])

  if (loading) return <LoadingState label="Loading faculty information…" />
  if (error) return <ErrorState message={error} onRetry={() => {
    setLoading(true)
    setError('')
    setReloadToken((token) => token + 1)
  }} />
  if (!faculty) return null

  return (
    <section className="public-page public-course-details">
      <Link to="/faculty" className="back-link"><Icon name="arrowLeft" size={17} /> Back to faculty</Link>
      <div className="public-detail-hero public-faculty-detail">
        <span className="public-faculty-avatar">{faculty.name?.slice(0, 1) || 'F'}</span>
        <span className="section-kicker">Faculty member</span>
        <h1>{faculty.name}</h1>
        <p>{faculty.specialization}</p>
        <div className="public-detail-meta">
          <span><Icon name="graduation" size={17} /> {faculty.department}</span>
        </div>
      </div>
    </section>
  )
}
