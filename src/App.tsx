import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SchoolProvider } from './context/SchoolContext';
import { HomePage } from './pages/HomePage';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage';
import { Toast } from './components/Toast';

export const App: React.FC = () => {
  return (
    <SchoolProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </SchoolProvider>
  );
};

export default App;
