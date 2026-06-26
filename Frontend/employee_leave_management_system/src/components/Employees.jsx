import React, { useState } from 'react';

export default function Employees({ employees, onAddEmployee, loading }) {
  const [name, setName] = useState('');
  const [leaveBalance, setLeaveBalance] = useState(15);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Employee name is required');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAddEmployee({ name, leaveBalance: parseInt(leaveBalance, 10) });
      setName('');
      setLeaveBalance(15);
    } catch (err) {
      setError(err.message || 'Failed to add employee');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.id.toString().includes(searchTerm)
  );

  return (
    <div className="employees-view">
      <header className="view-header">
        <div>
          <h1>Employee Directory</h1>
          <p className="subtitle">Manage company staff and review individual leave balances.</p>
        </div>
      </header>

      <div className="main-grid">
        <div className="card glass list-container">
          <div className="list-controls">
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
              <p>Fetching employee records...</p>
            </div>
          ) : filteredEmployees.length === 0 ? (
            <div className="empty-state">
              <p>{searchTerm ? 'No employees match your search.' : 'No employees in the directory yet.'}</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Leave Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td className="font-mono">#{emp.id}</td>
                      <td className="font-bold">{emp.name}</td>
                      <td>
                        <span className={`balance-tag ${emp.leaveBalance < 5 ? 'low' : ''}`}>
                          {emp.leaveBalance} Days
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="form-container">
          <div className="card glass sticky-card">
            <h3>Add New Employee</h3>
            <p className="form-description">Create a new profile with an starting annual leave allocation.</p>
            
            {error && <div className="alert error">{error}</div>}

            <form onSubmit={handleSubmit} className="standard-form">
              <div className="form-group">
                <label htmlFor="emp-name">Full Name</label>
                <input
                  id="emp-name"
                  type="text"
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="emp-balance">Initial Leave Balance (Days)</label>
                <input
                  id="emp-balance"
                  type="number"
                  min="0"
                  max="365"
                  value={leaveBalance}
                  onChange={(e) => setLeaveBalance(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Creating...' : 'Register Employee'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
