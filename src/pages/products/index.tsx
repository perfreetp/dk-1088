import React, { useState } from 'react'
import { View, Text, Button, Input, Textarea, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useStore } from '@/store'
import type { Product } from '@/types'

const ProductsPage: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    cost: '',
    stock: '',
    sold: '',
    replenishSuggestion: '',
    priceNote: ''
  })

  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
  const totalSold = products.reduce((sum, p) => sum + p.sold, 0)
  const avgPrice = products.length > 0 
    ? (products.reduce((sum, p) => sum + p.price, 0) / products.length).toFixed(1)
    : '0'

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setFormData({
        name: product.name,
        price: product.price.toString(),
        cost: product.cost.toString(),
        stock: product.stock.toString(),
        sold: product.sold.toString(),
        replenishSuggestion: product.replenishSuggestion,
        priceNote: product.priceNote
      })
    } else {
      setEditingProduct(null)
      setFormData({
        name: '',
        price: '',
        cost: '',
        stock: '',
        sold: '',
        replenishSuggestion: '',
        priceNote: ''
      })
    }
    setShowModal(true)
  }

  const handleSubmit = () => {
    if (!formData.name || !formData.price || !formData.stock) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' })
      return
    }

    const productData = {
      name: formData.name,
      price: parseFloat(formData.price) || 0,
      cost: parseFloat(formData.cost) || 0,
      stock: parseInt(formData.stock) || 0,
      sold: parseInt(formData.sold) || 0,
      replenishSuggestion: formData.replenishSuggestion || '暂无建议',
      priceNote: formData.priceNote || '暂无备注'
    }

    if (editingProduct) {
      updateProduct(editingProduct.id, productData)
      Taro.showToast({ title: '修改成功', icon: 'success' })
    } else {
      addProduct(productData)
      Taro.showToast({ title: '添加成功', icon: 'success' })
    }

    setShowModal(false)
    setEditingProduct(null)
  }

  const handleDelete = (product: Product) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除商品「${product.name}」吗？`,
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) {
          deleteProduct(product.id)
          Taro.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    })
  }

  const sortedProducts = [...products].sort((a, b) => b.sold - a.sold)

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>商品表现</Text>
        <Text className={styles.headerSubtitle}>追踪每款商品的销售情况</Text>
      </View>

      <View className={styles.statsRow}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{products.length}</Text>
          <Text className={styles.statLabel}>商品种类</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{totalStock}</Text>
          <Text className={styles.statLabel}>总库存</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{totalSold}</Text>
          <Text className={styles.statLabel}>总销量</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>¥{avgPrice}</Text>
          <Text className={styles.statLabel}>均价</Text>
        </View>
      </View>

      <View className={styles.productList}>
        {products.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📦</Text>
            <Text className={styles.emptyText}>还没有商品记录，点击下方按钮添加</Text>
          </View>
        ) : (
          sortedProducts.map((product, index) => (
            <View key={product.id} className={styles.productCard}>
              <View className={styles.cardHeader}>
                <View style={{ display: 'flex', alignItems: 'center' }}>
                  <Text style={{ fontSize: '24rpx', fontWeight: 'bold', color: '#FF9F43', marginRight: '16rpx' }}>
                    {index + 1}
                  </Text>
                  <Text className={styles.productName}>{product.name}</Text>
                </View>
                <Text className={styles.price}>¥{product.price}</Text>
              </View>
              
              <View className={styles.cardBody}>
                <View className={styles.bodyItem}>
                  <Text className={`${styles.bodyValue} ${product.sold > 30 ? styles.stockHigh : ''}`}>
                    {product.sold}
                  </Text>
                  <Text className={styles.bodyLabel}>已售出</Text>
                </View>
                <View className={styles.bodyItem}>
                  <Text className={`${styles.bodyValue} ${product.stock < 20 ? styles.stockLow : styles.stockHigh}`}>
                    {product.stock}
                  </Text>
                  <Text className={styles.bodyLabel}>剩余库存</Text>
                </View>
                <View className={styles.bodyItem}>
                  <Text className={styles.bodyValue}>¥{(product.price - product.cost) * product.sold}</Text>
                  <Text className={styles.bodyLabel}>利润</Text>
                </View>
              </View>
              
              <View className={styles.cardFooter}>
                {product.replenishSuggestion && (
                  <View className={styles.suggestion}>
                    <Text className={styles.suggestionIcon}>📝</Text>
                    <Text className={styles.suggestionText}>{product.replenishSuggestion}</Text>
                  </View>
                )}
                {product.priceNote && (
                  <View className={styles.priceNote}>
                    <Text className={styles.noteIcon}>💡</Text>
                    <Text className={styles.noteText}>{product.priceNote}</Text>
                  </View>
                )}
                <View style={{ display: 'flex', gap: '16rpx', marginTop: '16rpx' }}>
                  <Button 
                    style={{ fontSize: '24rpx', padding: '8rpx 24rpx', backgroundColor: '#FFF5E6', color: '#FF9F43', borderRadius: '24rpx' }}
                    onClick={() => handleOpenModal(product)}
                  >
                    编辑
                  </Button>
                  <Button 
                    style={{ fontSize: '24rpx', padding: '8rpx 24rpx', backgroundColor: '#FFF0F0', color: '#E74C3C', borderRadius: '24rpx' }}
                    onClick={() => handleDelete(product)}
                  >
                    删除
                  </Button>
                </View>
              </View>
            </View>
          ))
        )}
      </View>

      <Button className={styles.addBtn} onClick={() => handleOpenModal()}>
        <Text className={styles.addIcon}>+</Text>
      </Button>

      {showModal && (
        <View className={styles.modal} onClick={() => setShowModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>{editingProduct ? '编辑商品' : '添加商品'}</Text>
            
            <View className={styles.formItem}>
              <Text className={styles.formLabel}>商品名称 *</Text>
              <Input
                className={styles.formInput}
                placeholder="例如：手工香薰蜡烛"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.detail.value })}
              />
            </View>

            <View style={{ display: 'flex', gap: '24rpx' }}>
              <View className={styles.formItem} style={{ flex: 1 }}>
                <Text className={styles.formLabel}>售价 (元) *</Text>
                <Input
                  className={styles.formInput}
                  type="digit"
                  placeholder="0.00"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.detail.value })}
                />
              </View>
              <View className={styles.formItem} style={{ flex: 1 }}>
                <Text className={styles.formLabel}>成本 (元)</Text>
                <Input
                  className={styles.formInput}
                  type="digit"
                  placeholder="0.00"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: e.detail.value })}
                />
              </View>
            </View>

            <View style={{ display: 'flex', gap: '24rpx' }}>
              <View className={styles.formItem} style={{ flex: 1 }}>
                <Text className={styles.formLabel}>库存数量 *</Text>
                <Input
                  className={styles.formInput}
                  type="number"
                  placeholder="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.detail.value })}
                />
              </View>
              <View className={styles.formItem} style={{ flex: 1 }}>
                <Text className={styles.formLabel}>已售出</Text>
                <Input
                  className={styles.formInput}
                  type="number"
                  placeholder="0"
                  value={formData.sold}
                  onChange={(e) => setFormData({ ...formData, sold: e.detail.value })}
                />
              </View>
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>补货建议</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="例如：建议补货30个"
                value={formData.replenishSuggestion}
                onChange={(e) => setFormData({ ...formData, replenishSuggestion: e.detail.value })}
              />
            </View>

            <View className={styles.formItem}>
              <Text className={styles.formLabel}>价格备注</Text>
              <Textarea
                className={styles.formTextarea}
                placeholder="例如：顾客反映价格偏高"
                value={formData.priceNote}
                onChange={(e) => setFormData({ ...formData, priceNote: e.detail.value })}
              />
            </View>

            <View className={styles.modalActions}>
              <Button className={`${styles.modalBtn} ${styles.cancel}`} onClick={() => setShowModal(false)}>
                取消
              </Button>
              <Button className={`${styles.modalBtn} ${styles.confirm}`} onClick={handleSubmit}>
                {editingProduct ? '保存修改' : '添加商品'}
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

export default ProductsPage
