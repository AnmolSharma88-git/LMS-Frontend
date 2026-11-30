import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/apiConfig.js'
import Button from '../components/Button.jsx'
import { Input } from '../components/Input.jsx'
import { Icon } from '../components/Icon.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useAuth } from '../context/useAuth.js'

const roleOptions = [
  { value: 'student', label: 'Student', icon: 'graduation' },
  { value: 'faculty', label: 'Faculty', icon: 'users' },
  { value: 'admin', label: 'Admin', icon: 'shield' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({
    email: location.state?.email || '',
    password: '',
    role: 'student',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await login(values)
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Sign in failed. Check your details and try again.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-story">
        <div className="login-brand">
          <span className="brand-mark"><Icon name="graduation" size={20} /></span>
          <span className="brand-word">campusly<span>.</span></span>
        </div>
        <div className="login-story-copy">
          <span className="eyebrow eyebrow--light"><span className="eyebrow-line" /> A better campus day</span>
          <h2>Make room for <br /><em>what matters.</em></h2>
          <p>One thoughtful workspace for the people, courses, and moments that move learning forward.</p>
        </div>
        <div className="login-story-note">
          <Icon name="shield" size={19} />
          <span>One secure campus workspace for students, faculty, and administrators.</span>
        </div>
        <div className="story-decoration story-decoration--one" />
        <div className="story-decoration story-decoration--two" />
      </section>

      <section className="login-panel">
        <div className="login-panel-top">
          <span className="mobile-login-brand">campusly<span>.</span></span>
          <div className="login-panel-actions">
            <ThemeToggle />
            <span className="secure-label"><Icon name="shield" size={15} /> Secure workspace</span>
          </div>
        </div>
        <div className="login-form-wrap">
          <div className="login-heading">
            <span className="login-greeting">Welcome back</span>
            <h1>Sign in to your<br />workspace</h1>
            <p>Enter your account details to continue.</p>
          </div>
          {location.state?.passwordChanged ? (
            <div className="success-message" role="status">Your password was changed. Sign in with your new password.</div>
          ) : null}

          <form className="login-form" onSubmit={handleSubmit}>
            <fieldset className="role-picker">
              <legend className="field-label">I’m signing in as<span className="required-mark" aria-hidden="true"> *</span></legend>
              <div className="role-option-grid">
                {roleOptions.map((option) => (
                  <label
                    className={`role-option${values.role === option.value ? ' role-option--selected' : ''}`}
                    key={option.value}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={option.value}
                      checked={values.role === option.value}
                      onChange={updateField}
                      required
                    />
                    <Icon name={option.icon} size={20} />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <Input
              label="Email address"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="you@campus.edu"
              value={values.email}
              onChange={updateField}
              required
            />
            <div className="password-field-wrap">
              <Input
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={values.password}
                onChange={updateField}
                required
                className="password-field-control"
              />
              <button
                className="password-visibility-toggle"
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <Icon name={showPassword ? 'eyeOff' : 'eye'} size={18} />
              </button>
            </div>
            {error ? <div className="form-alert" role="alert">{error}</div> : null}
            <Button className="login-submit" type="submit" loading={submitting}>
              Sign in <Icon name="arrow" size={17} />
            </Button>
          </form>

        </div>
        <p className="login-legal">By continuing, you agree to your institution’s acceptable use policy.</p>
      </section>
    </main>
  )
}