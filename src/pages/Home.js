import React, { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api'; 

function Home() {
  const [books, setBooks] = useState([]);
  const [history, setHistory] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [openSections, setOpenSections] = useState(['books', 'history', 'admin']);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'asc' }); // 👈 排序配置
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingId, setEditingId] = useState(null);
  
  const [editForm, setEditForm] = useState({ title: '', author: '', isbn: '', publish_date: '', price: '', is_borrowed: false });
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', publish_date: '', price: '', is_borrowed: false });

  const fetchData = () => {
    axios.get('http://127.0.0.1:8000/api/books/').then(res => setBooks(res.data));
    api.get('/api/my-history/').then(res => setHistory(res.data)).catch(() => {});
    api.get('/api/me/').then(res => setIsAdmin(res.data.is_staff)).catch(() => setIsAdmin(false));
  };

  useEffect(() => { fetchData(); }, []);

  // 👈 核心：添加排序触发函数
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleLogout = () => {
    if (window.confirm("确定要退出系统吗？")) {
      localStorage.clear();
      window.location.href = '/login';
    }
  };

  const toggleSection = (id) => {
    setOpenSections(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    api.post('/api/books/', newBook).then(() => {
      alert("新书录入成功！");
      setNewBook({ title: '', author: '', isbn: '', publish_date: '', price: '', is_borrowed: false });
      fetchData();
    }).catch(() => alert("添加失败，请检查字段格式"));
  };

  const handleUpdate = (id) => {
    api.patch(`/api/books/${id}/`, editForm).then(() => {
      setEditingId(null);
      fetchData();
      alert("信息已同步至数据库");
    }).catch(() => alert("更新失败"));
  };

  const handleDelete = (id) => {
    if (window.confirm("确定删除该书籍吗？")) {
      api.delete(`/api/books/${id}/`).then(() => fetchData());
    }
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return alert("请先勾选书籍");
    if (window.confirm(`确认批量下架 ${selectedIds.length} 本书？`)) {
      Promise.all(selectedIds.map(id => api.delete(`/api/books/${id}/`)))
        .then(() => { setSelectedIds([]); fetchData(); alert("批量删除成功"); });
    }
  };

  const filteredBooks = books.filter(b => {
    const term = searchTerm.toLowerCase();
    return b.id.toString().includes(term) || b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term);
  });

  // 👈 核心：改进排序逻辑，支持所有列
  const sortedBooks = [...filteredBooks].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div style={{ padding: '20px', maxWidth: '1450px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '2px solid #1890ff', paddingBottom: '10px' }}>
        <h1 style={{ margin: 0, color: '#1890ff' }}>📚 智慧图书馆“上帝视角”全能系统</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>🚪 退出系统</button>
      </div>

      <div style={styles.section}>
        <div style={styles.header} onClick={() => toggleSection('books')}>
          <span>📖 全部藏书目录 ({filteredBooks.length})</span>
          <input placeholder="🔍 搜索 ID、书名、作者..." onChange={e => setSearchTerm(e.target.value)} style={styles.searchInput} onClick={e => e.stopPropagation()} />
        </div>
        {openSections.includes('books') && (
          <div style={styles.content}>
            {isAdmin && <button onClick={handleBatchDelete} style={styles.batchDelBtn}>🔥 批量下架</button>}
            <table style={styles.table}>
              <thead style={{ background: '#f5f5f5', cursor: 'pointer' }}>
                <tr>
                  {isAdmin && <th>选</th>}
                  {/* 👈 核心：在表头添加点击排序事件 */}
                  <th onClick={() => requestSort('id')}>ID {sortConfig.key === 'id' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}</th>
                  <th onClick={() => requestSort('title')}>书名 {sortConfig.key === 'title' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}</th>
                  <th onClick={() => requestSort('author')}>作者 {sortConfig.key === 'author' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}</th>
                  <th>ISBN</th>
                  <th>出版日期</th>
                  <th onClick={() => requestSort('price')}>价格 {sortConfig.key === 'price' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : '↕'}</th>
                  <th>状态</th>
                  <th>操作</th>
                  {isAdmin && <th>操控</th>}
                </tr>
              </thead>
              <tbody>
                {sortedBooks.map(b => (
                  <tr key={b.id} style={{ borderBottom: '1px solid #eee' }}>
                    {isAdmin && <td><input type="checkbox" checked={selectedIds.includes(b.id)} onChange={() => setSelectedIds(prev => prev.includes(b.id)?prev.filter(i=>i!==b.id):[...prev, b.id])} /></td>}
                    <td>{b.id}</td>
                    {editingId === b.id ? (
                      <>
                        <td><input value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} style={styles.tableInput} /></td>
                        <td><input value={editForm.author} onChange={e => setEditForm({...editForm, author: e.target.value})} style={styles.tableInput} /></td>
                        <td><input value={editForm.isbn} onChange={e => setEditForm({...editForm, isbn: e.target.value})} style={styles.tableInput} /></td>
                        <td><input type="date" value={editForm.publish_date} onChange={e => setEditForm({...editForm, publish_date: e.target.value})} style={styles.tableInput} /></td>
                        <td><input type="number" step="0.01" value={editForm.price} onChange={e => setEditForm({...editForm, price: e.target.value})} style={styles.tableInput} /></td>
                        <td><select value={editForm.is_borrowed} onChange={e => setEditForm({...editForm, is_borrowed: e.target.value === 'true'})}><option value="false">在馆</option><option value="true">已借出</option></select></td>
                        <td><button onClick={() => handleUpdate(b.id)} style={styles.saveBtn}>💾 保存</button></td>
                      </>
                    ) : (
                      <>
                        <td>{b.title}</td><td>{b.author}</td><td>{b.isbn}</td><td>{b.publish_date}</td><td>￥{b.price}</td>
                        <td style={{ color: b.is_borrowed ? 'red' : 'green', fontWeight: 'bold' }}>{b.is_borrowed ? '借出' : '在馆'}</td>
                        <td><button onClick={() => api.post(`/api/books/${b.id}/${b.is_borrowed?'return_book':'borrow'}/`).then(()=>fetchData())} style={styles.actionBtn}>{b.is_borrowed ? '还书' : '借书'}</button></td>
                      </>
                    )}
                    {isAdmin && (
                      <td>
                        <button onClick={() => {setEditingId(b.id); setEditForm(b)}} style={styles.iconBtn}>✏️</button>
                        <button onClick={() => handleDelete(b.id)} style={{ ...styles.iconBtn, color: 'red' }}>🗑️</button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div style={styles.section}>
        <div style={styles.header} onClick={() => toggleSection('history')}>📜 我的借阅历史记录</div>
        {openSections.includes('history') && (
          <div style={styles.content}>
            <table style={styles.table}>
              <thead><tr><th>书名</th><th>日期</th><th>状态</th></tr></thead>
              <tbody>{history.map(h => (<tr key={h.id}><td>{h.book_name}</td><td>{new Date(h.borrow_date).toLocaleString()}</td><td>{h.return_date?'已还':'借阅中'}</td></tr>))}</tbody>
            </table>
          </div>
        )}
      </div>

      {isAdmin && (
        <div style={{ ...styles.section, borderColor: '#cf1322' }}>
          <div style={styles.headerAdmin} onClick={() => toggleSection('admin')}>🛠️ 管理员全字段录入</div>
          {openSections.includes('admin') && (
            <div style={styles.content}>
              <form onSubmit={handleAddBook} style={styles.gridForm}>
                <div style={styles.formItem}><label>书名</label><input value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} required /></div>
                <div style={styles.formItem}><label>作者</label><input value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} required /></div>
                <div style={styles.formItem}><label>ISBN</label><input value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} required /></div>
                <div style={styles.formItem}><label>价格</label><input type="number" step="0.01" value={newBook.price} onChange={e => setNewBook({...newBook, price: e.target.value})} required /></div>
                <div style={styles.formItem}><label>出版日期</label><input type="date" value={newBook.publish_date} onChange={e => setNewBook({...newBook, publish_date: e.target.value})} required /></div>
                <div style={styles.formItem}><label>借阅状态</label><label style={{ fontWeight:'normal' }}><input type="checkbox" checked={newBook.is_borrowed} onChange={e => setNewBook({...newBook, is_borrowed: e.target.checked})} /> 初始借出</label></div>
                <button type="submit" style={styles.addBtn}>确认上架</button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  section: { marginBottom: '15px', border: '1px solid #ddd', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  header: { padding: '15px', background: '#f8f9fa', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold' },
  headerAdmin: { padding: '15px', background: '#fff1f0', color: '#cf1322', cursor: 'pointer', fontWeight: 'bold' },
  content: { padding: '20px', background: '#fff' },
  table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
  gridForm: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' },
  formItem: { display: 'flex', flexDirection: 'column', gap: '5px' },
  tableInput: { width: '95%', padding: '4px', boxSizing: 'border-box' },
  searchInput: { padding: '8px 15px', width: '300px', borderRadius: '20px', border: '1px solid #ddd' },
  logoutBtn: { padding: '8px 16px', background: '#f0f0f0', border: '1px solid #ccc', borderRadius: '4px', cursor: 'pointer' },
  addBtn: { background: '#cf1322', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', gridColumn: 'span 3', padding: '12px' },
  saveBtn: { background: '#52c41a', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' },
  batchDelBtn: { marginBottom: '15px', background: '#333', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' },
  iconBtn: { border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px', padding: '0 5px' },
  actionBtn: { padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', background: '#e6f7ff', border: '1px solid #91d5ff' }
};

export default Home;