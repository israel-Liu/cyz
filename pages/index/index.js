const app = getApp()

Page({
  data: {},

  createRoom() {
    wx.navigateTo({ url: '/pages/room/room?mode=create' })
  },

  joinRoom() {
    wx.navigateTo({ url: '/pages/room/room?mode=join' })
  },
})
