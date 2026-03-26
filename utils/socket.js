/**
 * WebSocket 管理器（单例）
 * 负责：连接/断开、消息收发、自动重连
 */

const SERVER_URL = 'wss://your-server.com/mahjong' // TODO: 替换为实际服务端地址

class SocketManager {
  constructor() {
    this.socket = null
    this.listeners = {}
    this.connected = false
    this.reconnectTimer = null
  }

  static getInstance() {
    if (!SocketManager._instance) {
      SocketManager._instance = new SocketManager()
    }
    return SocketManager._instance
  }

  connect(roomId, playerId) {
    const url = `${SERVER_URL}?room=${roomId}&player=${playerId}`
    this.socket = wx.connectSocket({ url })

    this.socket.onOpen(() => {
      this.connected = true
      console.log('[Socket] 已连接')
      clearTimeout(this.reconnectTimer)
    })

    this.socket.onMessage(({ data }) => {
      try {
        const msg = JSON.parse(data)
        this._emit(msg.type, msg.payload)
      } catch (e) {
        console.error('[Socket] 消息解析失败', e)
      }
    })

    this.socket.onClose(() => {
      this.connected = false
      console.log('[Socket] 连接断开，3秒后重连...')
      this.reconnectTimer = setTimeout(() => this.connect(roomId, playerId), 3000)
    })

    this.socket.onError((err) => {
      console.error('[Socket] 错误', err)
    })
  }

  send(type, payload) {
    if (!this.connected) {
      console.warn('[Socket] 未连接，消息丢弃:', type)
      return
    }
    this.socket.send({ data: JSON.stringify({ type, payload }) })
  }

  on(event, callback) {
    if (!this.listeners[event]) this.listeners[event] = []
    this.listeners[event].push(callback)
  }

  off(event, callback) {
    if (!this.listeners[event]) return
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
  }

  _emit(event, data) {
    const cbs = this.listeners[event] || []
    cbs.forEach(cb => cb(data))
  }

  disconnect() {
    clearTimeout(this.reconnectTimer)
    if (this.socket) this.socket.close({})
    this.connected = false
  }
}

SocketManager._instance = null

export default SocketManager
