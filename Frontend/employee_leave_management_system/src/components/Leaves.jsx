import React, { useState } from 'react';

export default function Leaves({ leaves, employees, onApplyLeave, loading }) {
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [leaveDays, setLeaveDays] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [responseMsg, setResponseMsg] = useState(null); // { status, text }
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedEmployeeId) {
      setError('Please select an employee');
      return;
    }
    setError(null);
    setResponseMsg(null);
    setSubmitting(true);
    try {
      const result = await onApplyLeave({
        employeeId: parseInt(selectedEmployeeId, 10),
        leaveDays: parseInt(leaveDays, 10)
      });
      // result is LeaveResponse: id, employeeId, leaveDays, status, message
      setResponseMsg({
        status: result.status,
        text: result.message || `Leave application was successfully ${result.status.toLowerCase()}.`
      });
      setLeaveDays(1);
      // Don't reset selected employee so they can see their updated balance easily
    } catch (err) {
      setError(err.message || 'Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const getEmployeeName = (empId) => {
    const emp = employees.find(e => e.id === empId);
    return emp ? emp.name : `Employee #${empId}`;
  };

  // Find currently selected employee object to show their current balance in form
  const currentSelectedEmployee = employees.find(e => e.id === parseInt(selectedEmployeeId, 10));

  return (
    <div className="leaves-view">
      <header className="view-header">
        <div>
          <h1>Leave Requests</h1>
          <p className="subtitle">Submit leave applications and monitor historical status changes.</p>
        </div>
      </header>

      <div className="main-grid">
        <div className="card glass list-container">
          <h3>Request History</h3>
          
          {loading ? (
            <div className="loader-container">
              <div className="loader"></div>
              <p>Fetching leave records...</p>
            </div>
          ) : leaves.length === 0 ? (
            <div className="empty-state">
              <p>No leave requests registered in the system yet.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Req ID</th>
                    <th>Employee</th>
                    <th>Days</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {[...leaves].reverse().map((req) => (
                    <tr key={req.id}>
                      <td className="font-mono">#{req.id}</td>
                      <td className="font-bold">{getEmployeeName(req.employeeId)}</td>
                      <td>{req.leaveDays} Days</td>
                      <td>
                        <span className={`status-badge ${req.status.toLowerCase()}`}>
                          {req.status}
                        </span>
                      </td>
                      <td className="details-cell">{req.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="form-container">
          <div className="card glass sticky-card">
            <h3>Apply for Leave</h3>
            <p className="form-description">Submit a leave request. The system will evaluate the employee's current balance instantly.</p>

            {error && <div className="alert error">{error}</div>}
            
            {responseMsg && (
              <div className={`alert ${responseMsg.status === 'APPROVED' ? 'success' : 'warning'}`}>
                <strong>{responseMsg.status}:</strong> {responseMsg.text}
              </div>
            )}

            <form onSubmit={handleSubmit} className="standard-form">
              <div className="form-group">
                <label htmlFor="leave-emp">Select Employee</label>
                <select
                  id="leave-emp"
                  value={selectedEmployeeId}
                  onChange={(e) => {
                    setSelectedEmployeeId(e.target.value);
                    setResponseMsg(null);
                    setError(null);
                  }}
                  disabled={submitting}
                  required
                >
                  <option value="" disabled>-- Select Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} (Balance: {emp.leaveBalance} days)
                    </option>
                  ))}
                </select>
                {currentSelectedEmployee && (
                  <p className="form-helper-text">
                    Current Balance: <strong>{currentSelectedEmployee.leaveBalance} days</strong>
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="leave-days">Days Requested</label>
                <input
                  id="leave-days"
                  type="number"
                  min="1"
                  max="365"
                  value={leaveDays}
                  onChange={(e) => setLeaveDays(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
