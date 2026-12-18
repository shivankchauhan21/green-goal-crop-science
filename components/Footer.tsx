'use client'

import { Phone, Mail, MapPin, Clock, Shield, Truck, Award } from 'lucide-react'
import { useTranslation } from '@/lib/translations'

export function Footer() {
  const { t } = useTranslation()

  const labels = {
    companyName: t.footer?.companyName || 'Green Goal Crop Science',
    tagline: t.footer?.tagline || 'Your Trusted Partner in Crop Protection',
    quickLinks: t.footer?.quickLinks || 'Quick Links',
    products: t.footer?.products || 'Products',
    orders: t.footer?.orders || 'My Orders',
    profile: t.footer?.profile || 'My Profile',
    support: t.footer?.support || 'Support',
    contactUs: t.footer?.contactUs || 'Contact Us',
    aboutUs: t.footer?.aboutUs || 'About Us',
    privacyPolicy: t.footer?.privacyPolicy || 'Privacy Policy',
    termsConditions: t.footer?.termsConditions || 'Terms & Conditions',
    businessHours: t.footer?.businessHours || 'Business Hours',
    mondayFriday: t.footer?.mondayFriday || 'Monday - Friday: 9:00 AM - 6:00 PM',
    saturday: t.footer?.saturday || 'Saturday: 9:00 AM - 2:00 PM',
    sunday: t.footer?.sunday || 'Sunday: Closed',
    features: t.footer?.features || 'Why Choose Us',
    qualityProducts: t.footer?.qualityProducts || 'Quality Products',
    fastDelivery: t.footer?.fastDelivery || 'Fast Delivery',
    expertSupport: t.footer?.expertSupport || 'Expert Support',
    allRightsReserved: t.footer?.allRightsReserved || 'All rights reserved',
    gstNumber: t.footer?.gstNumber || 'GST No: 07AABCG1234A1Z5'
  }

  return (
    <footer className="bg-gradient-to-br from-green-800 via-green-900 to-gray-900 text-white mt-auto">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-primary-400">{labels.companyName}</h3>
              <p className="text-gray-400 text-sm mt-2">{labels.tagline}</p>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300">
                  123 Agricultural Hub, Sector 15<br />
                  New Delhi, India - 110001
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300">+91 98765 43210</span>
              </div>
              
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300">support@greengoal.com</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{labels.quickLinks}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.products}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.orders}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.profile}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.support}
                </a>
              </li>
            </ul>
          </div>

          {/* Support & Legal */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{labels.support}</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.contactUs}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.aboutUs}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.privacyPolicy}
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-300 hover:text-primary-400 transition-colors">
                  {labels.termsConditions}
                </a>
              </li>
            </ul>
          </div>

          {/* Business Hours & Features */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold">{labels.businessHours}</h4>
            <div className="space-y-1 text-sm text-gray-300">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-primary-400 flex-shrink-0" />
                <div>
                  <p>{labels.mondayFriday}</p>
                  <p>{labels.saturday}</p>
                  <p>{labels.sunday}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        {/* <div className="border-t border-green-700/30 mt-8 pt-8">
          <h4 className="text-lg font-semibold mb-4 text-center">{labels.features}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center space-y-2">
              <Shield className="w-8 h-8 text-primary-400" />
              <span className="text-sm text-gray-300">{labels.qualityProducts}</span>
            </div>
            <div className="flex flex-col items-center space-y-2">
              <Truck className="w-8 h-8 text-primary-400" />
              <span className="text-sm text-gray-300">{labels.fastDelivery}</span>
            </div>
            <div className="flex flex-col items-center space-y-2">
              <Award className="w-8 h-8 text-primary-400" />
              <span className="text-sm text-gray-300">{labels.expertSupport}</span>
            </div>
          </div>
        </div> */}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-green-700/30 bg-black/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
            <div className="text-sm text-gray-400">
              © {new Date().getFullYear()} {labels.companyName}. {labels.allRightsReserved}
            </div>
            <div className="text-sm text-gray-400">
              {labels.gstNumber}
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}