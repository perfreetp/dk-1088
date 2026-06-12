export interface Session {
  id: string
  date: string
  location: string
  weather: string
  photos: string[]
  notes: string
  targetRevenue: number
  actualRevenue: number
}

export interface FinanceRecord {
  id: string
  sessionId: string
  boothFee: number
  transportFee: number
  stockQuantity: number
  soldQuantity: number
  mobilePayment: number
  cashPayment: number
  otherIncome: number
  otherExpense: number
  createdAt: string
}

export interface Product {
  id: string
  name: string
  price: number
  cost: number
  stock: number
  sold: number
  replenishSuggestion: string
  priceNote: string
}

export interface Feedback {
  id: string
  sessionId: string
  questions: string[]
  popularDisplays: string[]
  rejectReasons: string[]
  suggestions: string[]
  createdAt: string
}

export interface Report {
  sessionId: string
  date: string
  location: string
  totalRevenue: number
  totalExpense: number
  profit: number
  roi: number
  bestTimeSlot: string
  preparationList: string[]
  summary: string
}

export interface LocationStats {
  location: string
  totalSessions: number
  avgRevenue: number
  avgProfit: number
  bestSession: string
}
