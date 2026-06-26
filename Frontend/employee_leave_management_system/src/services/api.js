/**
 * API Service Client for the Employee Leave Management System
 * Routes to the corresponding microservices via Vite development proxy.
 */

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorText = await response.text();
    let errorJson;
    try {
      errorJson = JSON.parse(errorText);
    } catch (e) {
      errorJson = { message: errorText || 'Something went wrong' };
    }
    throw new Error(errorJson.message || `HTTP error! Status: ${response.status}`);
  }
  return response.json();
};

export const api = {
  // --- Employee Service APIs ---
  
  /**
   * Fetches all employees from the employee service.
   * @returns {Promise<Array>} List of EmployeeResponse objects
   */
  async getEmployees() {
    const response = await fetch('/api/employees');
    return handleResponse(response);
  },

  /**
   * Fetches a specific employee by ID.
   * @param {number|string} id Employee ID
   * @returns {Promise<Object>} EmployeeResponse
   */
  async getEmployeeById(id) {
    const response = await fetch(`/api/employees/${id}`);
    return handleResponse(response);
  },

  /**
   * Creates a new employee.
   * @param {Object} employeeData { name: string, leaveBalance: number }
   * @returns {Promise<Object>} Created EmployeeResponse
   */
  async createEmployee(employeeData) {
    const response = await fetch('/api/employees', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(employeeData),
    });
    return handleResponse(response);
  },

  // --- Leave Service APIs ---

  /**
   * Fetches all leave requests from the leave service.
   * @returns {Promise<Array>} List of LeaveResponse objects
   */
  async getLeaves() {
    const response = await fetch('/api/leaves');
    return handleResponse(response);
  },

  /**
   * Fetches a specific leave request by ID.
   * @param {number|string} id Leave request ID
   * @returns {Promise<Object>} LeaveResponse
   */
  async getLeaveById(id) {
    const response = await fetch(`/api/leaves/${id}`);
    return handleResponse(response);
  },

  /**
   * Submits a new leave request.
   * @param {Object} leaveData { employeeId: number, leaveDays: number }
   * @returns {Promise<Object>} Created LeaveResponse (contains status/message)
   */
  async applyForLeave(leaveData) {
    const response = await fetch('/api/leaves', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(leaveData),
    });
    return handleResponse(response);
  },
};
