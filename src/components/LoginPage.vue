<template>
    <div class="login-container">
      <div class="login-card">
        <h2 class="login-title">配电架空线路磁场行波故障监测系统</h2>
        <form @submit.prevent="handleLogin" class="login-form">
          <div class="form-group">
            <label class="form-label">账号</label>
            <input 
              v-model="username" 
              type="text" 
              class="form-input"
              placeholder="请输入您的账号"
              required 
            />
          </div>
          <div class="form-group">
            <label class="form-label">密码</label>
            <input 
              v-model="password" 
              type="password" 
              class="form-input"
              placeholder="请输入您的密码"
              required 
            />
          </div>
          <button type="submit" class="login-button">登 录</button>
        </form>
        <p v-if="error" class="error-message">{{ error }}</p>
      </div>
    </div>
</template>
  
<script>
import axios from 'axios'

export default {
  name: 'LoginPage',
  data() {
    return {
      username: '',
      password: '',
      error: ''
    }
  },
  methods: {
    async handleLogin() {
      try {
        const response = await axios.post('http://localhost:5000/api/login', {
          username: this.username,
          password: this.password
        })
        
        if (response.data.access_token) {
          // 存储token到localStorage
          localStorage.setItem('access_token', response.data.access_token)
          // 设置axios默认Authorization头
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.access_token}`
          // 使用 Vue Router 2/3 的方式跳转
          this.$router.push('/events')
        } else {
          this.error = '账号或密码错误'
        }
      } catch (err) {
        console.error(err)
        this.error = '登录失败，请重试'
      }
    }
  }
}
</script>
  
<style scoped>
/* 样式保持不变 */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
  transition: all 0.3s ease;
}

.login-card:hover {
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
}

.login-title {
  text-align: center;
  color: #333;
  margin-bottom: 30px;
  font-size: 24px;
  font-weight: 600;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  color: #555;
  font-weight: 500;
}

.form-input {
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
}

.form-input:focus {
  border-color: #4a90e2;
  box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.2);
  outline: none;
}

.login-button {
  background-color: #4a90e2;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 10px;
}

.login-button:hover {
  background-color: #3a7bc8;
  transform: translateY(-2px);
}

.login-button:active {
  transform: translateY(0);
}

.error-message {
  color: #e74c3c;
  font-size: 14px;
  text-align: center;
  margin-top: 20px;
  padding: 10px;
  background-color: rgba(231, 76, 60, 0.1);
  border-radius: 6px;
}
</style>