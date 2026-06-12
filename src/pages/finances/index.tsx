import React, { useState, useEffect } from 'react'
import { View, Text, Button, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useStore } from '@/store'

const FinancesPage: React.FC = () => {
  const { sessions, currentSessionId, financeRecords, addFinanceRecord, updateFinanceRecord, updateSession } = useStore()
  
  const currentSession = sessions.find(s => s.id === currentSessionId)
  
  const [formData, setFormData] = useState({
    boothFee: '',
    transportFee: '',
    stockQuantity: '',
    soldQuantity: '',
    mobilePayment: '',
    cashPayment: '',
    otherIncome: '',
    otherExpense: ''
  })

  useEffect(() => {
    if (currentSessionId) {
      const existingRecord = financeRecords.find(r => r.sessionId === currentSessionId)
      if (existingRecord) {
        setFormData({
          boothFee: existingRecord.boothFee.toString(),
          transportFee: existingRecord.transportFee.toString(),
          stockQuantity: existingRecord.stockQuantity.toString(),
          soldQuantity: existingRecord.soldQuantity.toString(),
          mobilePayment: existingRecord.mobilePayment.toString(),
          cashPayment: existingRecord.cashPayment.toString(),
          otherIncome: existingRecord.otherIncome.toString(),
          otherExpense: existingRecord.otherExpense.toString()
        })
      }
    }
  }, [currentSessionId, financeRecords])

  const totalRevenue = parseFloat(formData.mobilePayment) + parseFloat(formData.cashPayment) + parseFloat(formData.otherIncome)
  const totalExpense = parseFloat(formData.boothFee) + parseFloat(formData.transportFee) + parseFloat(formData.otherExpense)
  const profit = totalRevenue - totalExpense
  const sellRate = parseFloat(formData.stockQuantity) > 0 
    ? ((parseFloat(formData.soldQuantity) / parseFloat(formData.stockQuantity)) * 100).toFixed(1)
    : '0'

  const handleSubmit = () => {
    if (!currentSessionId) {
      Taro.showToast({ title: '请先选择场次', icon: 'none' })
      return
    }

    const existingRecord = financeRecords.find(r => r.sessionId === currentSessionId)
    const recordData = {
      sessionId: currentSessionId,
      boothFee: parseFloat(formData.boothFee) || 0,
      transportFee: parseFloat(formData.transportFee) || 0,
      stockQuantity: parseFloat(formData.stockQuantity) || 0,
      soldQuantity: parseFloat(formData.soldQuantity) || 0,
      mobilePayment: parseFloat(formData.mobilePayment) || 0,
      cashPayment: parseFloat(formData.cashPayment) || 0,
      otherIncome: parseFloat(formData.otherIncome) || 0,
      otherExpense: parseFloat(formData.otherExpense) || 0,
      createdAt: new Date().toISOString().split('T')[0]
    }

    if (existingRecord) {
      updateFinanceRecord(existingRecord.id, recordData)
    } else {
      addFinanceRecord(recordData)
    }

    updateSession(currentSessionId, { actualRevenue: totalRevenue })

    Taro.showToast({ title: '保存成功', icon: 'success' })
  }

  return (
    <ScrollView className={styles.page} scrollY>
      {currentSession ? (
        <View className={styles.totalCard}>
          <Text className={styles.totalTitle}>当前场次: {currentSession.location}</Text>
          <View style={{ display: 'flex', alignItems: baseline }}>
            <Text className={styles.totalAmount}>¥{profit.toFixed(2)}</Text>
            <Text className={styles.totalLabel}>利润</Text>
          </View>
          <View className={styles.statRow}>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>¥{totalRevenue.toFixed(2)}</Text>
              <Text className={styles.statLabel}>营收</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>¥{totalExpense.toFixed(2)}</Text>
              <Text className={styles.statLabel}>支出</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statValue}>{sellRate}%</Text>
              <Text className={styles.statLabel}>售罄率</Text>
            </View>
          </View>
        </View>
      ) : (
        <View className={styles.section}>
          <Text className={styles.sectionTitle}>⚠️ 请先选择场次</Text>
          <Text style={{ color: '#999', textAlign: 'center', padding: '40rpx 0' }}>
            前往「场次」页面创建或选择一个场次
          </Text>
        </View>
      )}

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>💰</Text>
          支出记录
        </Text>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>摊位费 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.boothFee}
            onChange={(e) => setFormData({ ...formData, boothFee: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>交通费 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.transportFee}
            onChange={(e) => setFormData({ ...formData, transportFee: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>其他支出 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.otherExpense}
            onChange={(e) => setFormData({ ...formData, otherExpense: e.detail.value })}
          />
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>📦</Text>
          备货与销量
        </Text>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>备货数量 (件)</Text>
          <Input
            className={styles.formInput}
            type="number"
            placeholder="0"
            value={formData.stockQuantity}
            onChange={(e) => setFormData({ ...formData, stockQuantity: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>售出数量 (件)</Text>
          <Input
            className={styles.formInput}
            type="number"
            placeholder="0"
            value={formData.soldQuantity}
            onChange={(e) => setFormData({ ...formData, soldQuantity: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>剩余库存</Text>
          <Text className={styles.formValue}>
            {Math.max(0, parseFloat(formData.stockQuantity) - parseFloat(formData.soldQuantity))} 件
          </Text>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.sectionIcon}>💵</Text>
          收入记录
        </Text>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>移动收款 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.mobilePayment}
            onChange={(e) => setFormData({ ...formData, mobilePayment: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>现金收入 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.cashPayment}
            onChange={(e) => setFormData({ ...formData, cashPayment: e.detail.value })}
          />
        </View>
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>其他收入 (元)</Text>
          <Input
            className={styles.formInput}
            type="digit"
            placeholder="0.00"
            value={formData.otherIncome}
            onChange={(e) => setFormData({ ...formData, otherIncome: e.detail.value })}
          />
        </View>
      </View>

      <Button className={styles.submitBtn} onClick={handleSubmit}>
        保存收支记录
      </Button>
    </ScrollView>
  )
}

export default FinancesPage
