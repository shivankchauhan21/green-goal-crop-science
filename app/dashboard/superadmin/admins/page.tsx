'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Pagination } from '@/components/Pagination'
import { LoadingSpinner, TableLoadingSkeleton } from '@/components/LoadingSpinner'
import { Users, Edit, Trash2, Search, Phone } from 'lucide-react'
import { useAppSelector } from '@/lib/store/hooks'
import { Admin, Zone } from '../types'
import { fetchZones, getAuthHeaders } from '../utils'

export default function AdminsManagement() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [admins, setAdmins] = useState<Admin[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null)
  const [selectedZoneIds, setSelectedZoneIds] = useState<string[]>([])
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: ''
  })

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    } else {
      fetchAdmins()
    }
  }, [isAuthenticated, userRole, router, page])

  const fetchAdmins = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/admins/users?role=admin&page=${page}&limit=30`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        setAdmins(data.data.users || [])
        setTotal(data.data.total || 0)
      }
    } catch (error) {
      console.error('Failed to fetch admins:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAdmin = async () => {
    const zonesData = await fetchZones()
    setZones(zonesData)
    setFormData({ name: '', phone: '', password: '' })
    setSelectedZoneIds([])
    setShowCreateModal(true)
  }

  const createAdmin = async () => {
    if (!formData.name || !formData.phone || !formData.password || selectedZoneIds.length === 0) return
    
    setLoading(true)
    try {
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          password: formData.password,
          role: 'admin',
          zoneIds: selectedZoneIds
        })
      })
      
      if (response.ok) {
        await fetchAdmins()
        setShowCreateModal(false)
        setFormData({ name: '', phone: '', password: '' })
        setSelectedZoneIds([])
      }
    } catch (error) {
      console.error('Failed to create admin:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditAdmin = async (admin: Admin) => {
    setSelectedAdmin(admin)
    setSelectedZoneIds(admin.zones?.map(z => z.id) || [])
    const zonesData = await fetchZones()
    setZones(zonesData)
    setShowEditModal(true)
  }

  const updateAdminZones = async () => {
    if (!selectedAdmin || selectedZoneIds.length === 0) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/users/${selectedAdmin.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ zoneIds: selectedZoneIds })
      })
      
      if (response.ok) {
        await fetchAdmins()
        setShowEditModal(false)
        setSelectedAdmin(null)
        setSelectedZoneIds([])
      }
    } catch (error) {
      console.error('Failed to update admin zones:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteAdmin = async () => {
    if (!selectedAdmin) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/users/${selectedAdmin.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        await fetchAdmins()
        setShowDeleteModal(false)
        setSelectedAdmin(null)
      }
    } catch (error) {
      console.error('Failed to delete admin:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         admin.phone?.includes(searchTerm)
    return matchesSearch
  })

  return (
    <DashboardLayout title="Admins Management">
      {loading && admins.length === 0 ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Admins Management</h2>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search admins by name or phone..."
              disabled
              className="pl-10 pr-4 py-2 border rounded-lg w-full bg-gray-100"
            />
          </div>
          <TableLoadingSkeleton />
        </div>
      ) : (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Admins Management</h2>
          <button
            onClick={handleCreateAdmin}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center"
          >
            <Users className="w-4 h-4 mr-2" /> Create Admin
          </button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search admins by name or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border rounded-lg w-full"
          />
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Admin</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Zones</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAdmins.map(admin => (
                <tr key={admin.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <Users className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">{admin.name}</div>
                        <div className="text-sm text-gray-500">Admin</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Phone className="w-4 h-4 mr-1" />
                      {admin.phone}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {admin.zones && admin.zones.length > 0 
                          ? admin.zones.map(zone => zone.name).join(', ') 
                          : 'No zones assigned'
                        }
                      </span>
                      <button
                        onClick={() => handleEditAdmin(admin)}
                        className="ml-2 text-blue-600 hover:text-blue-900"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(admin.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <button
                      onClick={() => {
                        setSelectedAdmin(admin)
                        setShowDeleteModal(true)
                      }}
                      className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200"
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          <Pagination
            currentPage={page}
            totalItems={total}
            itemsPerPage={30}
            onPageChange={setPage}
            itemName="admins"
          />
        </div>

        {/* Create Admin Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowCreateModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-md relative z-10">
                <h3 className="text-lg font-semibold mb-4">Create New Admin</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Admin name"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({...formData, phone: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="+919876543210"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Assign Zones * (multiple allowed)</label>
                    {zones.map(zone => (
                      <label key={zone.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedZoneIds.includes(zone.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedZoneIds([...selectedZoneIds, zone.id])
                            } else {
                              setSelectedZoneIds(selectedZoneIds.filter(id => id !== zone.id))
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{zone.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={createAdmin}
                    disabled={loading || !formData.name || !formData.phone || !formData.password || selectedZoneIds.length === 0}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Create Admin'}
                  </button>
                  <button
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit Admin Zones Modal */}
        {showEditModal && selectedAdmin && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowEditModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-md relative z-10">
                <h3 className="text-lg font-semibold mb-4">Edit Admin Zones</h3>
                <p className="text-sm text-gray-600 mb-4">Admin: {selectedAdmin.name}</p>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Select Zones (multiple allowed)</label>
                    {zones.map(zone => (
                      <label key={zone.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={selectedZoneIds.includes(zone.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedZoneIds([...selectedZoneIds, zone.id])
                            } else {
                              setSelectedZoneIds(selectedZoneIds.filter(id => id !== zone.id))
                            }
                          }}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm">{zone.name}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={updateAdminZones}
                    disabled={loading || selectedZoneIds.length === 0}
                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Update Zones'}
                  </button>
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedAdmin && (
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4">
              <div className="fixed inset-0 bg-black opacity-50" onClick={() => setShowDeleteModal(false)}></div>
              <div className="bg-white rounded-lg p-6 w-full max-w-md relative z-10">
                <h3 className="text-lg font-semibold mb-4">Confirm Delete</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Are you sure you want to delete "{selectedAdmin.name}"? This action cannot be undone.
                </p>
                
                <div className="flex space-x-3">
                  <button
                    onClick={deleteAdmin}
                    disabled={loading}
                    className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50"
                  >
                    {loading ? <LoadingSpinner size="sm" /> : 'Delete'}
                  </button>
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
    </DashboardLayout>
  )
}