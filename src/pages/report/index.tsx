import React, { useState, useEffect } from 'react'
import { View, Text, Button, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useStore } from '@/store'
import type { Report } from '@/types'

const ReportPage: React.FC = () => {
  const { sessions, currentSessionId, generateReport, updateSession } = useStore()
  
  const [report, setReport] = useState<Report | null>(null)
  const [targetRevenue, setTargetRevenue] = useState('')
  const [showTargetModal, setShowTargetModal] = useState(false)

  const currentSession = sessions.find(s => s.id === currentSessionId)

  useEffect(() => {
    if (currentSessionId) {
      const generatedReport = generateReport(currentSessionId)
      setReport(generatedReport)
    }
  }, [currentSessionId, generateReport])

  const handleSetTarget = () => {
    if (!targetRevenue || !currentSessionId) return
    
    const target = parseFloat(targetRevenue)
    updateSession(currentSessionId, { targetRevenue: target })
    setShowTargetModal(false)
    setTargetRevenue('')
    Taro.showToast({ title: '目标设置成功', icon: 'success' })
  }

  const handleShare = () => {
    Taro.showToast({ title: '正在生成分享图...', icon: 'loading' })
    setTimeout(() => {
      Taro.showToast({ title: '分享图已保存', icon: 'success' })
    }, 1500)
  }

  const progress = currentSession && currentSession.targetRevenue > 0
    ? Math.min(100, (currentSession.actualRevenue / currentSession.targetRevenue) * 100)
    : 0

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>复盘报告</Text>
        <Text className={styles.headerSubtitle}>自动汇总分析，助力持续成长</Text>
      </View>

      {!currentSession ? (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📊</Text>
          <Text className={styles.emptyText}>请先选择一个场次，查看复盘报告</Text>
        </View>
      ) : report ? (
        <>
          <View className={styles.profitCard}>
            <Text className={styles.profitLabel}>本场利润</Text>
            <Text className={styles.profitAmount}>¥{report.profit.toFixed(2)}</Text>
            <Text className={styles.profitTrend}>
              {report.profit >= 0 ? '📈' : '📉'} {report.profit >= 0 ? '盈利' : '亏损'}
            </Text>
          </View>

          <View className={styles.statsGrid}>
            <View className={styles.statCard}>
              <Text className={styles.statValue}>¥{report.totalRevenue.toFixed(2)}</Text>
              <Text className={styles.statLabel}>总营收</Text>
            </View>
            <View className={styles.statCard}>
              <Text className={styles.statValue}>¥{report.totalExpense.toFixed(2)}</Text>
              <Text className={styles.statLabel}>总支出</Text>
            </View>
            <View className={styles.statCard}>
              <Text className={`${styles.statValue} ${styles.roiValue}`}>{report.roi}%</Text>
              <Text className={styles.statLabel}>投入产出比</Text>
            </View>
            <View className={styles.statCard}>
              <Text className={styles.statValue}>{report.bestTimeSlot}</Text>
              <Text className={styles.statLabel}>最佳时段</Text>
            </View>
          </View>

          <View className={styles.section}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>📋</Text>
              下次准备清单
            </Text>
            {report.preparationList.length === 0 ? (
              <Text style={{ color: '#999', textAlign: 'center', padding: '24rpx 0' }}>
                暂无准备项
              </Text>
            ) : (
              report.preparationList.map((item, index) => (
                <View key={index} className={styles.listItem}>
                  <Text className={styles.listIcon}>✅</Text>
                  <Text className={styles.listText}>{item}</Text>
                </View>
              ))
            )}
          </View>

          <View className={`${styles.section} ${styles.targetSection}`}>
            <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text className={styles.sectionTitle}>
                  <Text className={styles.sectionIcon}>🎯</Text>
                  回本目标
                </Text>
                <View style={{ display: 'flex', alignItems: baseline }}>
                  <Text style={{ fontSize: '40rpx', fontWeight: 'bold', color: '#FF9F43' }}>
                    ¥{currentSession.targetRevenue}
                  </Text>
                  <Text style={{ fontSize: '24rpx', color: '#999', marginLeft: '8rpx' }}>
                    (已完成 {progress.toFixed(0)}%)
                  </Text>
                </View>
              </View>
              <Button className={styles.targetBtn} onClick={() => setShowTargetModal(true)}>
                修改
              </Button>
            </View>
            <View className={styles.progressBar}>
              <View 
                className={styles.progressFill} 
                style={{ width: `${progress}%` }}
              />
            </View>
            <Text className={styles.progressText}>
              当前营收 ¥{currentSession.actualRevenue} / 目标 ¥{currentSession.targetRevenue}
            </Text>
          </View>

          <View className={styles.section}>
            <Text className={styles.sectionTitle}>
              <Text className={styles.sectionIcon}>💬</Text>
              复盘总结
            </Text>
            <View className={styles.summaryCard}>
              <Text className={styles.summaryText}>
                {report.summary}
              </Text>
            </View>
          </View>

          <Button className={styles.shareBtn} onClick={handleShare}>
            <Text className={styles.shareIcon}>📤</Text>
            分享复盘图
          </Button>
        </>
      ) : (
        <View className={styles.emptyState}>
          <Text className={styles.emptyIcon}>📊</Text>
          <Text className={styles.emptyText}>暂无数据，请先录入收支记录</Text>
        </View>
      )}

      {showTargetModal && (
        <View style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          right: 0, 
          bottom: 0, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          zIndex: 1000 
        }} onClick={() => setShowTargetModal(false)}>
          <View 
            style={{ 
              backgroundColor: '#fff', 
              borderRadius: '24rpx', 
              padding: '48rpx', 
              width: '600rpx',
              onClick: (e: any) => e.stopPropagation()
            }}
          >
            <Text style={{ fontSize: '32rpx', fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: '32rpx' }}>
              设置回本目标
            </Text>
            <Input
              style={{ 
                width: '100%', 
                height: '80rpx', 
                border: '1rpx solid #eee', 
                borderRadius: '12rpx', 
                padding: '0 24rpx',
                fontSize: '28rpx',
                boxSizing: 'border-box',
                textAlign: 'center'
              }}
              type="number"
              placeholder="请输入目标金额"
              value={targetRevenue}
              onChange={(e) => setTargetRevenue(e.detail.value)}
            />
            <View style={{ display: 'flex', gap: '24rpx', marginTop: '32rpx' }}>
              <Button 
                style={{ flex: 1, height: '80rpx', backgroundColor: '#f5f5f5', color: '#666', borderRadius: '40rpx', fontSize: '28rpx' }}
                onClick={() => setShowTargetModal(false)}
              >
                取消
              </Button>
              <Button 
                style={{ flex: 1, height: '80rpx', backgroundColor: '#FF9F43', color: '#fff', borderRadius: '40rpx', fontSize: '28rpx' }}
                onClick={handleSetTarget}
              >
                确定
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

export default ReportPage
