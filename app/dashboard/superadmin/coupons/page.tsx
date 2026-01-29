'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Pagination } from '@/components/Pagination'
import { LoadingSpinner, TableLoadingSkeleton } from '@/components/LoadingSpinner'
import { 
  Search, Plus, Edit, Trash2, Eye, Calendar, Percent, 
  DollarSign, Users, Clock, CheckCircle, XCircle, Tag
} from 'lucide-react'
import { useAppSelector } from '@/lib/store/hooks'
import { Coupon, CouponFormData } from '../types'
import { getAuthHeaders } from '../utils'

export default function CouponsManagement() {
  const router = useRouter()
  const { isAuthenticated, userRole } = useAppSelector(state => state.auth)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showInactive, setShowInactive] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedCoupon, setSelectedCoupon] = useState<Coupon | null>(null)
  
  // Form state
  const [formData, setFormData] = useState<CouponFormData>({
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    minOrderAmount: 0,
    maxDiscountAmount: undefined,
    usageLimit: undefined,
    validFrom: new Date().toISOString().split('T')[0],
    validUntil: ''
  })

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'superadmin') {
      router.push('/auth')
    } else {
      fetchCoupons()
    }
  }, [isAuthenticated, userRole, router, page, showInactive])

  const fetchCoupons = async () => {
    setLoading(true)
    try {
      const includeInactive = showInactive ? '&includeInactive=true' : ''
      const response = await fetch(`/api/coupons?page=${page}&limit=30${includeInactive}`, {
        headers: getAuthHeaders()
      })
      const data = await response.json()
      
      if (data.success) {
        setCoupons(data.data.coupons || [])
        setTotal(data.data.total || data.data.coupons?.length || 0)
      }
    } catch (error) {
      console.error('Failed to fetch coupons:', error)
    } finally {
      setLoading(false)
    }
  }

  const createCoupon = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/coupons', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowCreateModal(false)
        resetForm()
      }
    } catch (error) {
      console.error('Failed to create coupon:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateCoupon = async () => {
    if (!selectedCoupon) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${selectedCoupon.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(formData)
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowEditModal(false)
        setSelectedCoupon(null)
        resetForm()
      }
    } catch (error) {
      console.error('Failed to update coupon:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleCouponStatus = async (coupon: Coupon) => {
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${coupon.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ isActive: !coupon.is_active })
      })
      
      if (response.ok) {
        await fetchCoupons()
      }
    } catch (error) {
      console.error('Failed to toggle coupon status:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteCoupon = async () => {
    if (!selectedCoupon) return
    
    setLoading(true)
    try {
      const response = await fetch(`/api/coupons/${selectedCoupon.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      })
      
      if (response.ok) {
        await fetchCoupons()
        setShowDeleteModal(false)
        setSelectedCoupon(null)
      }
    } catch (error) {
      console.error('Failed to delete coupon:', error)
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {\n    setFormData({\n      code: '',\n      description: '',\n      discountType: 'PERCENTAGE',\n      discountValue: 0,\n      minOrderAmount: 0,\n      maxDiscountAmount: undefined,\n      usageLimit: undefined,\n      validFrom: new Date().toISOString().split('T')[0],\n      validUntil: ''\n    })\n  }\n\n  const handleEdit = (coupon: Coupon) => {\n    setSelectedCoupon(coupon)\n    setFormData({\n      code: coupon.code,\n      description: coupon.description || '',\n      discountType: coupon.discount_type,\n      discountValue: coupon.discount_value,\n      minOrderAmount: coupon.min_order_amount || 0,\n      maxDiscountAmount: coupon.max_discount_amount || undefined,\n      usageLimit: coupon.usage_limit || undefined,\n      validFrom: coupon.valid_from.split('T')[0],\n      validUntil: coupon.valid_until ? coupon.valid_until.split('T')[0] : ''\n    })\n    setShowEditModal(true)\n  }\n\n  const isExpired = (coupon: Coupon) => {\n    return coupon.valid_until && new Date(coupon.valid_until) < new Date()\n  }\n\n  const isUsageLimitReached = (coupon: Coupon) => {\n    return coupon.usage_limit && coupon.used_count >= coupon.usage_limit\n  }\n\n  const getCouponStatus = (coupon: Coupon) => {\n    if (!coupon.is_active) return { label: 'Inactive', color: 'bg-gray-100 text-gray-800' }\n    if (isExpired(coupon)) return { label: 'Expired', color: 'bg-red-100 text-red-800' }\n    if (isUsageLimitReached(coupon)) return { label: 'Limit Reached', color: 'bg-orange-100 text-orange-800' }\n    return { label: 'Active', color: 'bg-green-100 text-green-800' }\n  }\n\n  const filteredCoupons = coupons.filter(coupon => {\n    const matchesSearch = coupon.code.toLowerCase().includes(searchTerm.toLowerCase()) ||\n                         coupon.description?.toLowerCase().includes(searchTerm.toLowerCase())\n    return matchesSearch\n  })\n\n  return (\n    <DashboardLayout title=\"Coupons Management\">\n      {loading && coupons.length === 0 ? (\n        <div className=\"space-y-4\">\n          <div className=\"flex justify-between items-center\">\n            <h2 className=\"text-xl font-semibold\">Coupons Management</h2>\n            <button disabled className=\"bg-gray-300 text-gray-500 px-4 py-2 rounded-lg\">\n              <Plus className=\"w-4 h-4 mr-2 inline\" /> Add Coupon\n            </button>\n          </div>\n          <div className=\"flex space-x-4\">\n            <div className=\"relative flex-1\">\n              <Search className=\"absolute left-3 top-3 w-4 h-4 text-gray-400\" />\n              <input\n                type=\"text\"\n                placeholder=\"Search coupons...\"\n                disabled\n                className=\"pl-10 pr-4 py-2 border rounded-lg w-full bg-gray-100\"\n              />\n            </div>\n            <label className=\"flex items-center space-x-2 text-sm text-gray-600\">\n              <input type=\"checkbox\" disabled className=\"rounded\" />\n              <span>Show Inactive</span>\n            </label>\n          </div>\n          <TableLoadingSkeleton />\n        </div>\n      ) : (\n      <div className=\"space-y-4\">\n        <div className=\"flex justify-between items-center\">\n          <h2 className=\"text-xl font-semibold\">Coupons Management</h2>\n          <button\n            onClick={() => setShowCreateModal(true)}\n            className=\"bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center\"\n          >\n            <Plus className=\"w-4 h-4 mr-2\" /> Add Coupon\n          </button>\n        </div>\n        \n        <div className=\"flex space-x-4\">\n          <div className=\"relative flex-1\">\n            <Search className=\"absolute left-3 top-3 w-4 h-4 text-gray-400\" />\n            <input\n              type=\"text\"\n              placeholder=\"Search coupons by code or description...\"\n              value={searchTerm}\n              onChange={(e) => setSearchTerm(e.target.value)}\n              className=\"pl-10 pr-4 py-2 border rounded-lg w-full\"\n            />\n          </div>\n          <label className=\"flex items-center space-x-2 text-sm text-gray-600\">\n            <input\n              type=\"checkbox\"\n              checked={showInactive}\n              onChange={(e) => setShowInactive(e.target.checked)}\n              className=\"rounded\"\n            />\n            <span>Show Inactive</span>\n          </label>\n        </div>\n\n        <div className=\"bg-white rounded-lg shadow overflow-hidden\">\n          <table className=\"min-w-full\">\n            <thead className=\"bg-gray-50\">\n              <tr>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Coupon</th>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Discount</th>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Usage</th>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Validity</th>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Status</th>\n                <th className=\"px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase\">Actions</th>\n              </tr>\n            </thead>\n            <tbody className=\"divide-y divide-gray-200\">\n              {filteredCoupons.map(coupon => {\n                const status = getCouponStatus(coupon)\n                return (\n                  <tr key={coupon.id} className=\"hover:bg-gray-50\">\n                    <td className=\"px-6 py-4 whitespace-nowrap\">\n                      <div className=\"flex items-center\">\n                        <div className=\"w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center\">\n                          <Tag className=\"w-4 h-4 text-purple-600\" />\n                        </div>\n                        <div className=\"ml-3\">\n                          <div className=\"text-sm font-medium text-gray-900\">{coupon.code}</div>\n                          <div className=\"text-sm text-gray-500\">{coupon.description}</div>\n                        </div>\n                      </div>\n                    </td>\n                    <td className=\"px-6 py-4 whitespace-nowrap\">\n                      <div className=\"flex items-center\">\n                        {coupon.discount_type === 'PERCENTAGE' ? (\n                          <Percent className=\"w-4 h-4 text-green-600 mr-1\" />\n                        ) : (\n                          <DollarSign className=\"w-4 h-4 text-green-600 mr-1\" />\n                        )}\n                        <span className=\"text-sm font-medium\">\n                          {coupon.discount_type === 'PERCENTAGE' \n                            ? `${coupon.discount_value}%` \n                            : `₹${coupon.discount_value}`\n                          }\n                        </span>\n                      </div>\n                      {coupon.min_order_amount > 0 && (\n                        <div className=\"text-xs text-gray-500\">Min: ₹{coupon.min_order_amount}</div>\n                      )}\n                    </td>\n                    <td className=\"px-6 py-4 whitespace-nowrap\">\n                      <div className=\"flex items-center text-sm\">\n                        <Users className=\"w-4 h-4 text-gray-400 mr-1\" />\n                        <span>{coupon.used_count}</span>\n                        {coupon.usage_limit && (\n                          <span className=\"text-gray-500\">/{coupon.usage_limit}</span>\n                        )}\n                      </div>\n                    </td>\n                    <td className=\"px-6 py-4 whitespace-nowrap\">\n                      <div className=\"text-sm text-gray-900\">\n                        <div className=\"flex items-center\">\n                          <Calendar className=\"w-4 h-4 text-gray-400 mr-1\" />\n                          {new Date(coupon.valid_from).toLocaleDateString()}\n                        </div>\n                        {coupon.valid_until && (\n                          <div className=\"text-xs text-gray-500\">\n                            Until: {new Date(coupon.valid_until).toLocaleDateString()}\n                          </div>\n                        )}\n                      </div>\n                    </td>\n                    <td className=\"px-6 py-4 whitespace-nowrap\">\n                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.color}`}>\n                        {status.label}\n                      </span>\n                    </td>\n                    <td className=\"px-6 py-4 whitespace-nowrap text-sm text-gray-500\">\n                      <div className=\"flex space-x-2\">\n                        <button\n                          onClick={() => {\n                            setSelectedCoupon(coupon)\n                            setShowViewModal(true)\n                          }}\n                          className=\"text-blue-600 hover:text-blue-900\"\n                        >\n                          <Eye className=\"w-4 h-4\" />\n                        </button>\n                        <button\n                          onClick={() => handleEdit(coupon)}\n                          className=\"text-green-600 hover:text-green-900\"\n                        >\n                          <Edit className=\"w-4 h-4\" />\n                        </button>\n                        <button\n                          onClick={() => toggleCouponStatus(coupon)}\n                          className={`${coupon.is_active ? 'text-orange-600 hover:text-orange-900' : 'text-green-600 hover:text-green-900'}`}\n                        >\n                          {coupon.is_active ? <XCircle className=\"w-4 h-4\" /> : <CheckCircle className=\"w-4 h-4\" />}\n                        </button>\n                        <button\n                          onClick={() => {\n                            setSelectedCoupon(coupon)\n                            setShowDeleteModal(true)\n                          }}\n                          className=\"text-red-600 hover:text-red-900\"\n                        >\n                          <Trash2 className=\"w-4 h-4\" />\n                        </button>\n                      </div>\n                    </td>\n                  </tr>\n                )\n              })}\n            </tbody>\n          </table>\n          \n          <Pagination\n            currentPage={page}\n            totalItems={total}\n            itemsPerPage={30}\n            onPageChange={setPage}\n            itemName=\"coupons\"\n          />\n        </div>\n\n        {/* Create/Edit Coupon Modal */}\n        {(showCreateModal || showEditModal) && (\n          <div className=\"fixed inset-0 z-50 overflow-y-auto\">\n            <div className=\"flex items-center justify-center min-h-screen px-4\">\n              <div className=\"fixed inset-0 bg-black opacity-50\" onClick={() => {\n                setShowCreateModal(false)\n                setShowEditModal(false)\n                resetForm()\n              }}></div>\n              <div className=\"bg-white rounded-lg p-6 w-full max-w-2xl relative z-10 max-h-[90vh] overflow-y-auto\">\n                <h3 className=\"text-lg font-semibold mb-4\">\n                  {showCreateModal ? 'Create New Coupon' : 'Edit Coupon'}\n                </h3>\n                \n                <div className=\"grid grid-cols-1 md:grid-cols-2 gap-4\">\n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Coupon Code *</label>\n                    <input\n                      type=\"text\"\n                      value={formData.code}\n                      onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                      placeholder=\"e.g., SAVE20\"\n                      required\n                    />\n                  </div>\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Discount Type *</label>\n                    <select\n                      value={formData.discountType}\n                      onChange={(e) => setFormData({...formData, discountType: e.target.value as 'PERCENTAGE' | 'FIXED'})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                    >\n                      <option value=\"PERCENTAGE\">Percentage (%)</option>\n                      <option value=\"FIXED\">Fixed Amount (₹)</option>\n                    </select>\n                  </div>\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">\n                      Discount Value * {formData.discountType === 'PERCENTAGE' ? '(%)' : '(₹)'}\n                    </label>\n                    <input\n                      type=\"number\"\n                      value={formData.discountValue}\n                      onChange={(e) => setFormData({...formData, discountValue: parseFloat(e.target.value) || 0})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                      min=\"0\"\n                      step={formData.discountType === 'PERCENTAGE' ? '1' : '0.01'}\n                      required\n                    />\n                  </div>\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Min Order Amount (₹)</label>\n                    <input\n                      type=\"number\"\n                      value={formData.minOrderAmount || ''}\n                      onChange={(e) => setFormData({...formData, minOrderAmount: parseFloat(e.target.value) || 0})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                      min=\"0\"\n                      step=\"0.01\"\n                    />\n                  </div>\n                  \n                  {formData.discountType === 'PERCENTAGE' && (\n                    <div>\n                      <label className=\"block text-sm font-medium text-gray-700 mb-1\">Max Discount Amount (₹)</label>\n                      <input\n                        type=\"number\"\n                        value={formData.maxDiscountAmount || ''}\n                        onChange={(e) => setFormData({...formData, maxDiscountAmount: parseFloat(e.target.value) || undefined})}\n                        className=\"w-full px-3 py-2 border rounded-lg\"\n                        min=\"0\"\n                        step=\"0.01\"\n                      />\n                    </div>\n                  )}\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Usage Limit</label>\n                    <input\n                      type=\"number\"\n                      value={formData.usageLimit || ''}\n                      onChange={(e) => setFormData({...formData, usageLimit: parseInt(e.target.value) || undefined})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                      min=\"1\"\n                    />\n                  </div>\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Valid From</label>\n                    <input\n                      type=\"date\"\n                      value={formData.validFrom}\n                      onChange={(e) => setFormData({...formData, validFrom: e.target.value})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                    />\n                  </div>\n                  \n                  <div>\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Valid Until</label>\n                    <input\n                      type=\"date\"\n                      value={formData.validUntil}\n                      onChange={(e) => setFormData({...formData, validUntil: e.target.value})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                    />\n                  </div>\n                  \n                  <div className=\"md:col-span-2\">\n                    <label className=\"block text-sm font-medium text-gray-700 mb-1\">Description</label>\n                    <textarea\n                      value={formData.description}\n                      onChange={(e) => setFormData({...formData, description: e.target.value})}\n                      className=\"w-full px-3 py-2 border rounded-lg\"\n                      rows={3}\n                      placeholder=\"Brief description of the coupon...\"\n                    />\n                  </div>\n                </div>\n\n                <div className=\"flex space-x-3 mt-6\">\n                  <button\n                    onClick={showCreateModal ? createCoupon : updateCoupon}\n                    disabled={loading || !formData.code || !formData.discountValue}\n                    className=\"flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center\"\n                  >\n                    {loading ? <LoadingSpinner size=\"sm\" /> : (showCreateModal ? 'Create Coupon' : 'Update Coupon')}\n                  </button>\n                  <button\n                    onClick={() => {\n                      setShowCreateModal(false)\n                      setShowEditModal(false)\n                      resetForm()\n                    }}\n                    className=\"flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400\"\n                  >\n                    Cancel\n                  </button>\n                </div>\n              </div>\n            </div>\n          </div>\n        )}\n\n        {/* View Coupon Modal */}\n        {showViewModal && selectedCoupon && (\n          <div className=\"fixed inset-0 z-50 overflow-y-auto\">\n            <div className=\"flex items-center justify-center min-h-screen px-4\">\n              <div className=\"fixed inset-0 bg-black opacity-50\" onClick={() => setShowViewModal(false)}></div>\n              <div className=\"bg-white rounded-lg p-6 w-full max-w-2xl relative z-10\">\n                <div className=\"flex justify-between items-center mb-6\">\n                  <h3 className=\"text-xl font-semibold\">Coupon Details</h3>\n                  <button\n                    onClick={() => setShowViewModal(false)}\n                    className=\"text-gray-400 hover:text-gray-600\"\n                  >\n                    <XCircle className=\"w-6 h-6\" />\n                  </button>\n                </div>\n                \n                <div className=\"grid grid-cols-1 md:grid-cols-2 gap-6\">\n                  <div className=\"space-y-4\">\n                    <div className=\"bg-gray-50 p-4 rounded-lg\">\n                      <h4 className=\"font-medium text-gray-900 mb-3\">Basic Information</h4>\n                      <div className=\"space-y-2 text-sm\">\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Code:</span>\n                          <span className=\"font-medium\">{selectedCoupon.code}</span>\n                        </div>\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Type:</span>\n                          <span>{selectedCoupon.discount_type}</span>\n                        </div>\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Value:</span>\n                          <span className=\"font-medium\">\n                            {selectedCoupon.discount_type === 'PERCENTAGE' \n                              ? `${selectedCoupon.discount_value}%` \n                              : `₹${selectedCoupon.discount_value}`\n                            }\n                          </span>\n                        </div>\n                        {selectedCoupon.description && (\n                          <div>\n                            <span className=\"text-gray-600\">Description:</span>\n                            <p className=\"text-gray-900 mt-1\">{selectedCoupon.description}</p>\n                          </div>\n                        )}\n                      </div>\n                    </div>\n                    \n                    <div className=\"bg-gray-50 p-4 rounded-lg\">\n                      <h4 className=\"font-medium text-gray-900 mb-3\">Conditions</h4>\n                      <div className=\"space-y-2 text-sm\">\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Min Order:</span>\n                          <span>₹{selectedCoupon.min_order_amount || 0}</span>\n                        </div>\n                        {selectedCoupon.max_discount_amount && (\n                          <div className=\"flex justify-between\">\n                            <span className=\"text-gray-600\">Max Discount:</span>\n                            <span>₹{selectedCoupon.max_discount_amount}</span>\n                          </div>\n                        )}\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Usage Limit:</span>\n                          <span>{selectedCoupon.usage_limit || 'Unlimited'}</span>\n                        </div>\n                      </div>\n                    </div>\n                  </div>\n                  \n                  <div className=\"space-y-4\">\n                    <div className=\"bg-gray-50 p-4 rounded-lg\">\n                      <h4 className=\"font-medium text-gray-900 mb-3\">Usage Statistics</h4>\n                      <div className=\"space-y-2 text-sm\">\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Times Used:</span>\n                          <span className=\"font-medium\">{selectedCoupon.used_count}</span>\n                        </div>\n                        {selectedCoupon.usage_limit && (\n                          <div className=\"flex justify-between\">\n                            <span className=\"text-gray-600\">Remaining:</span>\n                            <span>{selectedCoupon.usage_limit - selectedCoupon.used_count}</span>\n                          </div>\n                        )}\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Status:</span>\n                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCouponStatus(selectedCoupon).color}`}>\n                            {getCouponStatus(selectedCoupon).label}\n                          </span>\n                        </div>\n                      </div>\n                    </div>\n                    \n                    <div className=\"bg-gray-50 p-4 rounded-lg\">\n                      <h4 className=\"font-medium text-gray-900 mb-3\">Validity Period</h4>\n                      <div className=\"space-y-2 text-sm\">\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Valid From:</span>\n                          <span>{new Date(selectedCoupon.valid_from).toLocaleDateString()}</span>\n                        </div>\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Valid Until:</span>\n                          <span>\n                            {selectedCoupon.valid_until \n                              ? new Date(selectedCoupon.valid_until).toLocaleDateString()\n                              : 'No expiry'\n                            }\n                          </span>\n                        </div>\n                        <div className=\"flex justify-between\">\n                          <span className=\"text-gray-600\">Created:</span>\n                          <span>{new Date(selectedCoupon.created_at).toLocaleDateString()}</span>\n                        </div>\n                      </div>\n                    </div>\n                  </div>\n                </div>\n              </div>\n            </div>\n          </div>\n        )}\n\n        {/* Delete Confirmation Modal */}\n        {showDeleteModal && selectedCoupon && (\n          <div className=\"fixed inset-0 z-50 overflow-y-auto\">\n            <div className=\"flex items-center justify-center min-h-screen px-4\">\n              <div className=\"fixed inset-0 bg-black opacity-50\" onClick={() => setShowDeleteModal(false)}></div>\n              <div className=\"bg-white rounded-lg p-6 w-full max-w-md relative z-10\">\n                <h3 className=\"text-lg font-semibold mb-4\">Confirm Delete</h3>\n                <p className=\"text-sm text-gray-600 mb-6\">\n                  Are you sure you want to delete coupon \"{selectedCoupon.code}\"? This action cannot be undone.\n                </p>\n                \n                <div className=\"flex space-x-3\">\n                  <button\n                    onClick={deleteCoupon}\n                    disabled={loading}\n                    className=\"flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center\"\n                  >\n                    {loading ? <LoadingSpinner size=\"sm\" /> : 'Delete'}\n                  </button>\n                  <button\n                    onClick={() => setShowDeleteModal(false)}\n                    className=\"flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400\"\n                  >\n                    Cancel\n                  </button>\n                </div>\n              </div>\n            </div>\n          </div>\n        )}\n      </div>\n      )}\n    </DashboardLayout>\n  )\n}