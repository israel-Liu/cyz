/**
 * 麻将核心引擎（川渝子规则）
 * 负责：牌组管理、发牌、胡牌判断、碰/杠检测
 */

// 川渝子：万/条/筒 各1-9，风牌东南西北，中发白
const SUITS = ['万', '条', '筒']
const HONORS = ['东', '南', '西', '北', '中', '发', '白']

export default class MahjongEngine {
  constructor() {
    this.deck = []
    this.buildDeck()
    this.shuffle()
  }

  buildDeck() {
    this.deck = []
    // 数字牌 x4
    for (const suit of SUITS) {
      for (let num = 1; num <= 9; num++) {
        for (let i = 0; i < 4; i++) {
          this.deck.push({ suit, num, display: `${num}${suit}`, id: `${num}${suit}_${i}` })
        }
      }
    }
    // 字牌 x4
    for (const honor of HONORS) {
      for (let i = 0; i < 4; i++) {
        this.deck.push({ suit: 'honor', num: null, display: honor, id: `${honor}_${i}` })
      }
    }
  }

  shuffle() {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]
    }
    this.drawIndex = 0
  }

  dealInitialHand(count = 13) {
    const hand = this.deck.slice(this.drawIndex, this.drawIndex + count)
    this.drawIndex += count
    return this.sortHand(hand)
  }

  drawTile() {
    if (this.drawIndex >= this.deck.length) return null
    return this.deck[this.drawIndex++]
  }

  sortHand(hand) {
    const suitOrder = { '万': 0, '条': 1, '筒': 2, 'honor': 3 }
    return [...hand].sort((a, b) => {
      const so = suitOrder[a.suit] - suitOrder[b.suit]
      if (so !== 0) return so
      return (a.num || 0) - (b.num || 0)
    })
  }

  // 检测是否可以碰（手牌中有2张相同的牌）
  canPeng(hand, tile) {
    const count = hand.filter(t => t.display === tile.display).length
    return count >= 2
  }

  // 检测是否可以杠（手牌中有3张相同的牌）
  canGang(hand, tile) {
    const count = hand.filter(t => t.display === tile.display).length
    return count >= 3
  }

  // 简化版胡牌判断（基础实现，后续可扩展）
  canHu(hand) {
    if (hand.length % 3 !== 2) return false
    return this._checkHu([...hand])
  }

  _checkHu(hand) {
    // 尝试每张牌作为将（对子）
    const seen = new Set()
    for (let i = 0; i < hand.length; i++) {
      const key = hand[i].display
      if (seen.has(key)) continue
      seen.add(key)
      // 找另一张相同的牌作将
      const pairIdx = hand.findIndex((t, idx) => idx !== i && t.display === key)
      if (pairIdx === -1) continue
      const rest = hand.filter((_, idx) => idx !== i && idx !== pairIdx)
      if (this._canFormMelds(rest)) return true
    }
    return false
  }

  _canFormMelds(tiles) {
    if (tiles.length === 0) return true
    const sorted = this.sortHand(tiles)
    const first = sorted[0]
    // 尝试刻子（三张相同）
    const sameCount = sorted.filter(t => t.display === first.display).length
    if (sameCount >= 3) {
      let removed = 0
      const rest = sorted.filter(t => {
        if (removed < 3 && t.display === first.display) { removed++; return false }
        return true
      })
      if (this._canFormMelds(rest)) return true
    }
    // 尝试顺子（连续三张数字牌，同花色）
    if (first.suit !== 'honor' && first.num <= 7) {
      const n1 = first
      const n2 = sorted.find(t => t.suit === n1.suit && t.num === n1.num + 1)
      const n3 = sorted.find(t => t.suit === n1.suit && t.num === n1.num + 2)
      if (n2 && n3) {
        const rest = sorted.filter(t => t !== n1 && t !== n2 && t !== n3)
        if (this._canFormMelds(rest)) return true
      }
    }
    return false
  }
}
