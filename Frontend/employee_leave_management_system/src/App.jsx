import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Employees from './components/Employees';
import Leaves from './components/Leaves';
import { api } from './services/api';
import './App.css'; // We'll keep standard reset/variables there or in index.css

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [employees, setEmployees] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all data
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [empList, leaveList] = await Promise.all([
        api.getEmployees(),
        api.getLeaves()
      ]);
      setEmployees(empList || []);
      setLeaves(leaveList || []);
    } catch (err) {
      console.error("Error loading system data:", err);
      setError("Failed to connect to backend microservices. Make sure both Employee Service (port 8080) and Leave Service (port 8081) are running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddEmployee = async (employeeData) => {
    const newEmp = await api.createEmployee(employeeData);
    setEmployees(prev => [...prev, newEmp]);
    return newEmp;
  };

  const handleApplyLeave = async (leaveData) => {
    const leaveRes = await api.applyForLeave(leaveData);
    setLeaves(prev => [...prev, leaveRes]);
    // Refresh employee list to reflect any changes in leave balance
    try {
      const updatedEmployees = await api.getEmployees();
      setEmployees(updatedEmployees || []);
    } catch (e) {
      console.error("Failed to refresh employee balances after leave application", e);
    }
    return leaveRes;
  };

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            employees={employees}
            leaves={leaves}
            loading={loading}
            setActiveTab={setActiveTab}
          />
        );
      case 'employees':
        return (
          <Employees
            employees={employees}
            onAddEmployee={handleAddEmployee}
            loading={loading}
          />
        );
      case 'leaves':
        return (
          <Leaves
            leaves={leaves}
            employees={employees}
            onApplyLeave={handleApplyLeave}
            loading={loading}
          />
        );
      default:
        return <div>Component not found</div>;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {error && (
          <div className="connection-error-banner">
            <div className="error-banner-content">
              <span className="error-icon">⚠️</span>
              <div className="error-text">
                <h4>Backend Communication Offline</h4>
                <p>{error}</p>
              </div>
            </div>
            <button className="btn-retry" onClick={fetchData}>
              🔄 Try Reconnecting
            </button>
          </div>
        )}
        
        {renderActiveComponent()}
      </main>
    </div>
  );
}
