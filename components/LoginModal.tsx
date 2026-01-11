'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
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
  const [otp, setOtp] = useState('')
  const [step, setStep] = useState<'phone' | 'otp'>('phone')
  const [isLoading, setIsLoading] = useState(false)

  const labels = {
    loginRequired: t.auth.loginRequired,
    loginToContinue: t.auth.loginToContinue,
    phoneNumber: t.auth.phoneNumber,
    enterPhone: t.auth.enterPhone,
    sendOtp: t.auth.sendOtp,
    enterOtp: t.auth.enterOtp,
    otpSentTo: t.auth.otpSentTo,
    verify: t.auth.verify,
    resendOtp: t.auth.resendOtp,
    cancel: t.common.cancel
  }

  const handleSendOtp = async () => {
    if (phone.length !== 10) return
    
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    setStep('otp')
    setIsLoading(false)
  }

  const handleVerifyOtp = async () => {
    if (otp !== '1234') return
    
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // Determine role based on phone number
    let userRole = 'user'
    if (phone === '0000000000') userRole = 'superadmin'
    else if (phone === '1111111111') userRole = 'admin'
    else if (phone === '2222222222') userRole = 'user'
    
    // Dispatch login action to Redux store
    dispatch(login({ 
      userRole, 
      userPhone: phone,
      userName: `User ${phone.slice(-4)}` // Mock username
    }))
    
    setIsLoading(false)
    onLoginSuccess(userRole)
    handleClose()
  }

  const handleClose = () => {
    setPhone('')
    setOtp('')
    setStep('phone')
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

        {step === 'phone' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {labels.phoneNumber}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder={labels.enterPhone}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                {labels.cancel}
              </button>
              <button
                onClick={handleSendOtp}
                disabled={phone.length !== 10 || isLoading}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? '...' : labels.sendOtp}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {labels.enterOtp}
              </label>
              <p className="text-sm text-gray-600 mb-2">
                {labels.otpSentTo} +91 {phone}
              </p>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="1234"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-center text-lg tracking-widest"
                maxLength={4}
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setStep('phone')}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={handleVerifyOtp}
                disabled={otp.length !== 4 || isLoading}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? '...' : labels.verify}
              </button>
            </div>
            <button
              onClick={() => setStep('phone')}
              className="w-full text-sm text-primary-600 hover:text-primary-700"
            >
              {labels.resendOtp}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}