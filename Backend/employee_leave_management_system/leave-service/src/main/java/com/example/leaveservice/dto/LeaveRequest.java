package com.example.leaveservice.dto;

public class LeaveRequest {
    private Long employeeId;
    private int leaveDays;

    public LeaveRequest() {
    }

    public LeaveRequest(Long employeeId, int leaveDays) {
        this.employeeId = employeeId;
        this.leaveDays = leaveDays;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(Long employeeId) {
        this.employeeId = employeeId;
    }

    public int getLeaveDays() {
        return leaveDays;
    }

    public void setLeaveDays(int leaveDays) {
        this.leaveDays = leaveDays;
    }
}
