import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // 👈 必须导入这个钩子

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate(); // 👈 初始化导航功能

  const handleLogin = (e) => {
    e.preventDefault();
    axios.post('http://127.0.0.1:8000/api/login/', { username, password })
      .then(res => {
        // 存储 JWT 双令牌
        localStorage.setItem('access_token', res.data.access);
        localStorage.setItem('refresh_token', res.data.refresh);
        alert("登录成功，欢迎回来！");
        // 使用 window.location 强制刷新页面回到首页，确保 App.js 重新检查权限
        window.location.href = '/'; 
      })
      .catch(err => alert("账号或密码不对哦"));
  };

  return (
    <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f5f7fa' }}>
      <div style={{ padding: '30px', background: 'white', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        <h2>🔑 图书馆系统登录</h2>
        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '10px' }}>
            <input type="text" placeholder="用户名" onChange={e => setUsername(e.target.value)} style={{ padding: '10px', width: '250px' }} />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <input type="password" placeholder="密码" onChange={e => setPassword(e.target.value)} style={{ padding: '10px', width: '250px' }} />
          </div>
          <div style={{ textAlign: 'right', marginBottom: '15px', width: '250px', margin: '0 auto 15px' }}>
            <span 
              onClick={() => alert("请联系管理员重置密码\n管理员邮箱：admin@library.com")} 
              style={{ cursor: 'pointer', color: '#1890ff', fontSize: '12px', textDecoration: 'underline' }}
            >
              忘记密码？
            </span>
          </div>
          <button type="submit" style={{ padding: '10px 20px', background: '#1890ff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>
            立即进入
          </button>
        </form>

        {/* 👈 这里就是你要加的注册入口 */}
        <p 
          onClick={() => navigate('/register')} 
          style={{ cursor: 'pointer', color: '#1890ff', fontSize: '14px', marginTop: '15px', textDecoration: 'underline' }}
        >
          还没账号？点我注册一个
        </p>
      </div>
    </div>
  );
}

export default Login;