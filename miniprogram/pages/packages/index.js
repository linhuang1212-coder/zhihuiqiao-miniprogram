const { requireLogin } = require('../../utils/auth')
const { get, post } = require('../../utils/request')
const { formatDateTime, STATUS_MAP } = require('../../utils/util')

Page({
  data: {
    packages: [],
    purchases: [],
    showPayDialog: false,
    currentPurchaseId: null,
    loading: true,
    hasPending: false
  },

  onShow() {
    if (!requireLogin()) return
    this.loadData()
  },

  async loadData() {
    this.setData({ loading: true })
    try {
      const [packages, purchases] = await Promise.all([
        get('/api/packages').catch(() => []),
        get('/api/purchases/my').catch(() => [])
      ])

      const pkgList = (Array.isArray(packages) ? packages : packages.data || [])
        .filter(p => p.isActive)
        .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
        .map(p => ({
          ...p,
          priceText: '¥' + p.price,
          unlockText: p.unlockCount === null ? '无限' : p.unlockCount + '次',
          durationText: p.durationDays === null ? '永久' : p.durationDays + '天'
        }))

      const purchaseList = (Array.isArray(purchases) ? purchases : purchases.data || [])
        .sort((a, b) => {
          const ta = a.createdAt ? new Date(String(a.createdAt).replace(/-/g, '/')).getTime() : 0
          const tb = b.createdAt ? new Date(String(b.createdAt).replace(/-/g, '/')).getTime() : 0
          return tb - ta
        })
        .map(p => ({
          ...p,
          orderNo: '#' + String(p.id).padStart(6, '0'),
          amountText: '¥' + p.amount,
          dateText: formatDateTime(p.createdAt),
          statusText: STATUS_MAP[p.status] || p.status
        }))

      const hasPending = purchaseList.some(p => p.status === 'pending')
      this.setData({ packages: pkgList, purchases: purchaseList, hasPending, loading: false })
    } catch (err) {
      console.error('loadData error:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  async handleBuy(e) {
    const packageId = e.currentTarget.dataset.id
    wx.showLoading({ title: '提交中...' })
    try {
      const res = await post('/api/purchases', { packageId })
      wx.hideLoading()
      const purchaseId = res.id || res.purchaseId || packageId
      this.setData({ showPayDialog: true, currentPurchaseId: purchaseId })
      this.loadData()
    } catch (err) {
      wx.hideLoading()
      console.error('handleBuy error:', err)
    }
  },

  closePayDialog() {
    this.setData({ showPayDialog: false, currentPurchaseId: null })
  }
})
