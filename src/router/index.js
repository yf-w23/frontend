import Vue from 'vue'
import VueRouter from 'vue-router'
// 引入四个页面组件
import LoginPage from '@/components/LoginPage.vue'
import DataDashboard from '@/components/DataDashboard.vue' 
import EventsAnalysis from '@/components/EventsAnalysis.vue'
import EventsSorted from '@/components/EventsSorted.vue'
import ReadMe from '@/components/ReadMe.vue'

Vue.use(VueRouter)

// 定义路由列表
const routes = [
  { path: '/', name: 'Login', component: LoginPage },
  { path: '/dashboard', name: 'Dashboard', component: DataDashboard },
  { path: '/events', name: 'Events', component: EventsAnalysis },
  { path: '/sorted', name: 'EventsSorted', component: EventsSorted },
  { path: '/rme', name: 'ReadMe', component: ReadMe }
]

// 创建路由器对象
const router = new VueRouter({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

export default router