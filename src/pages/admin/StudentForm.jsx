import { useLocation } from 'react-router-dom'
import EntityFormPage from '../EntityFormPage.jsx'

export default function StudentForm() {
  const location = useLocation()
  return <EntityFormPage key={location.pathname} entity="students" />
}