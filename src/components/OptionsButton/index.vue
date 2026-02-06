<script setup lang="ts">
import { toRefs } from 'vue'
// import { useI18n } from 'vue-i18n'
import { LotteryStatus } from '@/components/LotteryTable/types'

interface Props {
  currentStatus: LotteryStatus
  enterLottery: () => void
  startLottery: () => void
  stopLottery: () => void
  continueLottery: () => void
  quitLottery: () => void
  isLoading: boolean
}
const props = defineProps<Props>()

const {
  currentStatus,
  enterLottery,
  startLottery,
  stopLottery,
  continueLottery,
  quitLottery,
  isLoading,
} = toRefs(props)
console.log('currentStatus', currentStatus)
</script>

<template>
  <div id="menu">
    <button
      v-if="currentStatus === LotteryStatus.init"
      class="btn-neon"
      @click="enterLottery"
      v-loading="isLoading"
    >
      进入抽奖
    </button>

    <div v-if="currentStatus === LotteryStatus.ready" class="start" v-loading="isLoading">
      <button class="btn-stars" @click="startLottery">
        <strong>开始抽奖</strong>
        <div id="container-stars">
          <div id="stars" />
        </div>

        <div id="glow">
          <div class="circle" />
          <div class="circle" />
        </div>
      </button>
    </div>

    <button
      v-if="currentStatus === LotteryStatus.running"
      class="btn-neon btn glass btn-lg"
      @click="stopLottery"
      v-loading="isLoading"
    >
      <strong>停止抽奖</strong>
    </button>

    <div v-if="currentStatus === LotteryStatus.end" class="flex justify-center gap-6 enStop">
      <div class="start">
        <button class="btn-stars" @click="continueLottery" v-loading="isLoading">
          <strong>继续抽奖</strong>
          <div id="container-stars">
            <div id="stars" />
          </div>

          <div id="glow">
            <div class="circle" />
            <div class="circle" />
          </div>
        </button>
      </div>

      <div class="start">
        <button class="btn-stars btn-cancel" @click="quitLottery" v-loading="isLoading">
          <strong>放弃抽奖</strong>
          <div id="container-stars">
            <div id="stars" />
          </div>

          <div id="glow">
            <div class="circle" />
            <div class="circle" />
          </div>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
@import './index.less';
</style>
