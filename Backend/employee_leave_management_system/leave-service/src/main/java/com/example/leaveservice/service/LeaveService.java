package com.example.leaveservice.service;

import com.example.employee_leave_management_system.proto.LeaveBalanceResponse;
import com.example.employee_leave_management_system.proto.UpdateLeaveResponse;
import com.example.leaveservice.dto.LeaveRequest;
import com.example.leaveservice.dto.LeaveResponse;
import com.example.leaveservice.entity.Leave;
import com.example.leaveservice.grpc.EmployeeGrpcClient;
import com.example.leaveservice.repository.LeaveRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class LeaveService {
    private final LeaveRepository leaveRepository;
    private final EmployeeGrpcClient employeeGrpcClient;

    public LeaveService(LeaveRepository leaveRepository, EmployeeGrpcClient employeeGrpcClient) {
        this.leaveRepository = leaveRepository;
        this.employeeGrpcClient = employeeGrpcClient;
    }

    public LeaveResponse applyForLeave(LeaveRequest request) {
        Leave leave = new Leave();
        leave.setEmployeeId(request.getEmployeeId());
        leave.setLeaveDays(request.getLeaveDays());
        leave.setStatus("PENDING");
        leave.setMessage("Processing leave request...");

        // 1. Check leave balance via gRPC
        LeaveBalanceResponse balanceResponse = employeeGrpcClient.checkLeaveBalance(
                request.getEmployeeId(), request.getLeaveDays());

        if (balanceResponse.getApproved()) {
            // 2. Deduct leave balance via gRPC
            UpdateLeaveResponse updateResponse = employeeGrpcClient.updateLeaveBalance(
                    request.getEmployeeId(), request.getLeaveDays());

            if (updateResponse.getSuccess()) {
                leave.setStatus("APPROVED");
                leave.setMessage("Leave approved. Remaining balance: " + updateResponse.getRemainingBalance());
            } else {
                leave.setStatus("REJECTED");
                leave.setMessage("Failed to deduct leave: " + updateResponse.getMessage());
            }
        } else {
            leave.setStatus("REJECTED");
            leave.setMessage("Leave request denied: " + balanceResponse.getMessage());
        }

        Leave saved = leaveRepository.save(leave);
        return mapToResponse(saved);
    }

    public Optional<LeaveResponse> getLeaveById(Long id) {
        return leaveRepository.findById(id).map(this::mapToResponse);
    }

    public List<LeaveResponse> getAllLeaves() {
        return leaveRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private LeaveResponse mapToResponse(Leave leave) {
        return new LeaveResponse(
                leave.getId(),
                leave.getEmployeeId(),
                leave.getLeaveDays(),
                leave.getStatus(),
                leave.getMessage()
        );
    }
}
