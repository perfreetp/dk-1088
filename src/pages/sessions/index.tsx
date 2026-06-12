import React, { useState } from 'react'
import { View, Text, Button, Input, Textarea, ScrollView, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useStore } from '@/store'
import type { Session, LocationStats } from '@/types'

const SessionsPage: React.FC = () => {
  const { sessions, addSession, setCurrentSessionId, currentSessionId, getLocationStats, updateSession } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [formData, setFormData] = useState({
    date: '',
    location: '',
    weather: '晴',
    notes: '',
    targetRevenue: '800'
  })
  const [activeTab, setActiveTab] = useState<'sessions' | 'locations'>('sessions')

  const weatherOptions = ['晴', '多云', '阴', '小雨', '大雨', '雪']

  const handleAddSession = () => {
    if (!formData.date || !formData.location) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }

    addSession({
      date: formData.date,
      location: formData.location,
      weather: formData.weather,
      photos: [],
      notes: formData.notes,
      targetRevenue: parseFloat(formData.targetRevenue) || 0,
      actualRevenue: 0
    })

    setShowModal(false)
    setFormData({
      date: '',
      location: '',
      weather: '晴',
      notes: '',
      targetRevenue: '800'
    })
    Taro.showToast({ title: '场次创建成功', icon: 'success' })
  }

  const handlePhoto = (session: Session) => {
    Taro.chooseImage({
      count: 3,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        const newPhotos = [...session.photos, ...tempFilePaths]
        updateSession(session.id, { photos: newPhotos })
        Taro.showToast({ title: '图片保存成功', icon: 'success' })
      },
      fail: () => {
        Taro.showToast({ title: '图片选择失败', icon: 'none' })
      }
    })
  }

  const handleLocationCompare = () => {
    setActiveTab('locations')
  }

  const locationStats: LocationStats[] = getLocationStats()

  const today = new Date().toISOString().split('T')[0]

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.title}>市集小账本</Text>
        <Text className={styles.subtitle}>记录每场摆摊的精彩时光</Text>
      </View>

      <View style={{ display: 'flex', padding: '24rpx 32rpx', gap: '24rpx' }}>
        <Button
          className={`${styles.tabBtn} ${activeTab === 'sessions' ? styles.active : ''}`}
          onClick={() => setActiveTab('sessions')}
        >
          场次列表
        </Button>
        <Button
          className={`${styles.tabBtn} ${activeTab === 'locations' ? styles.active : ''}`}
          onClick={handleLocationCompare}
        >
          地点对比
        </Button>
      </View>

      {activeTab === 'sessions' && (
        <View className={styles.sessionList}>
          {sessions.length === 0 ? (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📝</Text>
              <Text className={styles.emptyText}>还没有记录场次，点击下方按钮创建</Text>
            </View>
          ) : (
            sessions.map((session) => (
              <View
                key={session.id}
                className={`${styles.sessionCard} ${currentSessionId === session.id ? styles.active : ''}`}
                onClick={() => setCurrentSessionId(session.id)}
              >
                <View className={styles.cardHeader}>
                  <Text className={styles.location}>{session.location}</Text>
                  <View style={{ display: 'flex', alignItems: 'center' }}>
                    <Text className={styles.date}>{session.date}</Text>
                    <Text className={styles.weather}>🌤️ {session.weather}</Text>
                  </View>
                </View>
                <View className={styles.cardBody}>
                  <View className={styles.revenue}>
                    <Text className={styles.revenueLabel}>营收</Text>
                    <Text className={styles.revenueAmount}>¥{session.actualRevenue}</Text>
                  </View>
                  <Text className={styles.target}>目标: ¥{session.targetRevenue}</Text>
                </View>
                <View className={styles.cardFooter}>
                  <Text className={styles.notes}>{session.notes}</Text>
                  <View className={styles.actions}>
                    <Button className={styles.actionBtn} onClick={(e) => { e.stopPropagation(); handlePhoto(session) }}>
                      <Text className={styles.actionIcon}>📷</Text>
                    </Button>
                  </View>
                </View>
                {session.photos.length > 0 && (
                  <View style={{ marginTop: '24rpx', display: 'flex', gap: '16rpx' }}>
                    {session.photos.map((photo, index) => (
                      <Image key={index} src={photo} style={{ width: '120rpx', height: '120rpx', borderRadius: '12rpx' }} mode="aspectFill" />
                    ))}
                  </View>
                )}
              </View>
            ))
          )}
        </View>
      )}

      {activeTab === 'locations' && (
        <View className={styles.locationStats}>
          <Text className={styles.statsTitle}>📍 各地点经营对比</Text>
          {locationStats.length === 0 ? (
            <Text className={styles.emptyText}>暂无地点数据</Text>
          ) : (
            locationStats.map((stat, index) => (
              <View key={stat.location} className={styles.statItem}>
                <View style={{ display: 'flex', alignItems: 'center' }}>
                  <Text style={{ fontSize: '24rpx', fontWeight: 'bold', marginRight: '16rpx', color: index === 0 ? '#FF9F43' : '#999' }}>
                    {index + 1}
                  </Text>
                  <Text className={styles.statLabel}>{stat.location}</Text>
                </View>
                <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                  <Text className={styles.statValue}>平均利润 ¥{stat.avgProfit}</Text>
                  <Text style={{ fontSize: '20rpx', color: '#999' }}>{stat.totalSessions}场</Text>
                </View>
              </View>
            ))
          )}
        </View>
      )}

      <Button className={styles.addBtn} onClick={() => setShowModal(true)}>
        <Text className={styles.addIcon}>+</Text>
      </Button>

      {showModal && (
        <View className={styles.modal} onClick={() => setShowModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>新建场次</Text>
            
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>日期 *</Text>
              <Input
                className={styles.formInput}
                type="date"
                value={formData.date}
                placeholder="选择日期"
                onChange={(e) => setFormData({ ...formData, date: e.detail.value })}
                defaultValue={today}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>市集地点 *</Text>
              <Input
                className={styles.formInput}
                placeholder="例如：创意园市集"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.detail.value })}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>天气情况</Text>
              <View style={{ display: 'flex', flexWrap: 'wrap', gap: '16rpx' }}>
                {weatherOptions.map((w) => (
                  <Button
                    key={w}
                    className={`${styles.weatherBtn} ${formData.weather === w ? styles.active : ''}`}
                    onClick={() => setFormData({ ...formData, weather: w })}
                  >
                    {w}
                  </Button>
                ))}
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>回本目标 (元)</Text>
              <Input
                className={styles.formInput}
                type="number"
                placeholder="例如：800"
                value={formData.targetRevenue}
                onChange={(e) => setFormData({ ...formData, targetRevenue: e.detail.value })}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>备注</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="记录一些备注信息..."
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.detail.value })}
              />
            </View>

            <View className={styles.modalActions}>
              <Button className={`${styles.modalBtn} ${styles.cancel}`} onClick={() => setShowModal(false)}>
                取消
              </Button>
              <Button className={`${styles.modalBtn} ${styles.confirm}`} onClick={handleAddSession}>
                创建
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

export default SessionsPage
