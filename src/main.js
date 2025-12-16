// Vue 2 的引入方式
import Vue from 'vue'
// 引入根组件 App
import App from './App.vue'
// 引入路由
import router from './router'
// 引入 axios
import axios from 'axios'

axios.defaults.baseURL = 'http://localhost:5000' // 后端接口地址

// 将 axios 挂载到 Vue 原型上，组件可以通过 this.$axios 使用
Vue.prototype.$axios = axios

// 创建 Vue 实例（Vue 2 方式）
new Vue({
  router,
  render: h => h(App)
}).$mount('#app')