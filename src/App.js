// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Home from './pages/Home';
import Register from './pages/Register'; // 👈 确保导入了

function App() {
  const isAuthenticated = !!localStorage.getItem('access_token');

  return (
    <Router>
      <Routes>
        {/* 1. 登录页 */}
        <Route path="/login" element={<Login />} />

        {/* 2. 注册页 - 必须像这样独立一行，不要嵌套在别的 Route 里 */}
        <Route path="/register" element={<Register />} />

        {/* 3. 首页保护逻辑 */}
        <Route 
          path="/" 
          element={isAuthenticated ? <Home /> : <Navigate to="/login" replace />} 
        />

        {/* 4. 自动回退 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;