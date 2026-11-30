import axiosInstance from './axiosInstance.js'

export async function getStudents() {
  const response = await axiosInstance.get('/students')
  return response.data
}

export async function getStudent(id) {
  const response = await axiosInstance.get(`/students/${id}`)
  return response.data
}

export async function createStudent(values) {
  const response = await axiosInstance.post('/students', values)
  return response.data.student
}

export async function updateStudent(id, values) {
  const response = await axiosInstance.put(`/students/${id}`, values)
  return response.data.student
}

export async function updateMyStudentProfile(values) {
  const response = await axiosInstance.put('/students/me', values)
  return response.data.student
}

export async function deleteStudent(id) {
  await axiosInstance.delete(`/students/${id}`)
}