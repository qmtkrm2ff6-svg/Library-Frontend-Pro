import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function Register() {
  const [formData, setFormData] = useState({ username: '', password: '', email: '' });
  const navigate = useNavigate();

  const handleRegister = (e) => {
    e.preventDefault();
    // 即使 email 为空字符串，后端逻辑通常也能处理
    axios.post('http://127.0.0.1:8000/api/register/', formData)
      .then(() => {
        alert("读者证办好啦！请登录系统。");
        navigate('/login'); 
      })
      .catch(err => {
        console.error(err);
        alert("注册失败，可能用户名已被占用");
      });
  };

  return (
    <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f0f2f5' }}>
      <div style={{ padding: '30px', background: 'white', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center' }}>
        <h2>📝 新读者办证</h2>
        <form onSubmit={handleRegister}>
          <div style={{ marginBottom: '10px' }}>
            <input 
              type="text" placeholder="用户名" required
              onChange={e => setFormData({...formData, username: e.target.value})} 
              style={{ padding: '10px', width: '250px' }} 
            />
          </div>
          <div style={{ marginBottom: '10px' }}>
            {/* 👈 去掉了 required，改为选填 */}
            <input 
              type="email" placeholder="邮箱 (选填)" 
              onChange={e => setFormData({...formData, email: e.target.value})} 
              style={{ padding: '10px', width: '250px' }} 
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <input 
              type="password" placeholder="密码" required
              onChange={e => setFormData({...formData, password: e.target.value})} 
              style={{ padding: '10px', width: '250px' }} 
            />
          </div>
          <button type="submit" style={{ padding: '10px 20px', background: '#52c41a', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}>
            确认注册
          </button>
        </form>
        <p 
          onClick={() => navigate('/login')} 
          style={{ cursor: 'pointer', color: '#888', fontSize: '14px', marginTop: '15px' }}
        >
          已有账号？直接登录
        </p>
      </div>
    </div>
  );
}

export default Register;