import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import SplashScreen from './pages/SplashScreen';
import Onboarding from './pages/Onboarding';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import Login from './pages/Login';
import Home from './pages/Home';
import GroupDetails from './pages/GroupDetails';
import AddExpense from './pages/AddExpense';
import ScanReceipt from './pages/ScanReceipt';
import Reports from './pages/Reports';
import Account from './pages/Account';
import CreateGroup from './pages/CreateGroup';
import { AuthProvider } from './contexts/AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="App">
          <Routes>
            <Route path="/" element={<SplashScreen />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<Home />} />
            <Route path="/groups/new" element={<CreateGroup />} />
            <Route path="/groups/:id" element={<GroupDetails />} />
            <Route path="/expenses/add" element={<AddExpense />} />
            <Route path="/expenses/scan" element={<ScanReceipt />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/account" element={<Account />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;