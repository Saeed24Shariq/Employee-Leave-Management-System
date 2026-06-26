package com.example.leaveservice.dto;

public class LeaveResponse {
    private Long id;
    private Long employeeId;
    private int leaveDays;
    private String status;
    private String message;

    public LeaveResponse() {
    }

    public LeaveResponse(Long id, Long employeeId, int leaveDays, String status, String message) {
        this.id = id;
        this.employeeId = employeeId;
        this.leaveDays = leaveDays;
        this.status = status;
        this.message = message;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
