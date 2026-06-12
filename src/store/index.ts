import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react'
import type { Session, FinanceRecord, Product, Feedback, Report, LocationStats } from '@/types'
import { mockSessions, mockFinanceRecords, mockProducts, mockFeedbacks } from '@/data/mock'

const STORAGE_KEY = 'market_ledger_data'

interface StoredData {
  sessions: Session[]
  financeRecords: FinanceRecord[]
  products: Product[]
  feedbacks: Feedback[]
}

const loadFromStorage = (): StoredData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (data) {
      return JSON.parse(data)
    }
  } catch (e) {
    console.error('Failed to load data from storage:', e)
  }
  return {
    sessions: mockSessions,
    financeRecords: mockFinanceRecords,
    products: mockProducts,
    feedbacks: mockFeedbacks
  }
}

const saveToStorage = (data: StoredData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch (e) {
    console.error('Failed to save data to storage:', e)
  }
}

interface StoreContextType {
  sessions: Session[]
  financeRecords: FinanceRecord[]
  products: Product[]
  feedbacks: Feedback[]
  currentSessionId: string | null
  addSession: (session: Omit<Session, 'id'>) => void
  updateSession: (id: string, updates: Partial<Session>) => void
  deleteSession: (id: string) => void
  addFinanceRecord: (record: Omit<FinanceRecord, 'id'>) => void
  updateFinanceRecord: (id: string, updates: Partial<FinanceRecord>) => void
  addProduct: (product: Omit<Product, 'id'>) => void
  updateProduct: (id: string, updates: Partial<Product>) => void
  deleteProduct: (id: string) => void
  addFeedback: (feedback: Omit<Feedback, 'id'>) => void
  updateFeedback: (id: string, updates: Partial<Feedback>) => void
  setCurrentSessionId: (id: string | null) => void
  generateReport: (sessionId: string) => Report | null
  getLocationStats: () => LocationStats[]
}

const StoreContext = createContext<StoreContextType | null>(null)

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const initialData = loadFromStorage()
  const [sessions, setSessions] = useState<Session[]>(initialData.sessions)
  const [financeRecords, setFinanceRecords] = useState<FinanceRecord[]>(initialData.financeRecords)
  const [products, setProducts] = useState<Product[]>(initialData.products)
  const [feedbacks, setFeedbacks] = useState<Feedback[]>(initialData.feedbacks)
  const [currentSessionId, setCurrentSessionIdState] = useState<string | null>(initialData.sessions[0]?.id || null)

  useEffect(() => {
    saveToStorage({ sessions, financeRecords, products, feedbacks })
  }, [sessions, financeRecords, products, feedbacks])

  const setCurrentSessionId = useCallback((id: string | null) => {
    setCurrentSessionIdState(id)
  }, [])

  const addSession = useCallback((session: Omit<Session, 'id'>) => {
    const newSession: Session = {
      ...session,
      id: Date.now().toString()
    }
    setSessions(prev => [newSession, ...prev])
    setCurrentSessionId(newSession.id)
  }, [setCurrentSessionId])

  const updateSession = useCallback((id: string, updates: Partial<Session>) => {
    setSessions(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s))
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id))
    if (currentSessionId === id) {
      const remaining = sessions.filter(s => s.id !== id)
      setCurrentSessionId(remaining.length > 0 ? remaining[0].id : null)
    }
  }, [currentSessionId, sessions, setCurrentSessionId])

  const addFinanceRecord = useCallback((record: Omit<FinanceRecord, 'id'>) => {
    const newRecord: FinanceRecord = {
      ...record,
      id: Date.now().toString()
    }
    setFinanceRecords(prev => [...prev, newRecord])
  }, [])

  const updateFinanceRecord = useCallback((id: string, updates: Partial<FinanceRecord>) => {
    setFinanceRecords(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }, [])

  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString()
    }
    setProducts(prev => [...prev, newProduct])
  }, [])

  const updateProduct = useCallback((id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p))
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id))
  }, [])

  const addFeedback = useCallback((feedback: Omit<Feedback, 'id'>) => {
    const newFeedback: Feedback = {
      ...feedback,
      id: Date.now().toString()
    }
    setFeedbacks(prev => [...prev, newFeedback])
  }, [])

  const updateFeedback = useCallback((id: string, updates: Partial<Feedback>) => {
    setFeedbacks(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f))
  }, [])

  const generateReport = useCallback((sessionId: string): Report | null => {
    const session = sessions.find(s => s.id === sessionId)
    const finance = financeRecords.find(f => f.sessionId === sessionId)
    const feedback = feedbacks.find(f => f.sessionId === sessionId)

    if (!session) return null

    const fin = finance || {
      boothFee: 0,
      transportFee: 0,
      stockQuantity: 0,
      soldQuantity: 0,
      mobilePayment: 0,
      cashPayment: 0,
      otherIncome: 0,
      otherExpense: 0
    }

    const totalRevenue = fin.mobilePayment + fin.cashPayment + fin.otherIncome
    const totalExpense = fin.boothFee + fin.transportFee + fin.otherExpense
    const profit = totalRevenue - totalExpense
    const roi = totalExpense > 0 ? ((profit / totalExpense) * 100).toFixed(1) : '0'

    const preparationList: string[] = []
    if (feedback) {
      feedback.suggestions.forEach(s => preparationList.push(s))
    }
    if (fin.stockQuantity - fin.soldQuantity < 20 && fin.stockQuantity > 0) {
      preparationList.push('补货商品库存')
    }
    preparationList.push('检查摊位布置')
    preparationList.push('准备收款设备')
    preparationList.push('确认交通路线')

    return {
      sessionId,
      date: session.date,
      location: session.location,
      totalRevenue,
      totalExpense,
      profit,
      roi: parseFloat(roi),
      bestTimeSlot: session.notes.includes('8点') ? '晚上8点-10点' : '下午2点-6点',
      preparationList,
      summary: profit >= 0 
        ? `本场利润 ${profit.toFixed(2)} 元，投入产出比 ${roi}%。继续保持！`
        : `本场亏损 ${Math.abs(profit).toFixed(2)} 元，需要分析原因调整策略。`
    }
  }, [sessions, financeRecords, feedbacks])

  const getLocationStats = useCallback((): LocationStats[] => {
    const locationMap = new Map<string, { totalRevenue: number; totalExpense: number; count: number; sessions: Session[] }>()

    sessions.forEach(session => {
      const finance = financeRecords.find(f => f.sessionId === session.id)
      const revenue = finance ? finance.mobilePayment + finance.cashPayment : 0
      const expense = finance ? finance.boothFee + finance.transportFee : 0

      if (!locationMap.has(session.location)) {
        locationMap.set(session.location, {
          totalRevenue: 0,
          totalExpense: 0,
          count: 0,
          sessions: []
        })
      }

      const stats = locationMap.get(session.location)!
      stats.totalRevenue += revenue
      stats.totalExpense += expense
      stats.count += 1
      stats.sessions.push(session)
    })

    const result: LocationStats[] = []
    locationMap.forEach((stats, location) => {
      const bestSession = stats.sessions.reduce((best, s) => 
        (s.actualRevenue > best.actualRevenue) ? s : best
      )
      result.push({
        location,
        totalSessions: stats.count,
        avgRevenue: stats.count > 0 ? Math.round(stats.totalRevenue / stats.count) : 0,
        avgProfit: stats.count > 0 ? Math.round((stats.totalRevenue - stats.totalExpense) / stats.count) : 0,
        bestSession: bestSession.date
      })
    })

    return result.sort((a, b) => b.avgProfit - a.avgProfit)
  }, [sessions, financeRecords])

  return (
    <StoreContext.Provider value={{
      sessions,
      financeRecords,
      products,
      feedbacks,
      currentSessionId,
      addSession,
      updateSession,
      deleteSession,
      addFinanceRecord,
      updateFinanceRecord,
      addProduct,
      updateProduct,
      deleteProduct,
      addFeedback,
      updateFeedback,
      setCurrentSessionId,
      generateReport,
      getLocationStats
    }}>
      {children}
    </StoreContext.Provider>
  )
}

export const useStore = () => {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider')
  }
  return context
}
