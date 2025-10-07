import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'react-toastify/dist/ReactToastify.css';

import AppNavbar from './components/shared/NavBar.js';
import EmployeeList from './components/employees/EmployeeList.js';
import DepartmentList from './components/departments/DepartmentList.js';
import './App.css';

function App() {
    return (
        <Router>
            <div className="App">
                <AppNavbar />

                <main className="container-fluid px-0">
                    <Routes>
                        <Route path="/" element={<Navigate to="/employees" replace />} />
                        <Route path="/employees" element={<EmployeeList />} />
                        <Route path="/departments" element={<DepartmentList />} />
                    </Routes>
                </main>

                <ToastContainer
                    position="top-right"
                    autoClose={5000}
                    hideProgressBar={false}
                    newestOnTop={false}
                    closeOnClick
                    rtl={false}
                    pauseOnFocusLoss
                    draggable
                    pauseOnHover
                    theme="light"
                />
            </div>
        </Router>
    );
}

export default App;