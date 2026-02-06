import confetti from 'canvas-confetti'

/**
 * @description: 处理表格数据，添加x,y,id等信息
 * @param tableData 表格数据
 * @param localRowCount 每一行有多少个元素
 * @returns 处理后的表格数据
 */
export function filterData(tableData: any[], localRowCount: number) {
  const dataLength = tableData.length
  let j = 0
  for (let i = 0; i < dataLength; i++) {
    if (i % localRowCount === 0) {
      j++
    }
    tableData[i].x = (i % localRowCount) + 1
    tableData[i].y = j
    tableData[i].id = i
    // 是否中奖
  }

  return tableData
}

/**
 * 从剩余的卡片中随机抽取一张，确保不重复
 * @param cardIndexArr 已被选中的卡片索引数组，用于去重
 * @param tableLength 卡片总数
 * @param personId 用户ID（当前未使用，预留扩展）
 * @returns 返回一个未被选中的卡片索引
 */
export function selectCard(cardIndexArr: number[], tableLength: number, personId: number): number {
  // 生成一个 [0, tableLength - 1) 范围内的随机整数
  const cardIndex = Math.floor(Math.random() * (tableLength - 1))
  // 如果生成的索引已被选中，则递归重新抽取
  if (cardIndexArr.includes(cardIndex)) {
    return selectCard(cardIndexArr, tableLength, personId)
  }
  return cardIndex
}

export function confettiFire() {
  const duration = 3 * 1000
  const end = Date.now() + duration
  ;(function frame() {
    // launch a few confetti from the left edge
    confetti({
      particleCount: 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
    })
    // and launch a few from the right edge
    confetti({
      particleCount: 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
    })

    // keep going until we are out of time
    if (Date.now() < end) {
      requestAnimationFrame(frame)
    }
  })()
  centerFire(0.25, {
    spread: 26,
    startVelocity: 55,
  })
  centerFire(0.2, {
    spread: 60,
  })
  centerFire(0.35, {
    spread: 100,
    decay: 0.91,
    scalar: 0.8,
  })
  centerFire(0.1, {
    spread: 120,
    startVelocity: 25,
    decay: 0.92,
    scalar: 1.2,
  })
  centerFire(0.1, {
    spread: 120,
    startVelocity: 45,
  })
}

function centerFire(particleRatio: number, opts: any) {
  const count = 200
  confetti({
    origin: { y: 0.7 },
    ...opts,
    particleCount: Math.floor(count * particleRatio),
  })
}
