Component({
  properties: {
    text: {
      type: String,
      value: '暂无数据'
    },
    buttonText: {
      type: String,
      value: ''
    },
    buttonUrl: {
      type: String,
      value: ''
    }
  },

  methods: {
    handleAction() {
      if (this.data.buttonUrl) {
        wx.navigateTo({ url: this.data.buttonUrl })
      }
      this.triggerEvent('action')
    }
  }
})
