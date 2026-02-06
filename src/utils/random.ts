/**
 * 浏览器端加密安全洗牌（无需指定抽取数量）
 * @param array 要洗牌的数组
 * @returns 洗牌后的新数组
 */
function shuffleBrowserCrypto<T>(array: T[]): T[] {
  const newArray = [...array]
  if (newArray.length <= 1) return newArray

  // 遍历数组，每轮生成一个随机索引
  for (let i = newArray.length - 1; i > 0; i--) {
    // 步骤1：生成一个 32 位无符号加密随机数（仅需1个）
    const randomBuffer = new Uint32Array(1) // 长度1表示只生成1个随机数
    crypto.getRandomValues(randomBuffer)

    // 步骤2：将随机数映射到 [0, i] 范围（核心：动态适配当前i的范围）
    const randomIndex = randomBuffer[0] % (i + 1)

    // 步骤3：交换元素
    ;[newArray[i], newArray[randomIndex]] = [newArray[randomIndex], newArray[i]]
  }
  return newArray
}

/**
 * @description 从源数组中随机获取指定数量的元素
 * @param {Array} sourceArray 源数组
 * @param {number} count 要获取的元素数量
 * @returns {Array} 随机获取的元素
 */

export function getRandomElements<T>(sourceArray: T[], count: number): T[] {
  if (count <= 0) return []
  if (count >= sourceArray.length) {
    return shuffleBrowserCrypto([...sourceArray])
  } // 抽全部=洗牌

  const newArray = [...sourceArray]
  const result: T[] = []

  // 抽取 count 个元素，每轮选一个随机索引加入结果，然后从原数组移除
  for (let i = 0; i < count; i++) {
    const randomBuffer = new Uint32Array(1)
    crypto.getRandomValues(randomBuffer)
    const randomIndex = randomBuffer[0] % newArray.length

    // 添加选中的元素到结果数组
    result.push(newArray[randomIndex])
    // 从原数组中移除已选中的元素，避免重复选择
    newArray.splice(randomIndex, 1)
  }

  return result
}

/**
 * @description 根据概率从数组中随机选择一个元素
 * @param {Array} sourceArray 源数组
 * @param {string} probabilityField 概率字段名称
 * @returns {any} 根据概率随机选择的元素
 */
export function getRandomElementByProbability<T extends Record<string, any>>(
  sourceArray: T[],
  probabilityField: string = 'probability',
): T {
  if (sourceArray.length === 0) {
    throw new Error('Source array cannot be empty')
  }

  // 提取概率值并验证
  const probabilities = sourceArray.map((item) => {
    const prob = item[probabilityField]
    if (typeof prob !== 'number' || prob < 0) {
      throw new Error(
        `Invalid probability value for field "${probabilityField}" in item: ${JSON.stringify(item)}`,
      )
    }
    return prob
  })

  // 计算概率总和
  const totalProbability = probabilities.reduce((sum, prob) => sum + prob, 0)

  // 生成一个0到totalProbability之间的随机数
  const randomBuffer = new Uint32Array(1)
  crypto.getRandomValues(randomBuffer)
  const randomValue = (randomBuffer[0] / 0xffffffff) * totalProbability

  // 根据概率选择元素
  let cumulativeProbability = 0
  for (let i = 0; i < sourceArray.length; i++) {
    cumulativeProbability += probabilities[i]
    if (randomValue <= cumulativeProbability) {
      return sourceArray[i]
    }
  }

  // 以防万一，返回最后一个元素
  return sourceArray[sourceArray.length - 1]
}

// const prizes = [
//   { name: '一等奖', probability: 1 },
//   { name: '二等奖', probability: 20 },
//   { name: '三等奖', probability: 50 },
//   { name: '谢谢参与', probability: 70 },
// ]

// let map: Record<string, number> = {}
// for (let i = 0; i < 10000; i++) {
//   // 根据概率抽取一个奖品
//   const selectedPrize = getRandomElementByProbability(prizes, 'probability')
//   map[selectedPrize.name] = (map[selectedPrize.name] || 0) + 1
// }
// console.log(map)
