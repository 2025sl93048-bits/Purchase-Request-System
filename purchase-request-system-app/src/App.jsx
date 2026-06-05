import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BomMRP from './pages/BomMRP';
import StockMatching from './pages/StockMatching';
import PurchasePlan from './pages/PurchasePlan';
import PurchaseRequest from './pages/PurchaseRequest';
import Approval from './pages/Approval';
import Status from './pages/Status';
import Reports from './pages/Reports';
import Chatbot from './components/Chatbot';
import './App.css';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname}
      style={{ background: 'var(--bg)', minHeight: 'calc(100vh - var(--nav-h))', animation: 'fadeIn .3s ease both' }}>
      <Routes>
        <Route path="/login"    element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/bom"      element={<ProtectedRoute allowedDepts={['PRODUCTION','WAREHOUSE','PURCHASE','FINANCE']}><BomMRP /></ProtectedRoute>} />
        <Route path="/stock"    element={<ProtectedRoute allowedDepts={['WAREHOUSE','PURCHASE','FINANCE']}><StockMatching /></ProtectedRoute>} />
        <Route path="/purchase-plan"    element={<ProtectedRoute allowedDepts={['WAREHOUSE','PURCHASE','FINANCE']}><PurchasePlan /></ProtectedRoute>} />
        <Route path="/purchase-request" element={<ProtectedRoute allowedDepts={['PURCHASE','FINANCE']}><PurchaseRequest /></ProtectedRoute>} />
        <Route path="/approval" element={<ProtectedRoute allowedDepts={['FINANCE']}><Approval /></ProtectedRoute>} />
        <Route path="/status"   element={<ProtectedRoute><Status /></ProtectedRoute>} />
        <Route path="/reports"  element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="*"         element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <AnimatedRoutes />
        <Chatbot />
      </BrowserRouter>
    </AuthProvider>
  );
}
