import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/gestion-programaciones',
    },
    {
      path: '/gestion-programaciones',
      name: 'gestion-programaciones',
      component: () => import('../views/GestionProgramacionesView.vue'),
    },
    {
      path: '/diagrama',
      name: 'diagrama',
      component: () => import('../views/DiagramaView.vue'),
    },
    {
      path: '/grupos',
      name: 'grupos',
      component: () => import('../views/GruposView.vue'),
    },
    {
      path: '/maquinas',
      name: 'maquinas',
      component: () => import('../views/MaquinasView.vue'),
    },
    {
      path: '/placas',
      name: 'placas',
      component: () => import('../views/PlacasView.vue'),
    },
    {
      path: '/programaciones',
      name: 'programaciones',
      component: () => import('../views/ProgramacionesView.vue'),
    },
  ],
})

export default router
