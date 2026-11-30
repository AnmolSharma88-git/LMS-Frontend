import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getErrorMessage } from '../api/apiConfig.js'
import * as courseApi from '../api/courseApi.js'
import * as facultyApi from '../api/facultyApi.js'
import * as studentApi from '../api/studentApi.js'
import Button from '../components/Button.jsx'
import { ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'
import { Input, SelectField, TextareaField } from '../components/Input.jsx'
import { useAuth } from '../context/useAuth.js'
import { PASSWORD_PATTERN } from '../utils/validation.js'

const semesterOptions = Array.from({ length: 8 }, (_, index) => ({
  value: String(index + 1),
  label: `Semester ${index + 1}`,
}))

const definitions = {
  courses: {
    title: 'Course',
    listPath: (role) => role === 'admin' ? '/admin/courses' : '/faculty/courses',
    get: courseApi.getCourse,
    create: courseApi.createCourse,
    update: courseApi.updateCourse,
    fields: (editing, role) => {
      const fields = [
        { name: 'courseName', label: 'Course name', required: true, placeholder: 'e.g. Data Structures' },
        { name: 'courseCode', label: 'Course code', required: true, placeholder: 'e.g. CS204' },
        { name: 'department', label: 'Department', required: true, placeholder: 'e.g. computer science' },
        { name: 'semester', label: 'Semester', kind: 'select', required: true, options: semesterOptions },
        { name: 'description', label: 'Course description', kind: 'textarea', rows: 4, placeholder: 'What will students learn in this course?' },
      ]
      return editing && role === 'faculty' ? fields.filter((field) => field.name !== 'courseCode' && field.name !== 'department') : fields
    },
    initial: { courseName: '', courseCode: '', department: '', semester: '1', description: '' },
  },
  students: {
    title: 'Student',
    listPath: (role) => role === 'admin' ? '/admin/students' : '/faculty/students',
    get: studentApi.getStudent,
    create: studentApi.createStudent,
    update: studentApi.updateStudent,
    fields: (editing, role) => {
      if (editing && role === 'faculty') {
        return [
          { name: 'department', label: 'Department', required: true, placeholder: 'Department name' },
          { name: 'semester', label: 'Semester', kind: 'select', required: true, options: semesterOptions },
          { name: 'status', label: 'Status', kind: 'select', required: true, options: [
            { value: 'active', label: 'Active' },
            { value: 'dropout', label: 'Dropout' },
            { value: 'graduated', label: 'Graduated' },
          ] },
        ]
      }
      return [
        { name: 'name', label: 'Full name', required: true, minLength: 2, maxLength: 50, placeholder: 'Student name' },
        { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'student@campus.edu' },
        ...(!editing ? [{ name: 'password', label: 'Temporary password', type: 'password', required: true, minLength: 6, pattern: PASSWORD_PATTERN, hint: 'Use at least 6 characters, with upper/lowercase, a number, and a symbol.' }] : []),
        { name: 'phone', label: 'Phone number', type: 'tel', required: true, pattern: '[1-9][0-9]{9}', maxLength: 10, placeholder: '10-digit number' },
        ...(!editing ? [{ name: 'enrollementNumber', label: 'Enrollment number', type: 'number', min: 100000, max: 999999, placeholder: 'Optional' }] : []),
        { name: 'dob', label: 'Date of birth', type: 'date', required: true },
        { name: 'gender', label: 'Gender', kind: 'select', required: true, options: [
          { value: 'male', label: 'Male' },
          { value: 'female', label: 'Female' },
          { value: 'other', label: 'Other' },
        ] },
        { name: 'department', label: 'Department', required: true, placeholder: 'e.g. computer science' },
        { name: 'semester', label: 'Semester', kind: 'select', required: true, options: semesterOptions },
        { name: 'admissionDate', label: 'Admission date', type: 'date', required: true },
        { name: 'status', label: 'Status', kind: 'select', required: true, options: [
          { value: 'active', label: 'Active' },
          { value: 'dropout', label: 'Dropout' },
          { value: 'graduated', label: 'Graduated' },
        ] },
        { name: 'address', label: 'Address', kind: 'textarea', required: true, rows: 3, placeholder: 'Street, city, and postal code' },
      ]
    },
    initial: {
      name: '', email: '', password: '', phone: '', enrollementNumber: '',
      dob: '', gender: '', address: '', department: '', semester: '',
      admissionDate: '', status: 'active',
    },
  },
  faculty: {
    title: 'Faculty member',
    listPath: () => '/admin/faculty',
    get: facultyApi.getFacultyMember,
    create: facultyApi.createFaculty,
    update: facultyApi.updateFaculty,
    fields: (editing, role) => [
      ...(editing && role === 'admin' ? [{
        name: 'role',
        label: 'Account role',
        kind: 'select',
        required: true,
        hint: 'Choose Faculty member or Administrator.',
        options: [
          { value: 'faculty', label: 'Faculty member' },
          { value: 'admin', label: 'Administrator' },
        ],
      }] : []),
      { name: 'name', label: 'Full name', required: true, minLength: 2, maxLength: 50, placeholder: 'Faculty member name' },
      { name: 'email', label: 'Email address', type: 'email', required: true, placeholder: 'faculty@campus.edu' },
      ...(!editing ? [{ name: 'password', label: 'Temporary password', type: 'password', required: true, minLength: 6, pattern: PASSWORD_PATTERN, hint: 'Use at least 6 characters, with upper/lowercase, a number, and a symbol.' }] : []),
      { name: 'phone', label: 'Phone number', type: 'tel', required: true, pattern: '[1-9][0-9]{9}', maxLength: 10, placeholder: '10-digit number' },
      ...(!editing ? [{ name: 'employeeId', label: 'Employee ID', type: 'number', min: 100000, max: 999999, required: true, placeholder: '6-digit ID' }] : []),
      { name: 'specialization', label: 'Specialization', required: true, placeholder: 'e.g. Computer science' },
      { name: 'department', label: 'Department', required: true, placeholder: 'e.g. computer science' },
      { name: 'experience', label: 'Years of experience', type: 'number', min: 0, required: true, placeholder: '0' },
    ],
    initial: { name: '', email: '', password: '', phone: '', employeeId: '', specialization: '', department: '', experience: '0' },
  },
}

function normalizePayload(entity, values) {
  const payload = { ...values }
  for (const key of ['phone', 'semester', 'enrollementNumber', 'employeeId', 'experience']) {
    if (payload[key] !== undefined && payload[key] !== '') {
      payload[key] = Number(payload[key])
    }
  }
  if (entity === 'courses' && payload.semester) payload.semester = Number(payload.semester)
  if (payload.enrollementNumber === '') delete payload.enrollementNumber
  if (payload.description === '') delete payload.description
  return payload
}

function fieldComponent(field, value, onChange) {
  const props = {
    label: field.label,
    name: field.name,
    value: value ?? '',
    onChange,
    required: field.required,
    placeholder: field.placeholder,
    minLength: field.minLength,
    maxLength: field.maxLength,
    pattern: field.pattern,
    min: field.min,
    max: field.max,
    hint: field.hint,
    autoComplete: field.name === 'email' ? 'email' : 'off',
  }
  if (field.kind === 'select') {
    return <SelectField key={field.name} {...props} options={field.options} />
  }
  if (field.kind === 'textarea') {
    return <TextareaField key={field.name} {...props} rows={field.rows} />
  }
  return <Input key={field.name} {...props} type={field.type || 'text'} />
}

export default function EntityFormPage({ entity }) {
  const { user } = useAuth()
  const { id } = useParams()
  const navigate = useNavigate()
  const definition = definitions[entity]
  const editing = Boolean(id)
  const fields = useMemo(() => definition.fields(editing, user.role), [definition, editing, user.role])
  const [values, setValues] = useState(definition.initial)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    if (!editing) return undefined

    let active = true
    definition.get(id)
      .then((record) => {
        if (active) {
          const formValues = { ...definition.initial, ...record }
          for (const key of Object.keys(formValues)) {
            if (formValues[key] !== null && formValues[key] !== undefined) {
              const value = String(formValues[key])
              formValues[key] = fields.some((field) => field.name === key && field.type === 'date')
                ? value.slice(0, 10)
                : value
            }
          }
          delete formValues._id
          if (entity !== 'faculty' || user.role !== 'admin') delete formValues.role
          delete formValues.createdAt
          delete formValues.updatedAt
          setValues(formValues)
        }
      })
      .catch((requestError) => {
        if (active) setLoadError(getErrorMessage(requestError, `Could not load this ${definition.title.toLowerCase()}.`))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [definition, editing, entity, fields, id, retryToken, user.role])

  function retryLoad() {
    setLoading(true)
    setLoadError('')
    setRetryToken((token) => token + 1)
  }

  function updateField(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = normalizePayload(entity, values)
      if (editing) await definition.update(id, payload)
      else await definition.create(payload)
      navigate(definition.listPath(user.role), { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError, `Could not save this ${definition.title.toLowerCase()}.`))
    } finally {
      setSaving(false)
    }
  }

  const backPath = definition.listPath(user.role)

  return (
    <div className="page-stack">
      <Link to={backPath} className="back-link"><Icon name="arrowLeft" size={17} /> Back to {definition.title.toLowerCase()} list</Link>
      <div className="page-heading-row form-page-heading">
        <div>
          <span className="section-kicker">{entity === 'courses' ? 'Course catalogue' : 'Campus directory'}</span>
          <h2 className="page-title">{editing ? `Edit ${definition.title.toLowerCase()}` : `Add a ${definition.title.toLowerCase()}`}</h2>
          <p className="page-description">
            {editing ? 'Update the details below. Changes are saved to the campus database.' : `Add the details to create a new ${definition.title.toLowerCase()}.`}
          </p>
        </div>
      </div>

      {loading ? <LoadingState label={`Loading ${definition.title.toLowerCase()}…`} /> : null}
      {!loading && loadError ? <ErrorState message={loadError} onRetry={retryLoad} /> : null}
      {!loading && !loadError ? (
        <form className="content-card record-form" onSubmit={handleSubmit}>
          <div className="form-section-heading">
            <span className="form-section-icon"><Icon name={entity === 'courses' ? 'book' : entity === 'students' ? 'user' : 'graduation'} size={19} /></span>
            <div><h3>{definition.title} details</h3><p>Fields marked with an asterisk are required.</p></div>
          </div>
          <div className="form-grid">
            {fields.map((field) => fieldComponent(field, values[field.name], updateField))}
          </div>
          {error ? <div className="form-alert" role="alert">{error}</div> : null}
          <div className="form-footer">
            <span className="form-footer-note"><Icon name="shield" size={15} /> Only permitted fields are sent to the server.</span>
            <div className="form-actions">
              <Button to={backPath} variant="secondary">Cancel</Button>
              <Button type="submit" loading={saving}>{editing ? 'Save changes' : `Create ${definition.title.toLowerCase()}`}</Button>
            </div>
          </div>
        </form>
      ) : null}
    </div>
  )
}
