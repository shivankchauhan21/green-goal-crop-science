'use client'

import { useState } from 'react'
import { X, Phone, Lock, Eye, EyeOff } from 'lucide-react'
import { useTranslation } from '@/lib/translations'
import { useAppDispatch } from '@/lib/store/hooks'
import { login } from '@/lib/store/slices/authSlice'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  onLoginSuccess: (userRole: string) => void
}

export function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const labels = {
    loginRequired: t.auth.loginRequired,
    loginToContinue: t.auth.loginToContinue,
    phoneNumber: t.auth.phoneNumber,
    enterPhone: t.auth.enterPhone,
    password: 'Password',
    enterPassword: 'Enter password',
    login: t.auth.login,
    cancel: t.common.cancel
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (phone.length !== 10 || password.length < 6) return
    
    setIsLoading(true)
    setError('')
    
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          phone: `+91${phone}`,
          password
        })
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error)
        return
      }

      // Store tokens
      localStorage.setItem('accessToken', data.data.accessToken)
      localStorage.setItem('refreshToken', data.data.refreshToken)
      
      dispatch(login({
        userRole: data.data.user.role,
        userPhone: data.data.user.phone,
        userName: data.data.user.name,
        accessToken: data.data.accessToken
      }))
      
      if (data.data.user.role === 'user') {
        onLoginSuccess(data.data.user.role)
      } else {
        onLoginSuccess(data.data.user.role)
      }
      handleClose()
    } catch (error) {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    setPhone('')
    setPassword('')
    setError('')
    setShowPassword(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">{labels.loginRequired}</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-gray-600 mb-6">{labels.loginToContinue}</p>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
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
                className="w-full pl-20 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              {labels.cancel}
            </button>
            <button
              type="submit"
              disabled={phone.length !== 10 || password.length < 6 || isLoading}
              className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Please wait...' : labels.login}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}