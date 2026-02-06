<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import type { Ref } from 'vue'
import type { IPersonConfig, IPrizeConfig } from '@/types/storeType'
import { useSphereAnimation } from '@/components/LotteryTable'
import StarsBackground from '@/components/StarsBackground/index.vue'
import OptionsButton from '@/components/OptionsButton/index.vue'
import { fakerZH_CN as faker } from '@faker-js/faker'

const allPersonList = ref<IPersonConfig[]>([])
const prizeList = ref<IPrizeConfig[]>([
    {
        name: '一等奖',
        probability: 1,
        stock: 1,
        avatar: '',
    },
    {
        name: '二等奖',
        probability: 20,
        stock: 1,
        avatar: '',
    },
    {
        name: '三等奖',
        probability: 50,
        stock: 1,
        avatar: '',
    },
    {
        name: '谢谢参与',
        probability: 70,
        stock: 1,
        avatar: '',
    },
])

onMounted(() => {
    allPersonList.value = Array.from({ length: 100 }, (_, index) => ({
        id: index + 1,
        uuid: faker.string.uuid(),
        name: faker.person.fullName(),
        avatar: faker.image.avatar(),
        prizeList: [],
    }))
})

const {
    enterLotteryLocal,
    startLotteryLocal,
    stopLotteryLocal,
    continueLotteryLocal,
    quitLotteryLocal,
    containerRef,
    currentStatus,
    isLoading,
} = useSphereAnimation({
    rowCount: ref(17),
    allPersonList,
    prizeList,
})


</script>
<template>
    <div class="home">
        <div ref="containerRef" class="lottery-table">
            <OptionsButton :currentStatus="currentStatus" :enterLottery="enterLotteryLocal"
                :startLottery="startLotteryLocal" :stopLottery="stopLotteryLocal"
                :continueLottery="continueLotteryLocal" :quitLottery="quitLotteryLocal" :isLoading="isLoading" />
        </div>
        <StarsBackground />
        <!-- {{ prizeList }} -->
    </div>
</template>
<style scoped lang="less">
:deep(.lottery-table) {
    // width: 100%;
    // height: 100%;

    .card-name {
        position: absolute;
        top: 40px;
        left: 0px;
        right: 0;
        font-weight: bold;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        z-index: 2;
        color: #fff;
    }
}

#menu {
    position: absolute;
    z-index: 100;
    width: 100%;
    bottom: 50px;
    text-align: center;
    margin: 0 auto;
    font-size: 32px;
}

.home {
    width: 100%;
    height: 100vh;

    background: #282a36;
}
</style>
