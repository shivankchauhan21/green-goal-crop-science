import { Check, Clock } from 'lucide-react'
import { OrderStatus, orderStatuses } from '@/lib/data'

interface OrderStepperProps {
  currentStatus: OrderStatus
  timestamps?: Record<string, string>
}

export function OrderStepper({ currentStatus, timestamps = {} }: OrderStepperProps) {
  const currentIndex = orderStatuses.indexOf(currentStatus)

  return (
    <div className="space-y-4">
      {orderStatuses.map((status, index) => {
        const isCompleted = index <= currentIndex
        const isCurrent = index === currentIndex
        
        return (
          <div key={status} className="flex items-center space-x-3">
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              isCompleted 
                ? 'bg-primary-600 text-white' 
                : 'bg-gray-200 text-gray-400'
            }`}>
              {isCompleted ? (
                <Check className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1">
              <p className={`font-medium ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                {status.replace('_', ' ')}
              </p>
              {timestamps[status] && (
                <p className="text-sm text-gray-500">
                  {new Date(timestamps[status]).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}