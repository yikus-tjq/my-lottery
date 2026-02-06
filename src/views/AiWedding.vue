<template>
  <div>
    <h1 class="text-3xl font-bold text-center my-8">婚礼发言分类助手</h1>
    <div class="bg-white p-8 rounded-lg shadow-md">
      <div class="flex justify-between items-center">
        <label for="prompts" class="block text-lg font-medium text-gray-700"
          >请输入发言内容（每行一条）：</label
        >
        <button
          @click="classify"
          class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
        >
          分类
        </button>
      </div>
      <textarea
        class="w-full h-32 mt-4 p-2 border border-gray-300 rounded-md"
        placeholder="输入发言内容..."
        v-model="input"
      ></textarea>
      <div id="result" class="mt-8">{{ result }}</div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { classifyWeddingSpeech } from '@/hooks/aiBot'
import { ref, onMounted } from 'vue'

const input = ref('')
const result = ref('')

function classify() {
  const prompts = input.value
    .split('\n')
    .map((item) => item.trim())
    .filter((item) => item)
  if (!prompts.length) {
    result.value = '请输入发言内容'
    return
  }
  classifyWeddingSpeech(prompts).then((res) => {
    result.value = res
  })
}
</script>
