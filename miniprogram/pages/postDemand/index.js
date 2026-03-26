const { requireLogin } = require('../../utils/auth')
const { post } = require('../../utils/request')
const { SERVICE_CATEGORIES, SERVICE_TYPE_MAP, TIME_OPTIONS } = require('../../utils/util')

const serviceTypes = [
  { value: 'home', label: SERVICE_TYPE_MAP.home },
  { value: 'center', label: SERVICE_TYPE_MAP.center },
  { value: 'online', label: SERVICE_TYPE_MAP.online }
]
const genderOptions = ['男', '女']

Page({
  data: {
    SERVICE_CATEGORIES,
    serviceTypes,
    genderOptions,
    TIME_OPTIONS,

    childAge: '',
    genderIndex: -1,
    childGender: '',
    categoryIndex: -1,
    serviceCategory: '',
    specificService: '',
    serviceType: '',
    location: '',
    selectedTimes: [],
    budgetMin: '',
    budgetMax: '',
    specialRequirements: '',

    submitting: false
  },

  onShow() {
    requireLogin()
  },

  onAgeInput(e) {
    this.setData({ childAge: e.detail.value })
  },

  onGenderChange(e) {
    const idx = Number(e.detail.value)
    this.setData({ genderIndex: idx, childGender: genderOptions[idx] })
  },

  onCategoryChange(e) {
    const idx = Number(e.detail.value)
    this.setData({ categoryIndex: idx, serviceCategory: SERVICE_CATEGORIES[idx] })
  },

  onSpecificServiceInput(e) {
    this.setData({ specificService: e.detail.value })
  },

  onServiceTypeChange(e) {
    this.setData({ serviceType: e.detail.value })
  },

  onLocationInput(e) {
    this.setData({ location: e.detail.value })
  },

  onTimeToggle(e) {
    const time = e.currentTarget.dataset.time
    const selected = this.data.selectedTimes.slice()
    const idx = selected.indexOf(time)
    if (idx > -1) {
      selected.splice(idx, 1)
    } else {
      selected.push(time)
    }
    this.setData({ selectedTimes: selected })
  },

  onBudgetMinInput(e) {
    this.setData({ budgetMin: e.detail.value })
  },

  onBudgetMaxInput(e) {
    this.setData({ budgetMax: e.detail.value })
  },

  onRequirementsInput(e) {
    this.setData({ specialRequirements: e.detail.value })
  },

  async onSubmit() {
    const { childAge, childGender, serviceCategory, specificService, serviceType, location, selectedTimes, budgetMin, budgetMax, specialRequirements } = this.data

    const age = parseInt(childAge, 10)
    if (!childAge || isNaN(age) || age < 1 || age > 18) {
      wx.showToast({ title: '请输入有效的孩子年龄(1-18)', icon: 'none' })
      return
    }
    if (!serviceCategory) {
      wx.showToast({ title: '请选择服务类别', icon: 'none' })
      return
    }
    if (!serviceType) {
      wx.showToast({ title: '请选择服务方式', icon: 'none' })
      return
    }

    const payload = {
      childAge: age,
      childGender: childGender || undefined,
      serviceCategory,
      specificService: specificService || undefined,
      serviceType,
      location: location || undefined,
      preferredTime: selectedTimes.length > 0 ? selectedTimes : undefined,
      budgetMin: budgetMin ? parseInt(budgetMin, 10) : null,
      budgetMax: budgetMax ? parseInt(budgetMax, 10) : null,
      specialRequirements: specialRequirements || undefined
    }

    this.setData({ submitting: true })
    try {
      await post('/api/demands', payload)
      wx.showToast({ title: '发布成功', icon: 'success' })
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/demands/index' })
      }, 1500)
    } catch (err) {
      console.error('onSubmit error:', err)
    } finally {
      this.setData({ submitting: false })
    }
  },

  onCancel() {
    wx.navigateBack({ fail: () => wx.switchTab({ url: '/pages/home/index' }) })
  }
})
