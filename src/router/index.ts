import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/Home.vue'),
    },
    {
      path: '/ai-wedding',
      name: 'ai-wedding',
      component: () => import('@/views/AiWedding.vue'),
    },
  ],
})

export default router
