const { parseJSON, formatPrice } = require('../../utils/util')

Component({
  properties: {
    teacher: {
      type: Object,
      value: {}
    }
  },

  observers: {
    'teacher': function (t) {
      if (!t || !t.id) return
      const profile = t.profile || {}

      const skillsList = parseJSON(profile.skills, [])
      const displaySkills = skillsList.slice(0, 4)
      const extraSkillsCount = Math.max(0, skillsList.length - 4)

      const ratingRound = Math.round(profile.ratingAvg || 0)
      const nameChar = t.name ? t.name.charAt(0) : '?'

      let rateText = ''
      if (profile.hourlyRateMin != null && profile.hourlyRateMax != null) {
        rateText = `${formatPrice(profile.hourlyRateMin)}-${formatPrice(profile.hourlyRateMax)}/时`
      } else if (profile.hourlyRateMin != null) {
        rateText = `${formatPrice(profile.hourlyRateMin)}起/时`
      }

      this.setData({
        skillsList,
        displaySkills,
        extraSkillsCount,
        ratingRound,
        nameChar,
        rateText
      })
    }
  },

  data: {
    skillsList: [],
    displaySkills: [],
    extraSkillsCount: 0,
    ratingRound: 0,
    nameChar: '?',
    rateText: ''
  },

  methods: {
    handleTap() {
      this.triggerEvent('tap', { teacher: this.data.teacher })
    }
  }
})
