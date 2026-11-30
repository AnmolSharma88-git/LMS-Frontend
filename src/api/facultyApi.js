import axiosInstance from './axiosInstance.js'

export async function getFaculty() {
  const response = await axiosInstance.get('/faculty/manage')
  return response.data
}

export async function getPublicFaculty() {
  const response = await axiosInstance.get('/faculty')
  return response.data
}

export async function getFacultyMember(id) {
  const response = await axiosInstance.get(`/faculty/manage/${id}`)
  return response.data
}

export async function getPublicFacultyMember(id) {
  const response = await axiosInstance.get(`/faculty/${id}`)
  return response.data
}

export async function createFaculty(values) {
  const response = await axiosInstance.post('/faculty', values)
  return response.data.faculty
}

export async function updateFaculty(id, values) {
  const response = await axiosInstance.put(`/faculty/${id}`, values)
  return response.data.faculty
}

export async function updateMyFacultyProfile(values) {
  const response = await axiosInstance.put('/faculty/me', values)
  return response.data.faculty
}

export async function deleteFaculty(id) {
  await axiosInstance.delete(`/faculty/${id}`)
}