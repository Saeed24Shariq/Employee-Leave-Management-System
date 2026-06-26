package com.example.employeeservice.dto;

public class EmployeeRequest {
    private String name;
    private int leaveBalance;

    public EmployeeRequest() {
    }

    public EmployeeRequest(String name, int leaveBalance) {
        this.name = name;
        this.leaveBalance = leaveBalance;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getLeaveBalance() {
        return leaveBalance;
    }

    public void setLeaveBalance(int leaveBalance) {
        this.leaveBalance = leaveBalance;
    }
}
