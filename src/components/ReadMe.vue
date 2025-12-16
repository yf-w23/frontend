<template>
  <div class="app-container">
    <!-- 侧边栏（保持不变） -->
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
      <div class="readme">
        <h1 class="dashboard-title">使用说明</h1>

        <div class="pdf-container card">
          <!-- 使用 iframe + #toolbar=0 隐藏所有工具栏 -->
          <iframe
            :src="pdfUrl"
            width="100%"
            height="800px"
            class="pdf-iframe"
            frameborder="0"
          >
            <p>
              您的浏览器不支持内嵌 PDF，
              <a :href="pdfUrl.split('#')[0]" target="_blank" class="download-link">
                <i class="fas fa-download"></i> 点击下载
              </a>
            </p>
          </iframe>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// PDF 路径 + 参数：隐藏工具栏、状态栏、导航栏
const pdfUrl = computed(() => {
  const base = '/instructions.pdf'
  return `${base}#toolbar=0&navpanes=0&scrollbar=1&statusbar=0&view=FitH`
})
</script>

<style scoped>
/* 保持原有布局样式 */
.app-container {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 220px;
  position: fixed;
  height: 100vh;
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
  margin-left: 220px;
  background: #f5f7fa;
}

.readme {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.dashboard-title {
  color: #2c3e50;
  text-align: center;
  margin-bottom: 30px;
  font-weight: 600;
}

.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
  padding: 20px;
  margin-bottom: 20px;
}

.pdf-container {
  overflow: hidden;
  border-radius: 8px;
  height: 820px; /* 固定高度，避免滚动条干扰 */
}

.pdf-iframe {
  border: none;
  display: block;
  width: 100%;
  height: 100%;
}

/* 下载链接 fallback 样式 */
.download-link {
  color: #4285f4;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-weight: 500;
}

.download-link:hover {
  text-decoration: underline;
  color: #3367d6;
}

/* 响应式 */
@media (max-width: 768px) {
  .pdf-container {
    height: 600px;
  }
}
</style>