const { STATUS_MAP, STATUS_COLOR_MAP } = require('../../utils/util')

Component({
  properties: {
    status: {
      type: String,
      value: ''
    },
    type: {
      type: String,
      value: ''
    }
  },

  observers: {
    'status': function (status) {
      const s = status || ''
      this.setData({
        label: STATUS_MAP[s] || s || '',
        bgColor: STATUS_COLOR_MAP[s] || '#9CA3AF'
      })
    }
  },

  data: {
    label: '',
    bgColor: '#9CA3AF'
  }
})
