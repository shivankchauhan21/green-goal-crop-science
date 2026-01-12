// Database types generated from Supabase schema
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          phone: string
          name: string | null
          role: 'user' | 'admin' | 'superadmin'
          zone: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          phone: string
          name?: string | null
          role?: 'user' | 'admin' | 'superadmin'
          zone?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          phone?: string
          name?: string | null
          role?: 'user' | 'admin' | 'superadmin'
          zone?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      otp_codes: {
        Row: {
          id: string
          phone: string
          otp: string
          used: boolean
          expires_at: string
          created_at: string
        }
        Insert: {
          id?: string
          phone: string
          otp: string
          used?: boolean
          expires_at: string
          created_at?: string
        }
        Update: {
          id?: string
          phone?: string
          otp?: string
          used?: boolean
          expires_at?: string
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          admin_id: string | null
          status: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'BILLED' | 'OUT_FOR_DELIVERY' | 'DELIVERED'
          total_amount: number
          delivery_otp: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          admin_id?: string | null
          status?: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'BILLED' | 'OUT_FOR_DELIVERY' | 'DELIVERED'
          total_amount: number
          delivery_otp?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          admin_id?: string | null
          status?: 'PLACED' | 'CONFIRMED' | 'PACKED' | 'BILLED' | 'OUT_FOR_DELIVERY' | 'DELIVERED'
          total_amount?: number
          delivery_otp?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
          total_price: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          product_id: string
          quantity: number
          unit_price: number
          total_price: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          product_id?: string
          quantity?: number
          unit_price?: number
          total_price?: number
          created_at?: string
        }
      }
      admin_user_assignments: {
        Row: {
          id: string
          admin_id: string
          user_id: string
          created_at: string
        }
        Insert: {
          id?: string
          admin_id: string
          user_id: string
          created_at?: string
        }
        Update: {
          id?: string
          admin_id?: string
          user_id?: string
          created_at?: string
        }
      }
    }
  }
}