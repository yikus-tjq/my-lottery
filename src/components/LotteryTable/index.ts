import { ref, onMounted, nextTick, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import { initTableData } from './utils/table'
import { useThreeJs } from './threeJs'
import { LotteryStatus } from './types.ts'

interface SphereAnimationOptions {
  allPersonList?: Ref<IPersonConfig[]>
  rowCount?: Ref<number>
  prizeList?: Ref<IPrizeConfig[]>
}

export function useSphereAnimation(opt: SphereAnimationOptions) {
  const { allPersonList = ref([]), rowCount = ref(0), prizeList = ref([]) } = opt
  const tableData = ref<IPersonConfig[]>([])
  const isInitialDone = ref<boolean>(false)
  const containerRef = ref<HTMLDivElement>()
  const currentStatus = ref<LotteryStatus>(LotteryStatus.init) // 0为初始状态， 1为抽奖准备状态，2为抽奖中状态，3为抽奖结束状态
  const isLoading = ref<boolean>(false)

  let enterLotteryLocal = ref<() => Promise<void>>(() => Promise.resolve())
  let startLotteryLocal = ref(() => {})
  let stopLotteryLocal = ref<() => Promise<void>>(() => Promise.resolve())
  let continueLotteryLocal = ref<() => Promise<void>>(() => Promise.resolve())
  let quitLotteryLocal = ref(() => {})
  let onUnmountedLocal = ref(() => {})

  onMounted(async () => {
    await nextTick()
    if (!containerRef.value) {
      return
    }
    const {
      transform,
      initThreeJs,
      animation,
      randomBallData,
      enterLottery,
      startLottery,
      stopLottery,
      continueLottery,
      quitLottery,
      onUnmounted,
    } = useThreeJs({
      containerRef,
      currentStatus,
      isLoading,
      allPersonList,
      prizeList,
    })
    enterLotteryLocal.value = enterLottery
    startLotteryLocal.value = startLottery
    stopLotteryLocal.value = stopLottery
    continueLotteryLocal.value = continueLottery
    quitLotteryLocal.value = quitLottery
    onUnmountedLocal.value = onUnmounted

    init(initThreeJs, animation, randomBallData)
  })

  onUnmounted(() => {
    onUnmountedLocal.value()
  })

  function init(
    initThreeJs: (dataList: IPersonConfig[]) => void,
    animation: () => void,
    randomBallData: () => void,
  ) {
    const startTime = Date.now()
    const maxWaitTime = 2000 // 2秒
    const checkAndInit = () => {
      if (allPersonList.value.length > 0 || Date.now() - startTime >= maxWaitTime) {
        console.log('初始化完成')
        tableData.value = initTableData({
          allPersonList: allPersonList.value,
          rowCount: rowCount.value,
        })
        initThreeJs(tableData.value)
        animation()
        containerRef.value!.style.color = `#00000000`
        randomBallData()
        isInitialDone.value = true
      } else {
        console.log('等待人员列表数据...')
        // 继续等待
        setTimeout(checkAndInit, 100) // 每100毫秒检查一次
      }
    }
    checkAndInit()
  }

  return {
    enterLotteryLocal,
    startLotteryLocal,
    stopLotteryLocal,
    continueLotteryLocal,
    quitLotteryLocal,
    containerRef,
    currentStatus,
    isLoading,
  }
}
