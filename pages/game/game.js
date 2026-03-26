import MahjongEngine from '../../utils/mahjong/engine'
import SocketManager from '../../utils/socket'

const app = getApp()

Page({
  data: {
    myHand: [],
    discardPool: [],
    opponents: [
      { handCount: 13 },
      { handCount: 13 },
      { handCount: 13 },
    ],
    selectedTile: null,
    showActions: false,
    actions: { peng: false, gang: false, hu: false },
  },

  onLoad() {
    this.engine = new MahjongEngine()
    this.socket = SocketManager.getInstance()
    this.initGame()
    this.listenSocket()
  },

  onUnload() {
    this.socket.disconnect()
  },

  initGame() {
    // 初始发牌（本地演示用，实际由服务端分配）
    const hand = this.engine.dealInitialHand(13)
    this.setData({ myHand: hand })
  },

  listenSocket() {
    this.socket.on('game_update', (data) => {
      // 处理服务端推送的游戏状态
      this.handleGameUpdate(data)
    })
    this.socket.on('action_required', (data) => {
      this.setData({ showActions: true, actions: data.actions })
    })
  },

  handleGameUpdate(data) {
    // 根据服务端数据更新本地状态
    const { discardPool, opponents } = data
    this.setData({ discardPool, opponents })
  },

  selectTile(e) {
    const index = e.currentTarget.dataset.index
    const myHand = this.data.myHand.map((tile, i) => ({
      ...tile,
      selected: i === index && !tile.selected,
    }))
    const selectedTile = myHand[index].selected ? index : null
    this.setData({ myHand, selectedTile })
  },

  discard() {
    const index = this.data.selectedTile
    if (index === null) return
    const myHand = [...this.data.myHand]
    const [discarded] = myHand.splice(index, 1)
    const discardPool = [...this.data.discardPool, discarded]
    this.setData({ myHand, discardPool, selectedTile: null })
    this.socket.send('discard', { tile: discarded })
  },

  drawTile() {
    const tile = this.engine.drawTile()
    const myHand = [...this.data.myHand, tile]
    this.setData({ myHand })
    this.socket.send('draw', {})
  },

  doPeng() {
    this.socket.send('peng', {})
    this.setData({ showActions: false })
  },

  doGang() {
    this.socket.send('gang', {})
    this.setData({ showActions: false })
  },

  doHu() {
    this.socket.send('hu', {})
    this.setData({ showActions: false })
    wx.showModal({ title: '恭喜', content: '你胡了！', showCancel: false })
  },

  doPass() {
    this.socket.send('pass', {})
    this.setData({ showActions: false })
  },

  onCanvasTouchStart(e) {
    // 预留 Canvas 交互入口
  },
})
