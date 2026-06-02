import axiosInstance from './axiosInstance'

// JSONPlaceholder endpoint: /users
// All mutations are simulated — the API accepts them but doesn't persist changes.

export const getUsers = async () => {
  const { data } = await axiosInstance.get('/users')
  return data
}

export const getUserById = async (id) => {
  const { data } = await axiosInstance.get(`/users/${id}`)
  return data
}

export const createUser = async (newUser) => {
  const { data } = await axiosInstance.post('/users', newUser)
  return data
}

export const updateUser = async ({ id, ...updates }) => {
  const { data } = await axiosInstance.put(`/users/${id}`, updates)
  return data
}

export const deleteUser = async (id) => {
  await axiosInstance.delete(`/users/${id}`)
  return id
}
