const auth = require('./utils/auth')

App({
  onLaunch() {
    this.checkLogin()
  },

  async checkLogin() {
    const token = wx.getStorageSync('token')
    if (!token) return
    try {
      const user = await auth.checkAuth()
      if (user) {
        this.globalData.userInfo = user
      }
    } catch (e) {
      wx.removeStorageSync('token')
      wx.removeStorageSync('userInfo')
    }
  },

  globalData: {
    userInfo: null
  }
})
