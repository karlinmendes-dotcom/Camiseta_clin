import { createContext, useContext, useReducer, useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../../convex/_generated/api'
import { DEMO_USER } from '../config/constants'

const AuthContext = createContext()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true, error: null }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        error: null,
      }
    case 'LOGIN_FAILURE':
      return { ...state, loading: false, error: action.payload }
    case 'LOGOUT':
      return { ...state, user: null, token: null }
    case 'CLEAR_ERROR':
      return { ...state, error: null }
    case 'UPDATE_USER':
      return { ...state, user: action.payload }
    default:
      return state
  }
}

const readStoredSession = () => {
  try {
    return {
      user: JSON.parse(localStorage.getItem('user') || 'null'),
      token: localStorage.getItem('token') || null,
    }
  } catch {
    return { user: null, token: null }
  }
}

export const AuthProvider = ({ children }) => {
  const initial = readStoredSession()
  // Demo mode: when there is no signed-in user, everyone is the shared visitor
  // (DEMO_USER) so the whole site is accessible without logging in.
  const [state, dispatch] = useReducer(authReducer, {
    user: initial.user ?? DEMO_USER,
    token: initial.token,
    loading: false,
    error: null,
  })
  const [isAuthReady, setIsAuthReady] = useState(false)

  const registerMutation = useMutation(api.auth.register)
  const loginMutation = useMutation(api.auth.login)
  const adminLoginMutation = useMutation(api.auth.adminLogin)
  const logoutMutation = useMutation(api.auth.logout)
  const ensureDemoMutation = useMutation(api.demo.ensure)

  // Demo mode: make sure the shared demo user exists so protected queries
  // resolve against a real document (creates it once, per database).
  useEffect(() => {
    if (!state.token) {
      ensureDemoMutation().catch(() => {})
    }
  }, [state.token, ensureDemoMutation])

  // Verify the stored token against Convex on load and whenever it changes.
  const session = useQuery(
    api.auth.getSession,
    state.token ? { token: state.token } : 'skip'
  )

  useEffect(() => {
    if (!state.token) {
      // Demo mode: the shared visitor is already set as the initial user and
      // restored on logout — nothing else to do here.
      setIsAuthReady(true)
      return
    }
    if (session === undefined) return // query still loading
    setIsAuthReady(true)
    if (session && session.user) {
      localStorage.setItem('user', JSON.stringify(session.user))
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user: session.user, token: state.token } })
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      dispatch({ type: 'LOGOUT' })
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user: DEMO_USER, token: null } })
    }
  }, [state.token, session])

  const login = async (email, password, isAdmin = false) => {
    dispatch({ type: 'LOGIN_START' })
    try {
      const fn = isAdmin ? adminLoginMutation : loginMutation
      const result = await fn({ email, password })
      localStorage.setItem('token', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user: result.user, token: result.token } })
      toast.success(isAdmin ? 'Acesso de admin concedido' : 'Login realizado com sucesso!')
      return result.user
    } catch (err) {
      const message = err?.data?.message || 'Falha no login'
      dispatch({ type: 'LOGIN_FAILURE', payload: message })
      toast.error(message)
      throw err
    }
  }

  const register = async (name, email, password) => {
    dispatch({ type: 'LOGIN_START' })
    try {
      const result = await registerMutation({ name, email, password })
      localStorage.setItem('token', result.token)
      localStorage.setItem('user', JSON.stringify(result.user))
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user: result.user, token: result.token } })
      toast.success('Cadastro realizado com sucesso!')
      return result.user
    } catch (err) {
      const message = err?.data?.message || 'Falha no cadastro'
      dispatch({ type: 'LOGIN_FAILURE', payload: message })
      toast.error(message)
      throw err
    }
  }

  const logout = async () => {
    try {
      if (state.token) await logoutMutation({ token: state.token })
    } catch {
      // best effort — session token will expire anyway
    }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    dispatch({ type: 'LOGOUT' })
    dispatch({ type: 'LOGIN_SUCCESS', payload: { user: DEMO_USER, token: null } })
    toast.success('Sessão encerrada — modo demonstração ativo')
  }

  const clearError = () => dispatch({ type: 'CLEAR_ERROR' })

  const updateUser = (userData) => {
    dispatch({ type: 'UPDATE_USER', payload: userData })
    localStorage.setItem('user', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        clearError,
        updateUser,
        isAuthReady,
        isDemo: !state.token,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
