import React from 'react';

export default function Dashboard({ employees, leaves, loading, setActiveTab }) {
  const totalEmployees = employees.length;
  const totalLeaves = leaves.length;
  const approvedLeaves = leaves.filter(l => l.status === 'APPROVED').length;
  const rejectedLeaves = leaves.filter(l => l.status === 'REJECTED').length;

  const totalLeaveDays = leaves
    .filter(l => l.status === 'APPROVED')
    .reduce((acc, curr) => acc + curr.leaveDays, 0);

  const avgLeaveBalance = totalEmployees > 0 
    ? (employees.reduce((acc, curr) => acc + curr.leaveBalance, 0) / totalEmployees).toFixed(1) 
    : 0;

  // Get name of employee by ID
  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? emp.name : `Employee #${empId}`;
  };

  return (
    <div className="dashboard-view">
      <header className="view-header">
        <div>
          <h1>System Overview</h1>
          <p className="subtitle">Real-time statistics and summary of your organization's leave metrics.</p>
        </div>
      </header>

      {loading ? (
        <div className="loader-container">
          <div className="loader"></div>
          <p>Loading analytics data...</p>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-icon employees-icon">👥</div>
              <div className="stat-card-content">
                <span className="stat-label">Total Employees</span>
                <span className="stat-value">{totalEmployees}</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon leaves-icon">📝</div>
              <div className="stat-card-content">
                <span className="stat-label">Leave Requests</span>
                <span className="stat-value">{totalLeaves}</span>
                <span className="stat-subtext">{approvedLeaves} Approved</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon days-icon">📅</div>
              <div className="stat-card-content">
                <span className="stat-label">Approved Leave Days</span>
                <span className="stat-value">{totalLeaveDays}</span>
                <span className="stat-subtext">Used by staff</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card-icon balance-icon">⚖️</div>
              <div className="stat-card-content">
                <span className="stat-label">Avg. Leave Balance</span>
                <span className="stat-value">{avgLeaveBalance}</span>
                <span className="stat-subtext">Days per employee</span>
              </div>
            </div>
          </div>

          <div className="dashboard-content-layout">
            <div className="dashboard-section card glass">
              <div className="section-header">
                <h3>Recent Leave Requests</h3>
                <button className="btn-link" onClick={() => setActiveTab('leaves')}>View All</button>
              </div>
              
              {leaves.length === 0 ? (
                <div className="empty-state">
                  <p>No leave requests registered in the system yet.</p>
                </div>
              ) : (
                <div className="list-wrapper">
                  {leaves.slice(-5).reverse().map((req) => (
                    <div key={req.id} className="list-item">
                      <div className="item-info">
                        <span className="item-title">{getEmployeeName(req.employeeId)}</span>
                        <span className="item-subtitle">Requested {req.leaveDays} days</span>
                      </div>
                      <div className="item-action">
                        <span className={`status-badge ${req.status.toLowerCase()}`}>
                          {req.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="dashboard-section card glass">
              <div className="section-header">
                <h3>Top Employees (By Balance)</h3>
                <button className="btn-link" onClick={() => setActiveTab('employees')}>View All</button>
              </div>

              {employees.length === 0 ? (
                <div className="empty-state">
                  <p>No employees registered in the system yet.</p>
                </div>
              ) : (
                <div className="list-wrapper">
                  {[...employees]
                    .sort((a, b) => b.leaveBalance - a.leaveBalance)
                    .slice(0, 5)
                    .map((emp) => (
                      <div key={emp.id} className="list-item">
                        <div className="item-info">
                          <span className="item-title">{emp.name}</span>
                          <span className="item-subtitle">ID: {emp.id}</span>
                        </div>
                        <div className="item-action">
                          <span className="balance-badge">
                            {emp.leaveBalance} days left
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
