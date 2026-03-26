function safeParseDate(dateStr) {
  if (!dateStr) return null
  const s = String(dateStr).replace(/-/g, '/')
  const d = new Date(s)
  if (isNaN(d.getTime())) return null
  return d
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  const str = String(dateStr)
  const match = str.match(/^(\d{4})[/-](\d{2})[/-](\d{2})/)
  if (match) return `${match[1]}-${match[2]}-${match[3]}`
  const d = safeParseDate(str)
  if (!d) return ''
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function formatDateTime(dateStr) {
  if (!dateStr) return ''
  const d = safeParseDate(dateStr)
  if (!d) return String(dateStr).slice(0, 16)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

function parseJSON(str, fallback) {
  if (!str) return fallback !== undefined ? fallback : []
  try {
    return JSON.parse(str)
  } catch (e) {
    return fallback !== undefined ? fallback : []
  }
}

function formatPrice(price) {
  if (price === null || price === undefined) return '面议'
  return `¥${price}`
}

const SERVICE_CATEGORIES = ['音乐陪伴', '体育培训', '科目辅导', '兴趣培养', '氛围陪伴', '其他']

const SERVICE_TYPE_MAP = {
  home: '上门服务',
  center: '机构上课',
  online: '线上教学'
}

const TIME_OPTIONS = [
  '工作日上午', '工作日下午', '工作日晚上',
  '周六全天', '周日全天', '周末上午', '周末下午'
]

const STATUS_MAP = {
  open: '招募中',
  matched: '已匹配',
  closed: '已关闭',
  cancelled: '已取消',
  pending: '待确认',
  confirmed: '已确认',
  expired: '已过期',
  refunded: '已退款',
  scheduled: '已安排',
  in_progress: '进行中',
  completed: '已完成',
  paid: '已支付'
}

const STATUS_COLOR_MAP = {
  open: '#10B981',
  matched: '#3B82F6',
  closed: '#6B7280',
  cancelled: '#EF4444',
  pending: '#F59E0B',
  confirmed: '#10B981',
  expired: '#6B7280',
  refunded: '#EF4444',
  scheduled: '#3B82F6',
  in_progress: '#F59E0B',
  completed: '#10B981',
  paid: '#10B981'
}

module.exports = {
  safeParseDate, formatDate, formatDateTime, parseJSON, formatPrice,
  SERVICE_CATEGORIES, SERVICE_TYPE_MAP, TIME_OPTIONS,
  STATUS_MAP, STATUS_COLOR_MAP
}
