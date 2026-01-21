'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { User, MapPin, Phone, Mail, Edit, Package, LayoutDashboard, MapPinned } from 'lucide-react'
import { useAppSelector } from '@/lib/store/hooks'
import { useTranslation } from '@/lib/translations'
import { apiClient } from '@/lib/api-client'
import { zonesApi, Zone } from '@/lib/api/zones'

export default function ProfilePage() {
  const router = useRouter()
  const { t } = useTranslation()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [zones, setZones] = useState<Zone[]>([])
  const [selectingZone, setSelectingZone] = useState(false)
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    email: '',
    role: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      landmark: ''
    },
    zone: null as { id: string; name: string } | null,
    orderCount: 0
  })
  const [originalProfile, setOriginalProfile] = useState(profile)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth')
      return
    }
    fetchProfile()
    fetchZones()
  }, [isAuthenticated, router])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get('/users/profile')
      
      if (response.success) {
        const userData = {
          name: response.data.user.name || '',
          phone: response.data.user.phone || '',
          email: response.data.user.email || '',
          role: response.data.user.role || '',
          address: response.data.user.address || {
            street: '',
            city: '',
            state: '',
            pincode: '',
            landmark: ''
          },
          zone: response.data.user.zone || null,
          orderCount: response.data.user.orderCount || 0
        }
        setProfile(userData)
        setOriginalProfile(userData)
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchZones = async () => {
    try {
      const response = await zonesApi.getZones()
      if (response.success) {
        setZones(response.data.zones)
      }
    } catch (error) {
      console.error('Failed to fetch zones:', error)
    }
  }

  const handleZoneSelect = async (zoneId: string) => {
    try {
      setSelectingZone(true)
      const response = await zonesApi.selectZone(zoneId)
      
      if (response.success) {
        await fetchProfile()
      } else {
        alert(response.error || 'Failed to select zone')
      }
    } catch (error) {
      console.error('Failed to select zone:', error)
      alert('Failed to select zone')
    } finally {
      setSelectingZone(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const response = await apiClient.put('/users/profile', {
        name: profile.name,
        email: profile.email,
        address: profile.address
      })
      
      if (response.success) {
        setOriginalProfile(profile)
        setIsEditing(false)
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setProfile(originalProfile)
    setIsEditing(false)
  }

  const labels = {
    profile: t.profile.profileSettings,
    profileInfo: 'Profile Information',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    street: 'Street Address',
    city: 'City',
    state: 'State',
    pincode: 'PIN Code',
    landmark: 'Landmark',
    edit: t.common.edit,
    save: t.common.save,
    cancel: t.common.cancel
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900">{labels.profile}</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="card p-6 text-center">
              <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-primary-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-1">{profile.name}</h2>
              <p className="text-sm text-gray-500">{profile.phone}</p>
              
              {(userRole === 'admin' || userRole === 'superadmin') && (
                <button
                  onClick={() => router.push(userRole === 'superadmin' ? '/dashboard/superadmin' : '/dashboard/admin')}
                  className="mt-4 w-full btn-primary flex items-center justify-center space-x-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Go to Dashboard</span>
                </button>
              )}
              
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <Package className="w-4 h-4" />
                    <span>{profile.orderCount} Orders</span>
                    <button
                      onClick={() => router.push('/orders')}
                      className="text-primary-600 hover:text-primary-700 font-medium"
                    >
                      View All
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between p-6 border-b">
                <h3 className="text-lg font-semibold">{labels.profileInfo}</h3>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn-secondary flex items-center space-x-2"
                  >
                    <Edit className="w-4 h-4" />
                    <span>{labels.edit}</span>
                  </button>
                )}
              </div>
              <div className="p-6 space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  {/* Zone Selection - Only for users */}
                  {profile.role === 'user' && (
                    <div className="pb-4 border-b">
                      <label className="block text-sm font-medium text-gray-500 mb-1 flex items-center space-x-2">
                        <MapPinned className="w-4 h-4" />
                        <span>Zone</span>
                      </label>
                      {profile.zone ? (
                        <div className="bg-gray-50 px-3 py-2 rounded-md border">
                          <p className="text-gray-900 font-medium">{profile.zone.name}</p>
                          <p className="text-xs text-gray-500 mt-1">Zone cannot be changed once assigned</p>
                        </div>
                      ) : (
                        <div>
                          <select
                            value=""
                            onChange={(e) => handleZoneSelect(e.target.value)}
                            disabled={selectingZone}
                            className="input-field disabled:opacity-50"
                          >
                            <option value="">Select your zone</option>
                            {zones.map(zone => (
                              <option key={zone.id} value={zone.id}>{zone.name}</option>
                            ))}
                          </select>
                          <p className="text-xs text-gray-500 mt-1">You can only select zone once</p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        {labels.name}
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile({...profile, name: e.target.value})}
                          className="input-field"
                        />
                      ) : (
                        <div className="bg-gray-50 px-3 py-2 rounded-md border">
                          <p className="text-gray-900 font-medium">{profile.name}</p>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        {labels.phone}
                      </label>
                      <div className="bg-gray-50 px-3 py-2 rounded-md border">
                        <p className="text-gray-900 font-medium flex items-center space-x-2">
                          <Phone className="w-4 h-4 text-gray-400" />
                          <span>{profile.phone}</span>
                        </p>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        {labels.email}
                      </label>
                      {isEditing ? (
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) => setProfile({...profile, email: e.target.value})}
                          className="input-field"
                          placeholder="Enter email address"
                        />
                      ) : (
                        <div className="bg-gray-50 px-3 py-2 rounded-md border">
                          <p className="text-gray-900 font-medium flex items-center space-x-2">
                            <Mail className="w-4 h-4 text-gray-400" />
                            <span>{profile.email || 'Not provided'}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="border-t pt-6">
                  <h4 className="text-md font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                    <MapPin className="w-4 h-4" />
                    <span>Address</span>
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        {labels.street}
                      </label>
                      {isEditing ? (
                        <textarea
                          value={profile.address.street}
                          onChange={(e) => setProfile({
                            ...profile,
                            address: {...profile.address, street: e.target.value}
                          })}
                          className="input-field"
                          rows={2}
                          placeholder="Enter street address"
                        />
                      ) : (
                        <div className="bg-gray-50 px-3 py-2 rounded-md border min-h-[44px] flex items-center">
                          <p className="text-gray-900 font-medium">{profile.address.street || 'Not provided'}</p>
                        </div>
                      )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          {labels.city}
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profile.address.city}
                            onChange={(e) => setProfile({
                              ...profile,
                              address: {...profile.address, city: e.target.value}
                            })}
                            className="input-field"
                            placeholder="City"
                          />
                        ) : (
                          <div className="bg-gray-50 px-3 py-2 rounded-md border">
                            <p className="text-gray-900 font-medium">{profile.address.city || 'Not provided'}</p>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          {labels.state}
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profile.address.state}
                            onChange={(e) => setProfile({
                              ...profile,
                              address: {...profile.address, state: e.target.value}
                            })}
                            className="input-field"
                            placeholder="State"
                          />
                        ) : (
                          <div className="bg-gray-50 px-3 py-2 rounded-md border">
                            <p className="text-gray-900 font-medium">{profile.address.state || 'Not provided'}</p>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">
                          {labels.pincode}
                        </label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profile.address.pincode}
                            onChange={(e) => setProfile({
                              ...profile,
                              address: {...profile.address, pincode: e.target.value}
                            })}
                            className="input-field"
                            placeholder="PIN Code"
                          />
                        ) : (
                          <div className="bg-gray-50 px-3 py-2 rounded-md border">
                            <p className="text-gray-900 font-medium">{profile.address.pincode || 'Not provided'}</p>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-500 mb-1">
                        {labels.landmark}
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          value={profile.address.landmark}
                          onChange={(e) => setProfile({
                            ...profile,
                            address: {...profile.address, landmark: e.target.value}
                          })}
                          className="input-field"
                          placeholder="Nearby landmark"
                        />
                      ) : (
                        <div className="bg-gray-50 px-3 py-2 rounded-md border">
                          <p className="text-gray-900 font-medium">{profile.address.landmark || 'Not provided'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <div className="flex space-x-4 pt-4 border-t">
                    <button 
                      onClick={handleSave} 
                      disabled={saving}
                      className="btn-primary disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : labels.save}
                    </button>
                    <button 
                      onClick={handleCancel}
                      disabled={saving}
                      className="btn-secondary disabled:opacity-50"
                    >
                      {labels.cancel}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}