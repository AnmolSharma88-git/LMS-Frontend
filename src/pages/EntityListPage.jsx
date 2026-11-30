import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/apiConfig.js'
import * as courseApi from '../api/courseApi.js'
import * as facultyApi from '../api/facultyApi.js'
import * as studentApi from '../api/studentApi.js'
import Button from '../components/Button.jsx'
import { EmptyState, ErrorState, LoadingState } from '../components/Feedback.jsx'
import { Icon } from '../components/Icon.jsx'
import Modal from '../components/Modal.jsx'
import Table from '../components/Table.jsx'
import { useAuth } from '../context/useAuth.js'

const resourceInfo = {
  courses: {
    title: 'Course library',
    description: 'Find the right course and keep your learning catalogue organized.',
    singular: 'course',
    plural: 'courses',
    load: courseApi.getCourses,
    remove: courseApi.deleteCourse,
    fields: ['courseName', 'courseCode', 'department'],
  },
  students: {
    title: 'Student directory',
    description: 'A clear view of the learners in your campus community.',
    singular: 'student',
    plural: 'students',
    load: studentApi.getStudents,
    remove: studentApi.deleteStudent,
    fields: ['name', 'email', 'department'],
  },
  faculty: {
    title: 'Faculty directory',
    description: 'Meet the educators and specialists who make learning happen.',
    singular: 'faculty member',
    plural: 'faculty',
    load: facultyApi.getFaculty,
    remove: facultyApi.deleteFaculty,
    fields: ['name', 'email', 'department'],
  },
}

function getListPath(entity, role) {
  if (entity === 'courses') return role === 'admin' ? '/admin/courses' : '/faculty/courses'
  if (entity === 'students') return role === 'admin' ? '/admin/students' : '/faculty/students'
  return '/admin/faculty'
}

function getDetailPath(entity, record, role) {
  if (entity === 'courses') {
    return role === 'admin'
      ? `/admin/courses/${record._id}`
      : role === 'faculty'
        ? `/faculty/courses/${record._id}`
        : `/student/courses/${record._id}`
  }
  return null
}

export default function EntityListPage({ entity }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const info = resourceInfo[entity]
  const [records, setRecords] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const canCreate =
    (entity === 'courses' || entity === 'students') &&
    ['admin', 'faculty'].includes(user.role)
      ? true
      : entity === 'faculty' && user.role === 'admin'
  const canEdit = user.role === 'admin' || (user.role === 'faculty' && entity !== 'faculty')
  const canDelete = user.role === 'admin' || (user.role === 'faculty' && entity !== 'faculty')

  useEffect(() => {
    let active = true
    info.load()
      .then((result) => {
        if (active) setRecords(result)
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError, `Could not load ${info.plural}.`))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [info])

  async function retryRecords() {
    setLoading(true)
    setError('')
    try {
      setRecords(await info.load())
    } catch (requestError) {
      setError(getErrorMessage(requestError, `Could not load ${info.plural}.`))
    } finally {
      setLoading(false)
    }
  }

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return records
    return records.filter((record) =>
      info.fields.some((field) => String(record[field] || '').toLowerCase().includes(query)),
    )
  }, [records, search, info])
  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(filteredRecords.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const visibleRecords = useMemo(
    () => filteredRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [filteredRecords, currentPage],
  )

  const columns = useMemo(() => {
    if (entity === 'courses') {
      return [
        {
          key: 'courseName',
          label: 'Course',
          render: (course) => (
            <Link className="table-course-link" to={getDetailPath(entity, course, user.role)}>
              <span className="course-code-avatar">{course.courseCode?.slice(0, 2) || 'CS'}</span>
              <span><strong>{course.courseName}</strong><small>{course.courseCode}</small></span>
            </Link>
          ),
        },
        { key: 'department', label: 'Department', render: (row) => row.department || '—' },
        { key: 'semester', label: 'Semester', render: (row) => <span className="semester-tag">Semester {row.semester || '—'}</span> },
        { key: 'description', label: 'About', render: (row) => <span className="table-description">{row.description || 'Course details coming soon'}</span> },
      ]
    }
    if (entity === 'students') {
      return [
        {
          key: 'name',
          label: 'Student',
          render: (student) => (
            <div className="table-person">
              <span className="avatar avatar--table">{student.name?.slice(0, 1)}</span>
              <span><strong>{student.name}</strong><small>{student.email}</small></span>
            </div>
          ),
        },
        { key: 'enrollementNumber', label: 'Student ID', render: (row) => row.enrollementNumber || '—' },
        { key: 'department', label: 'Department', render: (row) => row.department || '—' },
        { key: 'semester', label: 'Semester', render: (row) => <span className="semester-tag">Semester {row.semester || '—'}</span> },
        { key: 'status', label: 'Status', render: (row) => <span className={`status-pill status-pill--${row.status || 'active'}`}>{row.status || 'Active'}</span> },
      ]
    }
    return [
      {
        key: 'name',
        label: 'Faculty member',
        render: (member) => (
          <div className="table-person">
            <span className="avatar avatar--table avatar--faculty">{member.name?.slice(0, 1)}</span>
            <span><strong>{member.name}</strong><small>{member.email}</small></span>
          </div>
        ),
      },
      { key: 'employeeId', label: 'Employee ID', render: (row) => row.employeeId || '—' },
      { key: 'specialization', label: 'Specialization', render: (row) => row.specialization || '—' },
      { key: 'department', label: 'Department', render: (row) => row.department || '—' },
    ]
  }, [entity, user.role])

  async function confirmDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    setError('')
    try {
      await info.remove(pendingDelete._id)
      setRecords((current) => current.filter((record) => record._id !== pendingDelete._id))
      setPendingDelete(null)
    } catch (requestError) {
      setError(getErrorMessage(requestError, `Could not delete this ${info.singular}.`))
      setPendingDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  function editRecord(record) {
    navigate(`${getListPath(entity, user.role)}/${record._id}/edit`, { state: { from: location.pathname } })
  }

  const actions = (record) => {
    if (!canEdit && !canDelete) return null
    return (
      <div className="row-actions">
        {canEdit ? (
          <button
            type="button"
            className="icon-button row-action-button"
            aria-label={`Edit ${record.name || record.courseName}`}
            onClick={() => editRecord(record)}
          >
            <Icon name="edit" size={16} />
          </button>
        ) : null}
        {canDelete && record._id !== user._id ? (
          <button
            type="button"
            className="icon-button row-action-button row-action-button--danger"
            aria-label={`Delete ${record.name || record.courseName}`}
            onClick={() => setPendingDelete(record)}
          >
            <Icon name="trash" size={16} />
          </button>
        ) : null}
      </div>
    )
  }

  return (
    <div className="page-stack">
      <div className="page-heading-row">
        <div>
          <span className="section-kicker">Campus directory</span>
          <h2 className="page-title">{info.title}</h2>
          <p className="page-description">{info.description}</p>
        </div>
        {canCreate ? (
          <Button to={`${getListPath(entity, user.role)}/new`} icon="plus">
            Add {info.singular}
          </Button>
        ) : null}
      </div>

      <section className="content-card list-card">
        <div className="list-toolbar">
          <div className="list-count">
            <strong>{records.length}</strong>
            <span>{info.plural} in your workspace</span>
          </div>
          <label className="search-field">
            <Icon name="search" size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setPage(1)
              }}
              placeholder={`Search ${info.plural.toLowerCase()}...`}
              aria-label={`Search ${info.plural}`}
            />
          </label>
        </div>
        {error ? <div className="list-error"><ErrorState message={error} onRetry={retryRecords} /></div> : null}
        {loading ? <LoadingState label={`Loading ${info.plural}…`} /> : (
          <Table
            columns={columns}
            rows={visibleRecords}
            actions={canEdit || canDelete ? actions : undefined}
            emptyState={(
              <EmptyState
                title={search ? 'No matching records' : `No ${info.plural} yet`}
                description={search ? 'Try another name, email, or department.' : `Add your first ${info.singular} to get started.`}
                action={!search && canCreate ? (
                  <Button to={`${getListPath(entity, user.role)}/new`} size="small" icon="plus">
                    Add {info.singular}
                  </Button>
                ) : null}
              />
            )}
          />
        )}
        {!loading && filteredRecords.length > pageSize ? (
          <div className="pagination">
            <span>
              Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredRecords.length)} of {filteredRecords.length}
            </span>
            <div className="pagination-actions">
              <Button
                variant="secondary"
                size="small"
                icon="arrowLeft"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                Previous
              </Button>
              <span className="pagination-page">{currentPage} / {pageCount}</span>
              <Button
                variant="secondary"
                size="small"
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                Next <Icon name="arrow" size={14} />
              </Button>
            </div>
          </div>
        ) : null}
      </section>

      <Modal
        open={Boolean(pendingDelete)}
        title={`Delete ${info.singular}?`}
        description={`This will permanently remove ${pendingDelete?.name || pendingDelete?.courseName || 'this record'} from the system. This action cannot be undone.`}
        confirmLabel="Delete record"
        danger
        loading={deleting}
        onClose={() => setPendingDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
