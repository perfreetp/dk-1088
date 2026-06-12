import React, { useState, useEffect } from 'react'
import { View, Text, Button, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useStore } from '@/store'

const FeedbackPage: React.FC = () => {
  const { feedbacks, currentSessionId, addFeedback, updateFeedback } = useStore()
  
  const [questions, setQuestions] = useState<string[]>([])
  const [popularDisplays, setPopularDisplays] = useState<string[]>([])
  const [rejectReasons, setRejectReasons] = useState<string[]>([])
  const [suggestions, setSuggestions] = useState<string[]>([])
  
  const [inputValue, setInputValue] = useState('')
  const [activeTab, setActiveTab] = useState<'questions' | 'displays' | 'rejects' | 'suggestions'>('questions')

  useEffect(() => {
    if (currentSessionId) {
      const existingFeedback = feedbacks.find(f => f.sessionId === currentSessionId)
      if (existingFeedback) {
        setQuestions(existingFeedback.questions)
        setPopularDisplays(existingFeedback.popularDisplays)
        setRejectReasons(existingFeedback.rejectReasons)
        setSuggestions(existingFeedback.suggestions)
      } else {
        setQuestions([])
        setPopularDisplays([])
        setRejectReasons([])
        setSuggestions([])
      }
    }
  }, [currentSessionId, feedbacks])

  const handleAddTag = () => {
    if (!inputValue.trim()) {
      Taro.showToast({ title: '请输入内容', icon: 'none' })
      return
    }

    switch (activeTab) {
      case 'questions':
        setQuestions([...questions, inputValue.trim()])
        break
      case 'displays':
        setPopularDisplays([...popularDisplays, inputValue.trim()])
        break
      case 'rejects':
        setRejectReasons([...rejectReasons, inputValue.trim()])
        break
      case 'suggestions':
        setSuggestions([...suggestions, inputValue.trim()])
        break
    }

    setInputValue('')
    Taro.showToast({ title: '添加成功', icon: 'success' })
  }

  const handleRemoveTag = (index: number) => {
    switch (activeTab) {
      case 'questions':
        setQuestions(questions.filter((_, i) => i !== index))
        break
      case 'displays':
        setPopularDisplays(popularDisplays.filter((_, i) => i !== index))
        break
      case 'rejects':
        setRejectReasons(rejectReasons.filter((_, i) => i !== index))
        break
      case 'suggestions':
        setSuggestions(suggestions.filter((_, i) => i !== index))
        break
    }
  }

  const handleSubmit = () => {
    if (!currentSessionId) {
      Taro.showToast({ title: '请先选择场次', icon: 'none' })
      return
    }

    const feedbackData = {
      sessionId: currentSessionId,
      questions,
      popularDisplays,
      rejectReasons,
      suggestions,
      createdAt: new Date().toISOString().split('T')[0]
    }

    const existingFeedback = feedbacks.find(f => f.sessionId === currentSessionId)
    if (existingFeedback) {
      updateFeedback(existingFeedback.id, feedbackData)
    } else {
      addFeedback(feedbackData)
    }

    Taro.showToast({ title: '保存成功', icon: 'success' })
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>顾客反馈</Text>
        <Text className={styles.headerSubtitle}>记录顾客的声音，持续改进</Text>
      </View>

      <View className={styles.section}>
        <View style={{ display: 'flex', gap: '16rpx', marginBottom: '24rpx' }}>
          <Button
            className={`${styles.tag} ${activeTab === 'questions' ? styles.question : ''}`}
            onClick={() => setActiveTab('questions')}
          >
            ❓ 常问问题
          </Button>
          <Button
            className={`${styles.tag} ${activeTab === 'displays' ? styles.display : ''}`}
            onClick={() => setActiveTab('displays')}
          >
            ✨ 受欢迎陈列
          </Button>
          <Button
            className={`${styles.tag} ${activeTab === 'rejects' ? styles.reject : ''}`}
            onClick={() => setActiveTab('rejects')}
          >
            ❌ 拒买原因
          </Button>
          <Button
            className={`${styles.tag} ${activeTab === 'suggestions' ? styles.suggestion : ''}`}
            onClick={() => setActiveTab('suggestions')}
          >
            💡 建议
          </Button>
        </View>

        {activeTab === 'questions' && (
          <>
            <View className={styles.tagList}>
              {questions.length === 0 ? (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>❓</Text>
                  <Text className={styles.emptyText}>暂无常问问题记录</Text>
                </View>
              ) : (
                questions.map((q, index) => (
                  <View key={index} className={`${styles.tag} ${styles.question}`}>
                    {q}
                    <Text className={styles.tagRemove} onClick={() => handleRemoveTag(index)}>×</Text>
                  </View>
                ))
              )}
            </View>
            <View className={styles.inputArea}>
              <Text className={styles.inputLabel}>添加常问问题</Text>
              <Input
                className={styles.inputField}
                placeholder="例如：可以批发吗？"
                value={inputValue}
                onChange={(e) => setInputValue(e.detail.value)}
                onConfirm={handleAddTag}
              />
              <Button className={styles.addBtn} onClick={handleAddTag}>
                + 添加问题
              </Button>
            </View>
          </>
        )}

        {activeTab === 'displays' && (
          <>
            <View className={styles.tagList}>
              {popularDisplays.length === 0 ? (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>✨</Text>
                  <Text className={styles.emptyText}>暂无受欢迎陈列记录</Text>
                </View>
              ) : (
                popularDisplays.map((d, index) => (
                  <View key={index} className={`${styles.tag} ${styles.display}`}>
                    {d}
                    <Text className={styles.tagRemove} onClick={() => handleRemoveTag(index)}>×</Text>
                  </View>
                ))
              )}
            </View>
            <View className={styles.inputArea}>
              <Text className={styles.inputLabel}>添加受欢迎陈列</Text>
              <Input
                className={styles.inputField}
                placeholder="例如：灯光照明效果好"
                value={inputValue}
                onChange={(e) => setInputValue(e.detail.value)}
                onConfirm={handleAddTag}
              />
              <Button className={styles.addBtn} onClick={handleAddTag}>
                + 添加陈列
              </Button>
            </View>
          </>
        )}

        {activeTab === 'rejects' && (
          <>
            <View className={styles.tagList}>
              {rejectReasons.length === 0 ? (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>❌</Text>
                  <Text className={styles.emptyText}>暂无拒买原因记录</Text>
                </View>
              ) : (
                rejectReasons.map((r, index) => (
                  <View key={index} className={`${styles.tag} ${styles.reject}`}>
                    {r}
                    <Text className={styles.tagRemove} onClick={() => handleRemoveTag(index)}>×</Text>
                  </View>
                ))
              )}
            </View>
            <View className={styles.inputArea}>
              <Text className={styles.inputLabel}>添加拒买原因</Text>
              <Input
                className={styles.inputField}
                placeholder="例如：价格偏高"
                value={inputValue}
                onChange={(e) => setInputValue(e.detail.value)}
                onConfirm={handleAddTag}
              />
              <Button className={styles.addBtn} onClick={handleAddTag}>
                + 添加原因
              </Button>
            </View>
          </>
        )}

        {activeTab === 'suggestions' && (
          <>
            <View className={styles.tagList}>
              {suggestions.length === 0 ? (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>💡</Text>
                  <Text className={styles.emptyText}>暂无改进建议</Text>
                </View>
              ) : (
                suggestions.map((s, index) => (
                  <View key={index} className={`${styles.tag} ${styles.suggestion}`}>
                    {s}
                    <Text className={styles.tagRemove} onClick={() => handleRemoveTag(index)}>×</Text>
                  </View>
                ))
              )}
            </View>
            <View className={styles.inputArea}>
              <Text className={styles.inputLabel}>添加改进建议</Text>
              <Input
                className={styles.inputField}
                placeholder="例如：增加礼盒包装选项"
                value={inputValue}
                onChange={(e) => setInputValue(e.detail.value)}
                onConfirm={handleAddTag}
              />
              <Button className={styles.addBtn} onClick={handleAddTag}>
                + 添加建议
              </Button>
            </View>
          </>
        )}
      </View>

      <Button className={styles.submitBtn} onClick={handleSubmit}>
        保存反馈记录
      </Button>
    </ScrollView>
  )
}

export default FeedbackPage
