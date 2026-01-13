'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Phone, Lock, User, Eye, EyeOff } from 'lucide-react'
import { useAppDispatch } from '@/lib/store/hooks'
import { login } from '@/lib/store/slices/authSlice'
import { useTranslation } from '@/lib/translations'

export default function AuthPage() {
  const { t } = useTranslation()
  const [isLogin, setIsLogin] = useState(true)
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const dispatch = useAppDispatch()

  const labels = {
    title: t.auth.title,
    subtitle: t.auth.subtitle,
    login: t.auth.login,
    register: 'Register',
    name: 'Name',
    enterName: 'Enter your name',
    phoneNumber: t.auth.phoneNumber,
    enterPhone: t.auth.enterPhone,
    password: 'Password',
    enterPassword: 'Enter password',
    loginAccount: 'Login to your account',
    createAccount: 'Create new account',
    alreadyHaveAccount: 'Already have an account?',
    dontHaveAccount: "Don't have an account?",
    signUp: 'Sign up'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isLogin ? 'login' : 'register',
          phone: `+91${phone}`,
          password,
          ...(isLogin ? {} : { name })
        })
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error)
        return
      }

      if (isLogin) {
        // Store tokens
        localStorage.setItem('accessToken', data.data.accessToken)
        localStorage.setItem('refreshToken', data.data.refreshToken)
        
        dispatch(login({
          userRole: data.data.user.role,
          userPhone: data.data.user.phone,
          userName: data.data.user.name
        }))
        
        // Redirect based on role
        if (data.data.user.role === 'user') {
          router.push('/')
        } else if (data.data.user.role === 'admin') {
          router.push('/dashboard/admin')
        } else if (data.data.user.role === 'superadmin') {
          router.push('/dashboard/superadmin')
        }
      } else {
        // Registration successful, switch to login
        setIsLogin(true)
        setError('')
        alert('Registration successful! Please login.')
      }
    } catch (error) {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{labels.title}</h1>
          <p className="text-gray-600">{labels.subtitle}</p>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-6">
            {isLogin ? labels.loginAccount : labels.createAccount}
          </h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {labels.name}
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={labels.enterName}
                    className="input-field pl-10"
                    required
                  />
                </div>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {labels.phoneNumber}
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <div className="absolute left-10 top-2.5 text-gray-500">+91</div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="input-field pl-20"
                  maxLength={10}
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {labels.password}
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={labels.enterPassword}
                  className="input-field pl-10 pr-10"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading || phone.length !== 10 || password.length < 6 || (!isLogin && !name.trim())}
              className="btn-primary w-full disabled:opacity-50"
            >
              {loading ? 'Please wait...' : (isLogin ? labels.login : labels.register)}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              {isLogin ? labels.dontHaveAccount : labels.alreadyHaveAccount}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin)
                  setError('')
                  setPassword('')
                  setName('')
                }}
                className="ml-1 text-green-600 hover:text-green-500 font-medium"
              >
                {isLogin ? labels.signUp : labels.login}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}