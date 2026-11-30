import { useCallback, useEffect, useMemo, useState } from 'react'
import { getErrorMessage } from '../api/apiConfig.js'
import { getCurrentUser, login as loginRequest, logout as logoutRequest } from '../api/authApi.js'
import { AuthContext } from './authContextValue.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const clearSession = useCallback(() => {
    setUser(null)
    setLoadError('')
  }, [])

  const loadUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser)
      setLoadError('')
    } catch (error) {
      if (error?.response?.status === 401) {
        clearSession()
      } else {
        setLoadError(getErrorMessage(error, 'Could not restore your session.'))
      }
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (active) {
          setUser(currentUser)
          setLoadError('')
        }
      })
      .catch((error) => {
        if (!active) return
        if (error?.response?.status === 401) {
          clearSession()
        } else {
          setLoadError(getErrorMessage(error, 'Could not restore your session.'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [clearSession])

  useEffect(() => {
    function handleExpiredSession() {
      clearSession()
    }

    window.addEventListener('campusly:auth-expired', handleExpiredSession)
    return () => window.removeEventListener('campusly:auth-expired', handleExpiredSession)
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const signedInUser = await loginRequest(credentials)
    setUser(signedInUser)
    setLoadError('')
    return signedInUser
  }, [])

  const logout = useCallback(async () => {
    await logoutRequest()
    clearSession()
  }, [clearSession])

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser)
  }, [])

  const value = useMemo(
    () => ({ user, loading, loadError, login, logout, clearSession, updateUser, retryLoadUser: loadUser }),
    [user, loading, loadError, login, logout, clearSession, updateUser, loadUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}