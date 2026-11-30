import { useLocation } from 'react-router-dom'
import EntityFormPage from '../EntityFormPage.jsx'

export default function FacultyForm() {
  const location = useLocation()
  return <EntityFormPage key={location.pathname} entity="faculty" />
}