const auth = require('../../utils/auth')

Page({
  data: {
    username: '',
    name: '',
    role: '',
    phone: '',
    city: '',
    password: '',
    confirmPassword: '',
    roleIndex: -1,
    roles: ['家长', '老师'],
    loading: false
  },

  onInputUsername(e) {
    this.setData({ username: e.detail.value })
  },

  onInputName(e) {
    this.setData({ name: e.detail.value })
  },

  onRoleChange(e) {
    const idx = e.detail.value
    this.setData({
      roleIndex: idx,
      role: this.data.roles[idx]
    })
  },

  onInputPhone(e) {
    this.setData({ phone: e.detail.value })
  },

  onInputCity(e) {
    this.setData({ city: e.detail.value })
  },

  onInputPassword(e) {
    this.setData({ password: e.detail.value })
  },

  onInputConfirmPassword(e) {
    this.setData({ confirmPassword: e.detail.value })
  },

  async onRegister() {
    const { username, name, role, phone, city, password, confirmPassword } = this.data

    if (!username || !name || !password) {
      wx.showToast({ title: '请填写必填项', icon: 'none' })
      return
    }
    if (password !== confirmPassword) {
      wx.showToast({ title: '两次密码不一致', icon: 'none' })
      return
    }
    if (password.length < 6) {
      wx.showToast({ title: '密码至少6位', icon: 'none' })
      return
    }

    this.setData({ loading: true })
    try {
      await auth.register({ username, name, role, phone, city, password })
      wx.showToast({ title: '注册成功', icon: 'success' })
      setTimeout(() => {
        wx.switchTab({ url: '/pages/home/index' })
      }, 500)
    } catch (e) {
      // error already shown by request.js
    } finally {
      this.setData({ loading: false })
    }
  },

  goLogin() {
    wx.navigateBack()
  }
})
