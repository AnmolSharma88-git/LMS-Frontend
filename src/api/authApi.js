import axiosInstance from './axiosInstance.js'

export async function login(credentials) {
  const response = await axiosInstance.post('/auth/login', credentials)
  if (!response.data.user) {
    throw new Error('The server did not return the signed-in user.')
  }

  const profileResponse = await axiosInstance.get('/auth/me')
  if (!profileResponse.data.user) {
    throw new Error('The server did not return the signed-in user profile.')
  }
  return profileResponse.data.user
}

export async function changeOwnPassword(values) {
  const response = await axiosInstance.post('/auth/change-password', values)
  return response.data
}

export async function getCurrentUser() {
  const response = await axiosInstance.get('/auth/me')
  return response.data.user
}

export async function logout() {
  const response = await axiosInstance.post('/auth/logout')
  return response.data
}