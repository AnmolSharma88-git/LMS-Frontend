import axiosInstance from './axiosInstance.js'

export async function getCourses() {
  const response = await axiosInstance.get('/courses')
  return response.data
}

export async function getCourse(id) {
  const response = await axiosInstance.get(`/courses/${id}`)
  return response.data
}

export async function createCourse(values) {
  const response = await axiosInstance.post('/courses', values)
  return response.data.courses
}

export async function updateCourse(id, values) {
  const response = await axiosInstance.put(`/courses/${id}`, values)
  return response.data.course
}

export async function deleteCourse(id) {
  await axiosInstance.delete(`/courses/${id}`)
}