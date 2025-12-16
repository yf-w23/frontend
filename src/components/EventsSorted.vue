<template>
  <div class="app-container">
    <!-- 侧边栏 - 与DataDashboard保持一致 -->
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
      <div class="events-analysis">
        <h1 class="dashboard-title">待确认故障</h1>
        
        <div class="filters card">
          <div class="filter-group">
            <label for="eventDate">日期</label>
            <input 
              id="eventDate" 
              type="date" 
              class="filter-input"
              v-model="eventDate"
            />
          </div>
          <div class="filter-group">
            <label for="eventType">事件类型</label>
            <select 
              id="eventType" 
              v-model="eventType" 
              class="filter-input"
            >
              <option value="">全部类型</option>
              <option v-for="type in eventTypes" :value="type" :key="type">{{ type }}</option>
            </select>
          </div>
          <button @click="applyFilters" class="filter-button">
            <i class="fas fa-filter"></i> 筛选
          </button>
        </div>

        <div class="table-container card">
          <table class="data-table">
            <thead>
              <tr>
                <th>事件名称</th>
                <th>日期</th>
                <th>类型</th>
                <th>文件数</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="folder in paginatedFolders" :key="folder.name">
                <td>{{ folder.name }}</td>
                <td>{{ folder.date }}</td>
                <td>{{ folder.type }}</td>
                <td>{{ folder.files.length }}</td>
                <td>
                  <button @click="showChart(folder)" class="action-button">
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
          <span class="page-indicator">第 {{ page }} 页 / 共 {{ Math.ceil(filteredFolders.length / perPage) }} 页</span>
          <button 
            @click="nextPage" 
            :disabled="page * perPage >= filteredFolders.length" 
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
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import * as echarts from 'echarts'

const eventFolders = ref([])
const eventDate = ref('')
const eventType = ref('')
const eventTypes = ref([])
const page = ref(1)
const perPage = 20
const showChartFlag = ref(false)
const currentChartData = ref({})

// 获取事件文件夹列表
const fetchEventFolders = async () => {
  try {
    const response = await axios.get('http://localhost:5000/api/sorted', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    
    eventFolders.value = response.data.folders.map(folder => ({
      name: folder,
      files: [],
      date: extractDateFromFolderName(folder),
      type: extractTypeFromFolderName(folder)
    }))
    
    // 提取所有事件类型
    eventTypes.value = [...new Set(eventFolders.value.map(f => f.type))]
    
    // 为每个文件夹获取文件
    eventFolders.value.forEach(async (folder) => {
      await fetchFolderFiles(folder.name)
    })
  } catch (err) {
    console.error('获取事件文件夹失败:', err)
  }
}

// 从文件夹名提取日期
const extractDateFromFolderName = (folderName) => {
  const dateMatch = folderName.match(/\d{4}-\d{2}-\d{2}/)
  return dateMatch ? dateMatch[0] : ''
}

// 从文件夹名提取类型
const extractTypeFromFolderName = (folderName) => {
  return folderName.split('_')[0] || '其他'
}

// 获取文件夹内的文件
const fetchFolderFiles = async (folderName) => {
  try {
    const response = await axios.get(`http://localhost:5000/api/sorted/${folderName}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    
    const folder = eventFolders.value.find(f => f.name === folderName)
    if (folder) {
      folder.files = response.data.files
    }
  } catch (err) {
    console.error(`获取文件夹 ${folderName} 文件失败:`, err)
  }
}

// 过滤文件夹
const filteredFolders = computed(() => {
  return eventFolders.value.filter(folder => {
    const matchesDate = !eventDate.value || folder.date.includes(eventDate.value)
    const matchesType = !eventType.value || folder.type === eventType.value
    return matchesDate && matchesType
  })
})

// 分页文件夹
const paginatedFolders = computed(() => {
  const start = (page.value - 1) * perPage
  const end = start + perPage
  return filteredFolders.value.slice(start, end)
})

// 应用筛选
const applyFilters = () => {
  page.value = 1
}

// 翻页函数
const prevPage = () => {
  if (page.value > 1) {
    page.value--
  }
}

const nextPage = () => {
  if (page.value * perPage < filteredFolders.value.length) {
    page.value++
  }
}

// 显示图表
const showChart = async (folder) => {
  try {
    // 获取两个文件的数据
    const [file1, file2] = folder.files
    const response1 = await axios.get(`http://localhost:5000/api/sorted/${folder.name}/${file1}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    
    const response2 = await axios.get(`http://localhost:5000/api/sorted/${folder.name}/${file2}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('access_token')}`
      }
    })
    
    // 解析CSV数据
    const parseCSV = (csv) => {
      const rows = csv.split('\n').filter(row => row.trim())
      // eslint-disable-next-line
      const headers = rows[0].split(',')
      const data = rows.slice(1).map(row => {
        const values = row.split(',')
        return {
          timestamp: values[0],
          value: parseFloat(values[1])
        }
      })
      return data
    }
    
    const data1 = parseCSV(response1.data.csv)
    const data2 = parseCSV(response2.data.csv)
    
    currentChartData.value = {
      folderName: folder.name,
      file1: file1,
      file2: file2,
      data1: data1,
      data2: data2
    }
    
    showChartFlag.value = true
    
    // 渲染图表
    setTimeout(() => {
      renderChart()
    }, 0)
  } catch (err) {
    console.error(`渲染文件夹 ${folder.name} 图表失败:`, err)
  }
}

// 渲染图表
const renderChart = () => {
  const chartDom = document.getElementById('chart')
  const myChart = echarts.init(chartDom)
  
  const option = {
    dataZoom: [
    {
      type: 'inside',  // 内置缩放（支持鼠标滚轮缩放）
      xAxisIndex: 0,   // 控制第一个 x 轴
      start: 0,        // 初始缩放范围：0%
      end: 100 / 25,   // 初始缩放范围：4%（因为 100% / 25 = 4%）
    },
    {
      type: 'slider',  // 显示滑动条
      xAxisIndex: 0,
      start: 0,
      end: 100 / 25,
    }
    ],
    title: {
      text: `${currentChartData.value.folderName} 事件数据对比`,
      left: 'center',
      textStyle: {
        color: '#333',
        fontWeight: 'bold'
      }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(50, 50, 50, 0.9)',
      borderColor: '#333',
      textStyle: {
        color: '#fff'
      }
    },
    legend: {
      data: [currentChartData.value.file1, currentChartData.value.file2],
      bottom: 10
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '15%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: currentChartData.value.data1.map(item => item.timestamp),
      axisLine: {
        lineStyle: {
          color: '#666'
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLine: {
        lineStyle: {
          color: '#666'
        }
      }
    },
    series: [
      {
        name: currentChartData.value.file1,
        type: 'line',
        data: currentChartData.value.data1.map(item => item.value),
        smooth: true,
        lineStyle: {
          width: 1,
          color: '#4285f4'
        },
        itemStyle: {
          color: '#4285f4'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(66, 133, 244, 0.3)' },
            { offset: 1, color: 'rgba(66, 133, 244, 0.1)' }
          ])
        }
      },
      {
        name: currentChartData.value.file2,
        type: 'line',
        data: currentChartData.value.data2.map(item => item.value),
        smooth: true,
        lineStyle: {
          width: 1,
          color: '#fbbc05'
        },
        itemStyle: {
          color: '#fbbc05'
        },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(251, 188, 5, 0.3)' },
            { offset: 1, color: 'rgba(251, 188, 5, 0.1)' }
          ])
        }
      }
    ]
  }
  
  myChart.setOption(option)
  
  window.addEventListener('resize', function() {
    myChart.resize()
  })
}

onMounted(() => {
  fetchEventFolders()
})
</script>

<style scoped>
/* 共用样式 - 与DataDashboard保持一致 */
.app-container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  position: fixed; /* 固定定位 */
  height: 100vh; /* 全屏高度 */
  background: #2c3e50;
  color: white;
  padding: 20px 0;
}

.sidebar-header {
  padding: 0 20px 20px;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.sidebar-nav {
  margin-top: 20px;
}

.nav-item {
  display: block;
  padding: 12px 20px;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  transition: all 0.3s;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.1);
  color: white;
}

.nav-item.active {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.nav-item i {
  margin-right: 10px;
  width: 20px;
  text-align: center;
}

.main-content {
  flex: 1;
  padding: 20px;
  margin-left: 220px;   /* 确保内容不会和侧边栏重叠 */
  background: #f5f7fa;
}

.dashboard-title {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 30px;
  font-weight: 600;
}

/* 卡片样式 */
.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 20px;
  margin-bottom: 20px;
}

/* 筛选区域 */
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: flex-end;
  padding: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  min-width: 200px;
}

.filter-group label {
  margin-bottom: 8px;
  font-weight: 500;
  color: #555;
}

.filter-input {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.filter-input:focus {
  border-color: #4285f4;
  outline: none;
  box-shadow: 0 0 0 2px rgba(66, 133, 244, 0.2);
}

.filter-button {
  background-color: #4285f4;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.3s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-button:hover {
  background-color: #3367d6;
}

/* 表格样式 */
.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th {
  background-color: #f5f7fa;
  color: #555;
  font-weight: 600;
  text-align: left;
  padding: 12px 15px;
  border-bottom: 2px solid #e1e5eb;
}

.data-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #e1e5eb;
  color: #333;
}

.data-table tr:hover {
  background-color: #f9f9f9;
}

/* 操作按钮 */
.action-button {
  background-color: #f1f3f4;
  color: #5f6368;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
  margin-right: 8px;
}

.action-button:hover {
  background-color: #e8eaed;
  color: #202124;
}

/* 下载链接 */
.download-link {
  color: #4285f4;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  transition: color 0.2s;
  font-size: 13px;
  padding: 8px 12px;
  border-radius: 4px;
  margin-right: 8px;
}

.download-link:hover {
  color: #3367d6;
  text-decoration: underline;
  background-color: #f1f3f4;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 15px 20px;
}

.pagination-button {
  background-color: #f1f3f4;
  color: #5f6368;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-button:hover:not(:disabled) {
  background-color: #e8eaed;
  color: #202124;
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-indicator {
  color: #555;
  font-weight: 500;
}

/* 图表容器 */
.chart-container {
  position: relative;
  padding: 20px;
}

.close-chart-button {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #f1f3f4;
  color: #5f6368;
  border: none;
  padding: 5px 10px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 5px;
}

.close-chart-button:hover {
  background-color: #e8eaed;
  color: #202124;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .filters {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-group {
    min-width: 100%;
  }
  
  .filter-button {
    width: 100%;
    justify-content: center;
  }
  
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
  
  .action-button, .download-link {
    margin-bottom: 5px;
  }
}
</style>