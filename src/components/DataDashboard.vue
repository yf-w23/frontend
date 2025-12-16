<template>
  <div class="app-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="sidebar-header">配电架空线路磁场行波故障监测系统</div>
      <nav class="sidebar-nav">
        <router-link to="/events" class="nav-item" active-class="active">
          <i class="fas fa-chart-bar"></i> 故障信息
        </router-link>
        <router-link to="/sorted" class="nav-item" active-class="active">
          <i class="fas fa-sort"></i> 待确认故障
        </router-link>
        <router-link to="/dashboard" class="nav-item" active-class="active">
          <i class="fas fa-table"></i> 高频暂态数据
        </router-link>
        <router-link to="/rme" class="nav-item" active-class="active">
          <i class="fas fa-table"></i> 使用说明
        </router-link>
      </nav>
    </div>
  
    <div class="main-content">
      <div class="dashboard">
        <h1 class="dashboard-title">高频暂态数据</h1>
        
        <div class="filters card">
          <div class="filter-group">
            <label for="deviceId">设备号</label>
            <input 
              id="deviceId" 
              v-model="displayDeviceId" 
              placeholder="如: TH0001" 
              class="filter-input"
              @input="onDisplayDeviceIdInput"
            />
          </div>
          <div class="filter-group">
            <label for="date">日期</label>
            <input 
              id="date" 
              v-model="date" 
              type="date" 
              class="filter-input"
            />
          </div>
          <button @click="applyFilters" class="filter-button">
            <i class="fas fa-filter"></i> 筛选
          </button>
        </div>

        <div class="table-container card">
          <table class="data-table">
            <thead>
              <tr>
                <th>文件名</th>
                <th>时间</th>
                <th>设备号</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="file in files" :key="file.filename">
                <td>{{ file.filename }}</td>
                <td>{{ file.parsed_time }}</td>
                <td>{{ displayDeviceIdName(file.device_id) }}</td>
                <td>
                  <button @click="showChart(file.filename)" class="action-button">
                    <i class="fas fa-chart-line"></i> 查看图表
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination card">
          <button 
            @click="prevPage" 
            :disabled="page === 1" 
            class="pagination-button"
          >
            <i class="fas fa-chevron-left"></i> 上一页
          </button>
          <span class="page-indicator">第 {{ page }} 页 / 共 {{ Math.ceil(total / perPage) }} 页</span>
          <button 
            @click="nextPage" 
            :disabled="page * perPage >= total" 
            class="pagination-button"
          >
            下一页 <i class="fas fa-chevron-right"></i>
          </button>
        </div>

        <div v-if="showChartFlag" class="chart-container card">
          <div id="chart" style="width: 100%; height: 400px;"></div>
          <button @click="showChartFlag = false" class="close-chart-button">
            <i class="fas fa-times"></i> 关闭图表
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import * as echarts from 'echarts'

// 设备号映射表（真实ID → 显示ID）
const deviceIdMap = {
  'NT0032': 'TH0001',
  'NT0059': 'TH0002'
}

// 反向映射（显示ID → 真实ID，用于搜索）
const reverseDeviceIdMap = Object.fromEntries(
  Object.entries(deviceIdMap).map(([real, display]) => [display, real])
)

// 响应式数据
const files = ref([])
const page = ref(1)
const total = ref(0)
const perPage = 20
const date = ref('')
const showChartFlag = ref(false)
const chartData = ref([])

// 新增：显示用的设备号（用户输入）
const displayDeviceId = ref('')

// 新增：实际发送给后端的真实设备号
const actualDeviceId = ref('')

// 输入时自动转换
const onDisplayDeviceIdInput = () => {
  const input = displayDeviceId.value.trim().toUpperCase()
  actualDeviceId.value = reverseDeviceIdMap[input] || input  // 有映射则转换，否则原样
}

// 显示设备号（表格中）
const displayDeviceIdName = (realId) => {
  return deviceIdMap[realId] || realId
}

// 加载文件列表
const loadFiles = async () => {
  const params = { page: page.value }
  if (actualDeviceId.value) params.device_id = actualDeviceId.value
  if (date.value) params.date = date.value

  try {
    const response = await axios.get('http://localhost:5000/api/files', { 
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    files.value = response.data.files
    total.value = response.data.total
  } catch (err) {
    console.error('获取文件列表失败:', err)
  }
}

// 翻页
const prevPage = () => {
  if (page.value > 1) {
    page.value--
    loadFiles()
  }
}
const nextPage = () => {
  if (page.value * perPage < total.value) {
    page.value++
    loadFiles()
  }
}

// 应用筛选
const applyFilters = () => {
  page.value = 1
  loadFiles()
}

// 获取CSV并绘图
const showChart = async (filename) => {
  try {
    const response = await axios.get(`http://localhost:5000/api/file_csv/${filename}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    if (response.data.csv) {
      const rows = response.data.csv.split('\n').map(row => row.split(','))
      const data = rows.slice(1).map(row => ({
        index: parseInt(row[0]),
        value: parseFloat(row[1])
      }))
      chartData.value = data
      showChartFlag.value = true

      setTimeout(() => {
        const chartDom = document.getElementById('chart')
        const myChart = echarts.init(chartDom)
        const option = {
          dataZoom: [
            { type: 'inside', xAxisIndex: 0, start: 0, end: 100 / 25 },
            { type: 'slider', xAxisIndex: 0, start: 0, end: 100 / 25 }
          ],
          title: { text: `数据图表 - ${filename}`, textStyle: { color: '#333', fontWeight: 'bold' } },
          tooltip: { trigger: 'axis', backgroundColor: 'rgba(50,50,50,0.9)', textStyle: { color: '#fff' } },
          grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
          xAxis: {
            type: 'category',
            data: data.map(item => item.index),
            axisLine: { lineStyle: { color: '#666' } }
          },
          yAxis: { type: 'value', axisLine: { lineStyle: { color: '#666' } } },
          series: [{
            data: data.map(item => item.value),
            type: 'line',
            smooth: true,
            lineStyle: { width: 1, color: '#4285f4' },
            itemStyle: { color: '#4285f4' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(66, 133, 244, 0.3)' },
                { offset: 1, color: 'rgba(66, 133, 244, 0.1)' }
              ])
            }
          }]
        }
        myChart.setOption(option)
        window.addEventListener('resize', () => myChart.resize())
      }, 0)
    }
  } catch (err) {
    console.error('获取CSV数据失败:', err)
  }
}

onMounted(() => {
  loadFiles()
})
</script>

<style scoped>
/* 样式保持不变 */
.app-container { display: flex; min-height: 100vh; }
.sidebar { width: 220px; position: fixed; height: 100vh; background: #2c3e50; color: white; padding: 20px 0; }
.sidebar-header { padding: 0 20px 20px; font-size: 18px; font-weight: bold; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
.sidebar-nav { margin-top: 20px; }
.nav-item { display: block; padding: 12px 20px; color: rgba(255, 255, 255, 0.8); text-decoration: none; transition: all 0.3s; }
.nav-item:hover { background: rgba(255, 255, 255, 0.1); color: white; }
.nav-item.active { background: rgba(255, 255, 255, 0.2); color: white; }
.nav-item i { margin-right: 10px; width: 20px; text-align: center; }
.main-content { flex: 1; padding: 20px; margin-left: 220px; background: #f5f7fa; }

.dashboard { max-width: 1200px; margin: 0 auto; padding: 20px; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
.dashboard-title { color: #2c3e50; text-align: center; margin-bottom: 30px; font-weight: 600; }

.card { background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.08); padding: 20px; margin-bottom: 20px; }

.filters { display: flex; flex-wrap: wrap; gap: 15px; align-items: flex-end; padding: 20px; }
.filter-group { display: flex; flex-direction: column; flex-grow: 1; min-width: 200px; }
.filter-group label { margin-bottom: 8px; font-weight: 500; color: #555; }
.filter-input { padding: 10px 12px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px; transition: border-color 0.3s; }
.filter-input:focus { border-color: #4285f4; outline: none; box-shadow: 0 0 0 2px rgba(66,133,244,0.2); }
.filter-button { background-color: #4285f4; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; font-weight: 500; transition: background-color 0.3s; display: flex; align-items: center; gap: 8px; }
.filter-button:hover { background-color: #3367d6; }

.table-container { overflow-x: auto; }
.data-table { width: 100%; border-collapse: collapse; }
.data-table th { background-color: #f5f7fa; color: #555; font-weight: 600; text-align: left; padding: 12px 15px; border-bottom: 2px solid #e1e5eb; }
.data-table td { padding: 12px 15px; border-bottom: 1px solid #e1e5eb; color: #333; }
.data-table tr:hover { background-color: #f9f9f9; }

.action-button { background-color: #f1f3f4; color: #5f6368; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer; font-size: 13px; transition: all 0.3s; display: flex; align-items: center; gap: 5px; }
.action-button:hover { background-color: #e8eaed; color: #202124; }

.pagination { display: flex; justify-content: center; align-items: center; gap: 20px; padding: 15px 20px; }
.pagination-button { background-color: #f1f3f4; color: #5f6368; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; gap: 5px; }
.pagination-button:hover:not(:disabled) { background-color: #e8eaed; color: #202124; }
.pagination-button:disabled { opacity: 0.5; cursor: not-allowed; }
.page-indicator { color: #555; font-weight: 500; }

.chart-container { position: relative; padding: 20px; }
.close-chart-button { position: absolute; top: 10px; right: 10px; background-color: #f1f3f4; color: #5f6368; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; transition: all 0.3s; display: flex; align-items: center; gap: 5px; }
.close-chart-button:hover { background-color: #e8eaed; color: #202124; }

@media (max-width: 768px) {
  .filters { flex-direction: column; align-items: stretch; }
  .filter-group { min-width: 100%; }
  .filter-button { width: 100%; justify-content: center; }
  .pagination { flex-direction: column; gap: 10px; }
}
</style>