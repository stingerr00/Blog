import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Auth from './Auth';
import Blog from './Blog';
import PostDetail from './PostDetail';
import Profile from './Profile';
import UserProfile from './UserProfile';
import CreatePost from './CreatePost';
import Subscriptions from './Subscriptions';


export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  const fetchCurrentUser = async (authToken) => {
    try {
      const response = await axios.get('http' + '://' + '127.0.0.1:8000/users/me', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      setUser(response.data);
    } catch (err) {
      console.error("СБОЙ В APP:", err.response?.data || err);
      // logout(); 
    }
  };

  useEffect(() => {
    if (token) {
      fetchCurrentUser(token);
    }
  }, [token]);

  const login = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    fetchCurrentUser(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route 
          path="/auth" 
          element={!token ? <Auth onLogin={login} /> : <Navigate to="/" replace />} 
        />
        
        <Route 
          path="/" 
          element={token ? <Blog onLogout={logout} currentUser={user} /> : <Navigate to="/auth" replace />} 
        />
        
        <Route 
          path="/post/create" 
          element={token ? <CreatePost /> : <Navigate to="/auth" replace />} 
        />
        
        <Route 
          path="/posts/:id" 
          element={token ? <PostDetail /> : <Navigate to="/auth" replace />} 
        />
        
        <Route 
          path="/profile" 
          element={token ? <Profile /> : <Navigate to="/auth" replace />} 
        />
        
        <Route 
          path="/user/:id" 
          element={token ? <UserProfile /> : <Navigate to="/auth" replace />} 
        />

        <Route 
          path="/subscriptions" 
          element={token ? <Subscriptions /> : <Navigate to="/auth" replace />} 
        />

        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}