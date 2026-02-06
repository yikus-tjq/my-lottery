import { ref, nextTick } from 'vue'
import type { Ref } from 'vue'
// import { html, render } from 'lit-html'
import { CSS3DObject, CSS3DRenderer } from 'three-css3d'
import { log, PerspectiveCamera, Scene } from 'three'
import type { Material, Object3D } from 'three'
import { TrackballControls } from 'three/examples/jsm/controls/TrackballControls.js'
import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import { useElementPosition, useElementStyle } from '@/hooks/useElement'
import type { TargetType } from './types'
import { LotteryStatus } from './types'
import { createSphereVertices, createTableVertices } from './utils/table'
import { selectCard, confettiFire } from './utils/index'
import { rgba } from '@/utils/color'
import * as TWEEN from '@tweenjs/tween.js'
import { useToast } from 'vue-toast-notification'
import { getRandomElementByProbability, getRandomElements } from '@/utils/random'

interface IThreeJsOpt {
  containerRef: Ref<HTMLDivElement | undefined>
  allPersonList: Ref<IPersonConfig[]>
  prizeList: Ref<IPrizeConfig[]>
  currentStatus: Ref<LotteryStatus>
  isLoading: Ref<boolean>
}

export function useThreeJs(opt: IThreeJsOpt) {
  const toast = useToast()

  const { containerRef, allPersonList, prizeList, currentStatus, isLoading } = opt

  // three初始值
  const ballRotationY = ref(0)
  const canOperate = ref(true)
  const cameraZ = ref(3000)
  const scene = ref<Scene | undefined>(new Scene())
  const camera = ref<PerspectiveCamera>()
  const renderer = ref<CSS3DRenderer>()
  const controls = ref<TrackballControls>()
  const objects = ref<InstanceType<typeof CSS3DObject>[]>([])
  const targets: TargetType = {
    grid: [],
    helix: [],
    table: [],
    sphere: [],
  }

  // 页面配置

  const patternList = ref<number[]>([
    21, 38, 55, 54, 53, 70, 87, 88, 89, 23, 40, 57, 74, 91, 92, 76, 59, 42, 25, 24, 27, 28, 29, 46,
    63, 62, 61, 78, 95, 96, 97, 20, 19, 31, 48, 66, 67, 84, 101, 100, 32, 33, 93, 65, 82, 99,
  ])
  const patternColor = ref<string>('#1b66c9')
  const cardColor = ref<string>('#ff79c6')
  const cardSize = ref<{ width: number; height: number }>({ width: 140, height: 200 })
  const textSize = ref<number>(30)
  const rowCount = ref<number>(17)
  const tableData = ref<IPersonConfig[]>([])
  const luckyCardList = ref<number[]>([])
  const luckyCount = ref(30)
  const luckyTargets = ref<IPersonConfig[]>([])
  const definiteTime = ref<number>(30000)
  const luckyColor = ref<string>('#ECB1AC')

  const intervalTimer = ref<NodeJS.Timeout | null>(null)

  const isShowAvatar = ref(false)
  const animationFrameId = ref<number | null>(null)

  function initThreeJs(dataList: IPersonConfig[]) {
    const felidView = 40
    const width = window.innerWidth
    const height = window.innerHeight
    const aspect = width / height
    const nearPlane = 1
    const farPlane = 10000
    const WebGLoutput = containerRef.value

    scene.value = new Scene()
    tableData.value = dataList
    camera.value = new PerspectiveCamera(felidView, aspect, nearPlane, farPlane)
    camera.value.position.z = cameraZ.value
    renderer.value = new CSS3DRenderer()
    renderer.value.setSize(width, height * 0.9)

    renderer.value.domElement.style.position = 'absolute'
    // 垂直居中
    // renderer.value.domElement.style.paddingTop = '50px'
    renderer.value.domElement.style.top = '50%'
    renderer.value.domElement.style.left = '50%'
    renderer.value.domElement.style.transform = 'translate(-50%, -50%)'
    WebGLoutput!.appendChild(renderer.value.domElement)

    controls.value = new TrackballControls(camera.value, renderer.value.domElement)
    controls.value.rotateSpeed = 1
    controls.value.staticMoving = true
    controls.value.minDistance = 500
    controls.value.maxDistance = 6000
    controls.value.addEventListener('change', render)

    console.log('controls.value', controls.value)

    const tableLen = tableData.value.length
    for (let i = 0; i < tableLen; i++) {
      const tableDataItem = tableData.value[i]
      if (!tableDataItem) {
        continue
      }
      let element = document.createElement('div')
      element.className = 'element-card'

      const number = document.createElement('div')
      number.className = 'card-id'
      number.textContent = tableDataItem.uuid
      if (isShowAvatar.value) number.style.display = 'none'
      element.appendChild(number)

      const symbol = document.createElement('div')
      symbol.className = 'card-name'
      symbol.textContent = tableDataItem.name
      if (isShowAvatar.value) symbol.className = 'card-name card-avatar-name'
      element.appendChild(symbol)

      // const detail = document.createElement('div')
      // detail.className = 'card-detail'
      // detail.innerHTML = `${tableDataItem.department}<br/>${tableDataItem.identity}`
      // if (isShowAvatar.value)
      //     detail.style.display = 'none'
      // element.appendChild(detail)

      if (isShowAvatar.value) {
        const avatar = document.createElement('img')
        avatar.className = 'card-avatar'
        avatar.src = tableDataItem.avatar
        avatar.alt = 'avatar'
        avatar.style.width = '140px'
        avatar.style.height = '140px'
        element.appendChild(avatar)
      } else {
        const avatarEmpty = document.createElement('div')
        avatarEmpty.style.display = 'none'
        element.appendChild(avatarEmpty)
      }

      element = useElementStyle({
        element,
        person: tableDataItem,
        index: i,
        patternList: patternList.value,
        patternColor: patternColor.value,
        cardColor: cardColor.value,
        cardSize: cardSize.value,
        scale: 1,
        textSize: textSize.value,
        mod: 'default',
      })
      const object = new CSS3DObject(element)
      object.position.x = Math.random() * 4000 - 2000
      object.position.y = Math.random() * 4000 - 2000
      object.position.z = Math.random() * 4000 - 2000
      scene.value.add(object)

      objects.value.push(object)
    }
    // 创建横铺的界面
    const tableVertices = createTableVertices({
      tableData: tableData.value,
      rowCount: rowCount.value,
      cardSize: cardSize.value,
    })
    targets.table = tableVertices
    // 创建球体
    const sphereVertices = createSphereVertices({ objectsLength: objects.value.length })
    targets.sphere = sphereVertices
    window.addEventListener('resize', onWindowResize, false)
    transform(targets.table, 1000)
    render()
  }

  function render() {
    if (renderer.value && camera.value && scene.value) {
      renderer.value.render(scene.value, camera.value)
    }
  }

  /**
   * @description: 窗口大小改变时重新设置渲染器的大小
   */
  function onWindowResize() {
    if (!renderer.value || !camera.value) {
      return
    }
    camera.value.aspect = window.innerWidth / window.innerHeight
    camera.value.updateProjectionMatrix()

    renderer.value.setSize(window.innerWidth, window.innerHeight)
    render()
  }

  /**
   * @description: 位置变换
   * @param targets 目标位置
   * @param duration 持续时间
   */
  function transform(targets: any[], duration: number) {
    TWEEN.removeAll()
    if (intervalTimer.value) {
      clearInterval(intervalTimer.value)
      intervalTimer.value = null
      randomBallData('sphere')
    }

    return new Promise((resolve) => {
      const objLength = objects.value.length
      for (let i = 0; i < objLength; ++i) {
        const object = objects.value[i]
        if (!object) {
          continue
        }
        const target = targets[i]
        new TWEEN.Tween(object.position)
          .to(
            { x: target.position.x, y: target.position.y, z: target.position.z },
            Math.random() * duration + duration,
          )
          .easing(TWEEN.Easing.Exponential.InOut)
          .start()

        new TWEEN.Tween(object.rotation)
          .to(
            { x: target.rotation.x, y: target.rotation.y, z: target.rotation.z },
            Math.random() * duration + duration,
          )
          .easing(TWEEN.Easing.Exponential.InOut)
          .start()
          .onComplete(() => {
            if (luckyCardList.value.length) {
              luckyCardList.value.forEach((cardIndex: any) => {
                const item = objects.value[cardIndex]
                if (item) {
                  useElementStyle({
                    element: item.element,
                    person: {} as any,
                    index: i,
                    patternList: patternList.value,
                    patternColor: patternColor.value,
                    cardColor: cardColor.value,
                    cardSize: cardSize.value,
                    scale: 1,
                    textSize: textSize.value,
                    mod: 'sphere',
                  })
                }
              })
            }
            luckyTargets.value = []
            luckyCardList.value = []
            canOperate.value = true
          })
      }

      // 这个补间用来在位置与旋转补间同步执行，通过onUpdate在每次更新数据后渲染scene和camera
      new TWEEN.Tween({})
        .to({}, duration * 2)
        .onUpdate(render)
        .start()
        .onComplete(() => {
          canOperate.value = true
          resolve('')
        })
    })
  }

  /**
   * [animation update all tween && controls]
   */
  function animation() {
    TWEEN.update()
    if (controls.value) {
      controls.value.update()
    }
    // 设置自动旋转
    // 设置相机位置
    animationFrameId.value = requestAnimationFrame(animation)
  }

  /**
   * @description: 随机替换卡片中的数据（不改变原有的值，只是显示）
   * @param {string} mod 模式
   */
  function randomBallData(mod: 'default' | 'lucky' | 'sphere' = 'default') {
    // 两秒执行一次
    intervalTimer.value = setInterval(() => {
      // 产生随机数数组
      const indexLength = 4
      const cardRandomIndexArr: number[] = []
      const personRandomIndexArr: number[] = []
      for (let i = 0; i < indexLength; i++) {
        // 解决随机元素概率过于不均等问题
        const randomCardIndex = Math.floor(Math.random() * tableData.value.length)
        const randomPersonIndex = Math.floor(Math.random() * allPersonList.value.length)
        if (luckyCardList.value.includes(randomCardIndex)) {
          continue
        }
        cardRandomIndexArr.push(randomCardIndex)
        personRandomIndexArr.push(randomPersonIndex)
      }
      for (let i = 0; i < cardRandomIndexArr.length; i++) {
        const index = cardRandomIndexArr[i]
        const personIndex = personRandomIndexArr[i] || 0
        if (index === undefined || !objects.value[index]) {
          continue
        }
        objects.value[index].element = useElementStyle({
          element: objects.value[index].element,
          person: allPersonList.value[personIndex],
          index,
          patternList: patternList.value,
          patternColor: patternColor.value,
          cardColor: cardColor.value,
          cardSize: { width: cardSize.value.width, height: cardSize.value.height },
          textSize: textSize.value,
          scale: 1,
          mod,
          type: 'change',
        })
      }
    }, 200)
  }

  /**
   * @description: 旋转的动画
   * @param rotateY 绕y轴旋转圈数
   * @param duration 持续时间，单位秒
   */
  function rollBall(rotateY: number, duration: number) {
    TWEEN.removeAll()
    return new Promise((resolve) => {
      if (!scene.value) {
        resolve('')
        return
      }
      scene.value.rotation.y = 0
      ballRotationY.value = Math.PI * rotateY * 1000
      const rotateObj = new TWEEN.Tween(scene.value.rotation)
      rotateObj
        .to(
          {
            // x: Math.PI * rotateX * 1000,
            x: 0,
            y: ballRotationY.value,
            // z: Math.PI * rotateZ * 1000
            z: 0,
          },
          duration * 1000,
        )
        .onUpdate(render)
        .start()
        .onStop(() => {
          resolve('')
        })
        .onComplete(() => {
          resolve('')
        })
    })
  }

  /**
   * @description: 视野转回正面
   */
  function resetCamera() {
    if (!camera.value) {
      return
    }
    new TWEEN.Tween(camera.value.position)
      .to(
        {
          x: 0,
          y: 0,
          z: 3000,
        },
        1000,
      )
      .onUpdate(render)
      .start()
      .onComplete(() => {
        new TWEEN.Tween(camera.value!.rotation)
          .to(
            {
              x: 0,
              y: 0,
              z: 0,
            },
            1000,
          )
          .onUpdate(render)
          .start()
          .onComplete(() => {
            canOperate.value = true
            // camera.value.lookAt(scene.value.position)
            camera.value!.position.y = 0
            camera.value!.position.x = 0
            camera.value!.position.z = 3000
            camera.value!.rotation.x = 0
            camera.value!.rotation.y = 0
            camera.value!.rotation.z = -0
            controls.value!.reset()
          })
      })
  }

  /**
   * @description: 清理资源，避免内存溢出
   */
  function cleanup() {
    // 停止所有Tween动画
    TWEEN.removeAll()

    // 清理动画循环
    if ((window as any).cancelAnimationFrame) {
      ;(window as any).cancelAnimationFrame(animationFrameId.value)
    }
    // 清理随机数定时器
    if (intervalTimer.value) {
      clearInterval(intervalTimer.value)
    }
    intervalTimer.value = null

    // 停止抽奖音乐
    // stopLotteryMusic()

    // // 清理所有音频资源
    // playingAudios.value.forEach((audio) => {
    //     if (!audio.ended && !audio.paused) {
    //         audio.pause()
    //     }
    //     // 释放音频资源
    //     audio.src = ''
    //     audio.load()
    // })
    // playingAudios.value = []

    if (scene.value) {
      scene.value.traverse((object: Object3D) => {
        if ((object as any).material) {
          if (Array.isArray((object as any).material)) {
            ;(object as any).material.forEach((material: Material) => {
              material.dispose()
            })
          } else {
            ;(object as any).material.dispose()
          }
        }
        if ((object as any).geometry) {
          ;(object as any).geometry.dispose()
        }
        if ((object as any).texture) {
          ;(object as any).texture.dispose()
        }
      })
      scene.value.clear()
    }

    if (objects.value) {
      objects.value.forEach((object) => {
        if (object.element) {
          object.element.remove()
        }
      })
      objects.value = []
    }

    if (controls.value) {
      controls.value.dispose()
    }
    //   移除所有事件监听
    window.removeEventListener('resize', onWindowResize)
    scene.value = undefined
    camera.value = undefined
    renderer.value = undefined
    controls.value = undefined
  }

  /**
   * @description: 开始抽奖，由横铺变换为球体（或其他图形）
   * @returns 随机抽取球数据
   */
  /// <IP_ADDRESS>description 进入抽奖准备状态
  async function enterLottery() {
    console.log('进入抽奖')
    if (!canOperate.value) {
      return
    }

    isLoading.value = true
    if (!intervalTimer.value) {
      randomBallData()
    }

    if (patternList.value.length) {
      for (let i = 0; i < patternList.value.length; i++) {
        if (i < rowCount.value * 7) {
          objects.value[patternList.value[i] - 1].element.style.backgroundColor = rgba(
            cardColor.value,
            Math.random() * 0.5 + 0.25,
          )
        }
      }
    }
    canOperate.value = false
    await transform(targets.sphere, 1000)
    currentStatus.value = LotteryStatus.ready
    isLoading.value = false
    rollBall(0.1, 2000)
  }

  /**
   * @description 开始抽奖
   */
  function startLottery() {
    if (!canOperate.value) {
      return
    }

    if (prizeList.value.every((item) => item.stock <= 0)) {
      toast.open({
        message: '奖项已抽完',
        type: 'warning',
        position: 'top-right',
        duration: 4000,
      })
      return
    }

    // 验证是否已抽完全部奖项
    // if (currentPrize.value.isUsed || !currentPrize.value) {
    //   toast.open({
    //     message: i18n.global.t('error.personIsAllDone'),
    //     type: 'warning',
    //     position: 'top-right',
    //     duration: 10000,
    //   })
    //   return
    // }

    // personPool.value = currentPrize.value.isAll ? notThisPrizePersonList.value : notPersonList.value
    // personPool.value = currentPrize.value.isAll
    //   ? [...notThisPrizePersonList.value]
    //   : [...notPersonList.value]
    // // 验证抽奖人数是否还够
    // if (personPool.value.length < currentPrize.value.count - currentPrize.value.isUsedCount) {
    //   toast.open({
    //     message: i18n.global.t('error.personNotEnough'),
    //     type: 'warning',
    //     position: 'top-right',
    //     duration: 10000,
    //   })

    //   return
    // }
    // // 默认置为单次抽奖最大个数
    // luckyCount.value = 30
    // // 还剩多少人未抽
    // let leftover = currentPrize.value.count - currentPrize.value.isUsedCount
    // const customCount = currentPrize.value.separateCount
    // if (customCount && customCount.enable && customCount.countList.length > 0) {
    //   for (let i = 0; i < customCount.countList.length; i++) {
    //     if (customCount.countList[i].isUsedCount < customCount.countList[i].count) {
    //       // 根据自定义人数来抽取
    //       leftover = customCount.countList[i].count - customCount.countList[i].isUsedCount
    //       break
    //     }
    //   }
    // }
    // luckyCount.value = leftover < luckyCount.value ? leftover : luckyCount.value
    // // 重构抽奖函数
    // luckyTargets.value = getRandomElements(personPool.value, luckyCount.value)
    // luckyTargets.value.forEach((item) => {
    //   const index = personPool.value.findIndex((person) => person.id === item.id)
    //   if (index > -1) {
    //     personPool.value.splice(index, 1)
    //   }
    // })
    isLoading.value = true
    luckyTargets.value = getRandomElements(allPersonList.value, 1)
    for (const person of luckyTargets.value) {
      if (!person.prizeList) {
        person.prizeList = []
      }
      const currentPrize = getRandomElementByProbability(
        prizeList.value.filter((item) => item.stock > 0),
      )
      currentPrize.stock--
      // console.log('---------->>>', currentPrize, luckyTargets)
      person.prizeList.push(currentPrize)
    }

    // toast.open({
    //   // message: `现在抽取${currentPrize.value.name} ${leftover}人`,
    //   message: i18n.global.t('error.startDraw', { count: currentPrize.value.name, leftover }),
    //   type: 'default',
    //   position: 'top-right',
    //   duration: 8000,
    // })

    // 开始播放抽奖音乐
    // startLotteryMusic()

    currentStatus.value = LotteryStatus.running

    rollBall(10, 3000)
    if (definiteTime.value) {
      setTimeout(() => {
        if (currentStatus.value === LotteryStatus.running) {
          stopLottery()
        }
      }, definiteTime.value * 1000)
    }
    isLoading.value = false
  }

  /**
   * @description: 停止抽奖，抽出幸运人
   */
  async function stopLottery() {
    if (!canOperate.value) {
      return
    }
    // // 停止抽奖音乐
    // stopLotteryMusic()

    // // 播放结束音效
    // playEndSound()

    //   clearInterval(intervalTimer.value)
    //   intervalTimer.value = null
    canOperate.value = false
    rollBall(0, 1)

    const windowSize = { width: window.innerWidth, height: window.innerHeight }
    luckyTargets.value.forEach((person: IPersonConfig, index: number) => {
      const cardIndex = selectCard(luckyCardList.value, tableData.value.length, person.id)
      luckyCardList.value.push(cardIndex)
      const totalLuckyCount = luckyTargets.value.length
      const item = objects.value[cardIndex]
      console.log('---------->>>', item, person)

      const { xTable, yTable, scale } = useElementPosition(
        item,
        rowCount.value,
        totalLuckyCount,
        { width: cardSize.value.width, height: cardSize.value.height },
        windowSize,
        index,
      )
      new TWEEN.Tween(item.position)
        .to(
          {
            x: xTable,
            y: yTable,
            z: 1000,
          },
          1200,
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .onStart(() => {
          item.element = useElementStyle({
            element: item.element,
            person,
            index: cardIndex,
            patternList: patternList.value,
            patternColor: patternColor.value,
            cardColor: luckyColor.value,
            cardSize: { width: cardSize.value.width, height: cardSize.value.height },
            scale,
            textSize: textSize.value,
            mod: 'lucky',
          })
        })
        .start()
        .onComplete(() => {
          canOperate.value = true
          currentStatus.value = LotteryStatus.end
        })
      new TWEEN.Tween(item.rotation)
        .to(
          {
            x: 0,
            y: 0,
            z: 0,
          },
          900,
        )
        .easing(TWEEN.Easing.Exponential.InOut)
        .start()
        .onComplete(() => {
          // playWinMusic()
          confettiFire()
          resetCamera()
        })
    })
  }

  /**
   * @description: 继续,意味着这抽奖作数，计入数据库
   */
  async function continueLottery() {
    if (!canOperate.value) {
      return
    }
    await enterLottery()
  }

  /**
   * @description: 放弃本次抽奖，回到初始状态
   */
  function quitLottery() {
    enterLottery()
    currentStatus.value = LotteryStatus.init
  }

  function onUnmounted() {
    nextTick(() => {
      cleanup()
    })
    // window.removeEventListener('keydown', listenKeyboard)
  }

  return {
    currentStatus,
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
  }
}
