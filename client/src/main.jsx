import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, Protected } from './auth';
import { Nav } from './components';
import Home from './pages/Home';
import Quizzes from './pages/Quizzes';
import { Login, Register } from './pages/Auth';
import Editor from './pages/Editor';
import Take from './pages/Take';
import Result from './pages/Result';
import Dashboard from './pages/Dashboard';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider>
    <Nav />
    <main className="wrap">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quizzes" element={<Quizzes />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/create" element={<Protected><Editor /></Protected>} />
        <Route path="/quizzes/:id/edit" element={<Protected><Editor /></Protected>} />
        <Route path="/quizzes/:id/take" element={<Protected><Take /></Protected>} />
        <Route path="/results/:id" element={<Protected><Result /></Protected>} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="*" element={<div className="center"><h1>Page not found</h1><Link className="btn" to="/">Go home</Link></div>} />
      </Routes>
    </main>
  </AuthProvider></BrowserRouter>
);
