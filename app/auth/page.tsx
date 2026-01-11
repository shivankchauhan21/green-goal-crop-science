'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Phone } from 'lucide-react'
import { useAppDispatch } from '@/lib/store/hooks'
import { login } from '@/lib/store/slices/authSlice'
import { useTranslation } from '@/lib/translations'

export default function LoginPage() {
  const { t } = useTranslation()
  const [phone, setPhone] = useState('')
  const [showOtp, setShowOtp] = useState(false)
  const [otp, setOtp] = useState('')
  const router = useRouter()
  const dispatch = useAppDispatch()

  const labels = {
    title: t.auth.title,
    subtitle: t.auth.subtitle,
    loginWithMobile: t.auth.loginWithMobile,
    mobileNumber: t.auth.mobileNumber,
    enterMobile: t.auth.enterMobile,
    sendOtp: t.auth.sendOtp,
    enterOtp: t.auth.enterOtp,
    otpSentTo: t.auth.otpSentTo,
    enterOtpPlaceholder: t.auth.enterOtpPlaceholder,
    verifyOtp: t.auth.verifyOtp,
    changeNumber: t.auth.changeNumber,
    demoCredentials: t.auth.demoCredentials
  }

  const handleSendOtp = () => {
    if (phone.length === 10) {
      setShowOtp(true)
    }
  }

  const handleVerifyOtp = () => {
    if (otp === '1234') {
      // Mock role assignment based on phone number
      const role = phone.endsWith('0') ? 'superadmin' : phone.endsWith('1') ? 'admin' : 'user'
      
      dispatch(login({ 
        userRole: role, 
        userPhone: phone,
        userName: `User ${phone.slice(-4)}` // Mock username
      }))
      
      router.push('/dashboard')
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
          {!showOtp ? (
            <>
              <h2 className="text-xl font-semibold mb-6">{labels.loginWithMobile}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {labels.mobileNumber}
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={labels.enterMobile}
                      className="input-field pl-10"
                      maxLength={10}
                    />
                  </div>
                </div>
                <button
                  onClick={handleSendOtp}
                  disabled={phone.length !== 10}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {labels.sendOtp}
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold mb-6">{labels.enterOtp}</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {labels.otpSentTo} +91 {phone}
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder={labels.enterOtpPlaceholder}
                    className="input-field text-center text-2xl tracking-widest"
                    maxLength={4}
                  />
                </div>
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 4}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {labels.verifyOtp}
                </button>
                <button
                  onClick={() => setShowOtp(false)}
                  className="btn-secondary w-full"
                >
                  {labels.changeNumber}
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>{labels.demoCredentials}:</p>
          <p>Superadmin: 0000000000 | Admin: 1111111111 | User: 2222222222</p>
          <p>OTP: 1234</p>
        </div>
      </div>
    </div>
  )
}