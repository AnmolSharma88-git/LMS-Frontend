import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import { PageLoader } from './components/Feedback.jsx'
import PrivateRoute from './components/PrivateRoute.jsx'

const Login = lazy(() => import('./pages/Login.jsx'))
const PublicLayout = lazy(() => import('./components/PublicLayout.jsx'))
const PublicHome = lazy(() => import('./pages/PublicHome.jsx'))
const PublicCourses = lazy(() => import('./pages/PublicCourses.jsx'))
const PublicCourseDetails = lazy(() => import('./pages/PublicCourseDetails.jsx'))
const PublicFaculty = lazy(() => import('./pages/PublicFaculty.jsx'))
const PublicFacultyDetails = lazy(() => import('./pages/PublicFacultyDetails.jsx'))
const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const StudentList = lazy(() => import('./pages/admin/StudentList.jsx'))
const StudentForm = lazy(() => import('./pages/admin/StudentForm.jsx'))
const FacultyList = lazy(() => import('./pages/admin/FacultyList.jsx'))
const FacultyForm = lazy(() => import('./pages/admin/FacultyForm.jsx'))
const CourseList = lazy(() => import('./pages/admin/CourseList.jsx'))
const CourseForm = lazy(() => import('./pages/admin/CourseForm.jsx'))
const CourseDetails = lazy(() => import('./pages/CourseDetailsPage.jsx'))
const FacultyCourses = lazy(() => import('./pages/faculty/MyCourses.jsx'))
const FacultyCourseDetails = lazy(() => import('./pages/faculty/CourseDetails.jsx'))
const StudentCourses = lazy(() => import('./pages/student/MyCourses.jsx'))
const StudentCourseDetails = lazy(() => import('./pages/student/CourseDetails.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PublicHome />} />
          <Route path="/courses" element={<PublicCourses />} />
          <Route path="/courses/:id" element={<PublicCourseDetails />} />
          <Route path="/faculty" element={<PublicFaculty />} />
          <Route path="/faculty/:id" element={<PublicFacultyDetails />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route element={<PrivateRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />

            <Route element={<PrivateRoute roles={['admin']} />}>
              <Route path="/admin/courses" element={<CourseList />} />
              <Route path="/admin/courses/new" element={<CourseForm />} />
              <Route path="/admin/courses/:id" element={<CourseDetails />} />
              <Route path="/admin/courses/:id/edit" element={<CourseForm />} />
              <Route path="/admin/students" element={<StudentList />} />
              <Route path="/admin/students/new" element={<StudentForm />} />
              <Route path="/admin/students/:id/edit" element={<StudentForm />} />
              <Route path="/admin/faculty" element={<FacultyList />} />
              <Route path="/admin/faculty/new" element={<FacultyForm />} />
              <Route path="/admin/faculty/:id/edit" element={<FacultyForm />} />
            </Route>

            <Route element={<PrivateRoute roles={['faculty']} />}>
              <Route path="/faculty/courses" element={<FacultyCourses />} />
              <Route path="/faculty/courses/:id" element={<FacultyCourseDetails />} />
              <Route path="/faculty/courses/new" element={<CourseForm />} />
              <Route path="/faculty/courses/:id/edit" element={<CourseForm />} />
              <Route path="/faculty/students" element={<StudentList />} />
              <Route path="/faculty/students/new" element={<StudentForm />} />
              <Route path="/faculty/students/:id/edit" element={<StudentForm />} />
            </Route>

            <Route element={<PrivateRoute roles={['student']} />}>
              <Route path="/student/courses" element={<StudentCourses />} />
              <Route path="/student/courses/:id" element={<StudentCourseDetails />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
