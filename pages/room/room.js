const app = getApp()

Page({
  data: {
    roomId: '',
    isHost: false,
    isReady: false,
    canStart: false,
    players: [
      { name: '', ready: false },
      { name: '', ready: false },
      { name: '', ready: false },
      { name: '', ready: false },
    ],
  },

  onLoad(options) {
    if (options.mode === 'create') {
      this.createRoom()
    } else {
      this.showJoinDialog()
    }
  },

  createRoom() {
    const roomId = Math.floor(100000 + Math.random() * 900000).toString()
    this.setData({ roomId, isHost: true })
    app.globalData.roomId = roomId
    // TODO: 连接 WebSocket，通知服务端创建房间
  },

  showJoinDialog() {
    wx.showModal({
      title: '加入房间',
      editable: true,
      placeholderText: '请输入6位房间号',
      success: (res) => {
        if (res.confirm && res.content) {
          this.setData({ roomId: res.content })
          app.globalData.roomId = res.content
          // TODO: 连接 WebSocket，加入房间
        } else {
          wx.navigateBack()
        }
      },
    })
  },

  toggleReady() {
    const isReady = !this.data.isReady
    this.setData({ isReady })
    // TODO: 发送准备状态到服务端
  },

  startGame() {
    if (!this.data.canStart) return
    wx.navigateTo({ url: '/pages/game/game' })
  },
})
