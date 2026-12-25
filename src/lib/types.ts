export type UserRole = 'admin' | 'user'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  active: boolean
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  code: string
  name: string
  unit: string
  active: boolean
  created_at: string
  updated_at: string
  used?: boolean
}

export interface Machine {
  id: string
  code: string
  name: string
  active: boolean
  created_at: string
  updated_at: string
  used?: boolean
}

export interface Shift {
  id: string
  name: string
  start_time: string
  end_time: string
  active: boolean
  created_at: string
  updated_at: string
  used?: boolean
}

export interface ProductionRecord {
  id: string
  production_date: string
  shift_id: string
  machine_id: string
  product_id: string
  target: number
  good_qty: number
  reject_qty: number
  downtime_minutes: number
  notes: string | null
  created_by: string
  created_at: string
  updated_at: string
  product: { id: string; code: string; name: string; unit: string } | null
  machine: { id: string; code: string; name: string } | null
  shift: { id: string; name: string } | null
  operator: { display_name: string } | null
}

export interface ActionResult {
  ok: boolean
  message: string
}
