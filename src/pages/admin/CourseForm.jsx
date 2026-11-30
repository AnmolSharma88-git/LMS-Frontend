import { useLocation } from 'react-router-dom'
import EntityFormPage from '../EntityFormPage.jsx'

export default function CourseForm() {
  const location = useLocation()
  return <EntityFormPage key={location.pathname} entity="courses" />
}