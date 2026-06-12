import type { Session, FinanceRecord, Product, Feedback } from '@/types'

export const mockSessions: Session[] = [
  {
    id: '1',
    date: '2024-01-15',
    location: '创意园市集',
    weather: '晴',
    photos: ['https://picsum.photos/id/1082/300/300'],
    notes: '周末人流量很大',
    targetRevenue: 800,
    actualRevenue: 950
  },
  {
    id: '2',
    date: '2024-01-14',
    location: '步行街夜市',
    weather: '多云',
    photos: ['https://picsum.photos/id/1082/300/300'],
    notes: '晚上8点后客流增多',
    targetRevenue: 600,
    actualRevenue: 720
  },
  {
    id: '3',
    date: '2024-01-13',
    location: '创意园市集',
    weather: '阴',
    photos: ['https://picsum.photos/id/1082/300/300'],
    notes: '天气不好但销量还行',
    targetRevenue: 500,
    actualRevenue: 580
  },
  {
    id: '4',
    date: '2024-01-12',
    location: '公园市集',
    weather: '晴',
    photos: ['https://picsum.photos/id/1082/300/300'],
    notes: '家庭客群为主',
    targetRevenue: 700,
    actualRevenue: 650
  },
  {
    id: '5',
    date: '2024-01-11',
    location: '步行街夜市',
    weather: '晴',
    photos: ['https://picsum.photos/id/1082/300/300'],
    notes: '周末生意特别好',
    targetRevenue: 800,
    actualRevenue: 1020
  }
]

export const mockFinanceRecords: FinanceRecord[] = [
  {
    id: '1',
    sessionId: '1',
    boothFee: 100,
    transportFee: 30,
    stockQuantity: 150,
    soldQuantity: 85,
    mobilePayment: 780,
    cashPayment: 170,
    otherIncome: 0,
    otherExpense: 20,
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    sessionId: '2',
    boothFee: 80,
    transportFee: 25,
    stockQuantity: 120,
    soldQuantity: 70,
    mobilePayment: 560,
    cashPayment: 160,
    otherIncome: 0,
    otherExpense: 15,
    createdAt: '2024-01-14'
  },
  {
    id: '3',
    sessionId: '3',
    boothFee: 100,
    transportFee: 30,
    stockQuantity: 100,
    soldQuantity: 55,
    mobilePayment: 450,
    cashPayment: 130,
    otherIncome: 0,
    otherExpense: 10,
    createdAt: '2024-01-13'
  }
]

export const mockProducts: Product[] = [
  {
    id: '1',
    name: '手工香薰蜡烛',
    price: 35,
    cost: 15,
    stock: 25,
    sold: 45,
    replenishSuggestion: '建议补货30个',
    priceNote: '顾客反映价格偏高'
  },
  {
    id: '2',
    name: '手绘明信片',
    price: 12,
    cost: 3,
    stock: 50,
    sold: 88,
    replenishSuggestion: '库存充足',
    priceNote: '定价合理'
  },
  {
    id: '3',
    name: '编织钥匙扣',
    price: 20,
    cost: 8,
    stock: 15,
    sold: 62,
    replenishSuggestion: '建议补货40个',
    priceNote: '热销款，可适当提价'
  },
  {
    id: '4',
    name: '陶瓷小摆件',
    price: 45,
    cost: 20,
    stock: 18,
    sold: 32,
    replenishSuggestion: '建议补货20个',
    priceNote: '高端客户喜欢'
  },
  {
    id: '5',
    name: '手工皂礼盒',
    price: 68,
    cost: 28,
    stock: 10,
    sold: 18,
    replenishSuggestion: '库存偏少，建议补货',
    priceNote: '包装精美但价格敏感'
  },
  {
    id: '6',
    name: '刺绣书签',
    price: 18,
    cost: 6,
    stock: 35,
    sold: 75,
    replenishSuggestion: '库存充足',
    priceNote: '性价比高'
  }
]

export const mockFeedbacks: Feedback[] = [
  {
    id: '1',
    sessionId: '1',
    questions: [
      '可以批发吗？',
      '有没有礼盒装？',
      '可以快递吗？'
    ],
    popularDisplays: [
      '香薰蜡烛陈列在显眼位置',
      '明信片按主题分类摆放',
      '灯光照明效果好'
    ],
    rejectReasons: [
      '价格偏高',
      '包装不够精美',
      '款式选择少'
    ],
    suggestions: [
      '增加礼盒包装选项',
      '提供批发价',
      '增加新款式'
    ],
    createdAt: '2024-01-15'
  },
  {
    id: '2',
    sessionId: '2',
    questions: [
      '有优惠活动吗？',
      '可以定制吗？',
      '保质期多久？'
    ],
    popularDisplays: [
      '夜间灯光布置吸引人',
      '产品分类清晰',
      '试闻区设计合理'
    ],
    rejectReasons: [
      '价格不够透明',
      '部分商品缺货',
      '付款排队久'
    ],
    suggestions: [
      '明码标价',
      '备足热门商品库存',
      '增加收款渠道'
    ],
    createdAt: '2024-01-14'
  }
]
