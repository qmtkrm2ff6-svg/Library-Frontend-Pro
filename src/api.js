import axios from 'axios';

// 1. 创建一个 axios 实例
const api = axios.create({
  baseURL: 'http://127.0.0.1:8000',
});

// 2. 请求拦截器：每次发请求前自动戴上“钥匙”
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`; //
  }
  return config;
}, (error) => Promise.reject(error));

// 3. 响应拦截器：魔法核心
api.interceptors.response.use(
  (response) => response, // 正常响应直接通过
  async (error) => {
    const originalRequest = error.config;

    // 如果返回 401 且这个请求还没被重试过
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // 标记该请求正在重试，防止死循环

      try {
        const refreshToken = localStorage.getItem('refresh_token');
        
        // 带着 refresh token 去换新 access token
        const res = await axios.post('http://127.0.0.1:8000/api/token/refresh/', {
          refresh: refreshToken,
        });

        if (res.status === 200) {
          // 4. 拿到新钥匙，更新本地存储
          localStorage.setItem('access_token', res.data.access);
          
          // 5. 修改之前失败的请求头，换上新钥匙重新发送
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // 如果连 refresh 也过期了，只能强制下线
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;