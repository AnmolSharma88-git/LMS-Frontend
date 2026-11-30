import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { changeOwnPassword } from '../api/authApi.js'
import { updateMyFacultyProfile } from '../api/facultyApi.js'
import { updateMyStudentProfile } from '../api/studentApi.js'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { ErrorState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'
import { Input } from '../components/Input.jsx'
import { useAuth } from '../context/useAuth.js'
import { PASSWORD_PATTERN } from '../utils/validation.js'

export default function Profile() {
  const { user, updateUser, clearSession } = useAuth()
  const navigate = useNavigate()
  const isStudent = user.role === 'student'
  const [values, setValues] = useState({
    name: user.name || '',
    email: user.email || '',
    phone: user.phone ? String(user.phone) : '',
    address: user.address || '',
    semester: user.semester ? String(user.semester) : '',
    experience: user.experience !== undefined ? String(user.experience) : '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [passwordValues, setPasswordValues] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setSaved(false)
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setSaved(false)
    const editableFields = isStudent
      ? ['name', 'email', 'phone', 'address']
      : user.role === 'faculty'
        ? ['name', 'email', 'phone', 'experience']
        : ['name', 'email', 'phone']
    const payload = Object.fromEntries(editableFields.map((field) => [field, values[field]]))
    if (payload.phone) payload.phone = Number(payload.phone)
    if (payload.experience !== undefined) payload.experience = Number(payload.experience)

    try {
      const updatedUser = isStudent
        ? await updateMyStudentProfile(payload)
        : await updateMyFacultyProfile(payload)
      updateUser(updatedUser)
      setSaved(true)
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not update your profile.'))
    } finally {
      setSaving(false)
    }
  }

  function updatePasswordField(event) {
    setPasswordValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setPasswordError('')
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    if (passwordValues.newPassword !== passwordValues.confirmPassword) {
      setPasswordError('The new passwords do not match.')
      return
    }

    setPasswordSaving(true)
    setPasswordError('')
    try {
      await changeOwnPassword({
        currentPassword: passwordValues.currentPassword,
        newPassword: passwordValues.newPassword,
      })
      clearSession()
      navigate('/login', { replace: true, state: { passwordChanged: true } })
    } catch (requestError) {
      setPasswordError(getErrorMessage(requestError, 'Could not change your password.'))
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="page-stack">
      <div className="page-heading-row">
        <div>
          <span className="section-kicker">Your account</span>
          <h2 className="page-title">My profile</h2>
          <p className="page-description">Keep your personal information up to date.</p>
        </div>
      </div>
      <div className="profile-layout">
        <aside className="content-card profile-summary-card">
          <div className="profile-cover"><span className="cover-orb cover-orb--one" /><span className="cover-orb cover-orb--two" /></div>
          <span className={`profile-large-avatar profile-large-avatar--${user.role}`}>{user.name?.slice(0, 1) || 'U'}</span>
          <div className="profile-summary-copy">
            <h3>{user.name}</h3>
            <p>{user.email}</p>
            <span className="role-badge"><Icon name="shield" size={14} /> {user.role}</span>
          </div>
          <div className="profile-summary-details">
            {user.department ? <div><span>Department</span><strong>{user.department}</strong></div> : null}
            {user.semester ? <div><span>Semester</span><strong>{user.semester}</strong></div> : null}
            {user.employeeId ? <div><span>Employee ID</span><strong>{user.employeeId}</strong></div> : null}
          </div>
        </aside>

        <form className="content-card profile-edit-card" onSubmit={handleSubmit}>
          <div className="section-heading">
            <div><span className="section-kicker">Personal details</span><h2>Profile information</h2></div>
            <span className="profile-edit-icon"><Icon name="user" size={18} /></span>
          </div>
          {isStudent ? (
            <div className="profile-readonly-note">
              <Icon name="shield" size={16} />
              <span>Students can update their name, email, phone number, and address.</span>
            </div>
          ) : null}
          {error ? <div className="profile-error"><ErrorState message={error} /></div> : null}
          <div className="profile-fields">
            <Input label="Full name" name="name" value={values.name} onChange={updateField} required minLength={2} maxLength={50} />
            <Input label="Email address" name="email" type="email" value={values.email} onChange={updateField} required />
            <Input label="Phone number" name="phone" type="tel" value={values.phone} onChange={updateField} required pattern="[1-9][0-9]{9}" maxLength={10} />
            {isStudent ? (
              <Input label="Address" name="address" value={values.address} onChange={updateField} required />
            ) : user.role === 'faculty' ? (
              <Input label="Years of experience" name="experience" type="number" min="0" value={values.experience} onChange={updateField} />
            ) : null}
          </div>
          <p className="form-footer-note profile-api-note"><Icon name="shield" size={15} /> Only profile fields permitted for your role can be changed here.</p>
          {saved ? <div className="success-message" role="status"><Icon name="check" size={16} /> Profile updated successfully.</div> : null}
          <div className="profile-save-row">
            <Button type="submit" loading={saving}>Save changes</Button>
          </div>
        </form>
      </div>
      <form className="content-card password-card" onSubmit={handlePasswordSubmit}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">Account security</span>
            <h2>Change password</h2>
            <p>Verify your current password. You will need to sign in again after the change.</p>
          </div>
          <span className="profile-edit-icon"><Icon name="shield" size={18} /></span>
        </div>
        <div className="password-fields">
          <Input
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            value={passwordValues.currentPassword}
            onChange={updatePasswordField}
            required
          />
          <Input
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            value={passwordValues.newPassword}
            onChange={updatePasswordField}
            minLength={6}
            pattern={PASSWORD_PATTERN}
            hint="Use uppercase and lowercase letters, a number, and a symbol."
            required
          />
          <Input
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={passwordValues.confirmPassword}
            onChange={updatePasswordField}
            minLength={6}
            required
          />
        </div>
        {passwordError ? <div className="form-alert" role="alert">{passwordError}</div> : null}
        <div className="profile-save-row">
          <Button type="submit" loading={passwordSaving}>Change password</Button>
        </div>
      </form>
    </div>
  )
}
