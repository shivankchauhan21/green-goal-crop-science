'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Phone } from 'lucide-react'

export default function LoginPage() {
  const [phone, setPhone] = useState('')
  const [showOtp, setShowOtp] = useState(false)
  const [otp, setOtp] = useState('')
  const router = useRouter()

  const handleSendOtp = () => {
    if (phone.length === 10) {
      setShowOtp(true)
    }
  }

  const handleVerifyOtp = () => {
    if (otp === '1234') {
      // Mock role assignment based on phone number
      const role = phone.endsWith('0') ? 'superadmin' : phone.endsWith('1') ? 'admin' : 'user'
      localStorage.setItem('userRole', role)
      localStorage.setItem('userPhone', phone)
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Green Goal Crop Science</h1>
          <p className="text-gray-600">B2B Pesticide Marketplace</p>
        </div>

        <div className="card">
          {!showOtp ? (
            <>
              <h2 className="text-xl font-semibold mb-6">Login with Mobile</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter 10-digit mobile number"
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
                  Send OTP
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold mb-6">Enter OTP</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    OTP sent to +91 {phone}
                  </label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="Enter 4-digit OTP"
                    className="input-field text-center text-2xl tracking-widest"
                    maxLength={4}
                  />
                </div>
                <button
                  onClick={handleVerifyOtp}
                  disabled={otp.length !== 4}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  Verify OTP
                </button>
                <button
                  onClick={() => setShowOtp(false)}
                  className="btn-secondary w-full"
                >
                  Change Number
                </button>
              </div>
            </>
          )}
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">
          <p>Demo credentials:</p>
          <p>Superadmin: 9876543210 | Admin: 9876543211 | User: 9876543212</p>
          <p>OTP: 1234</p>
        </div>
      </div>
    </div>
  )
}