package com.example.leaveservice;

import com.example.employee_leave_management_system.proto.LeaveBalanceResponse;
import com.example.employee_leave_management_system.proto.UpdateLeaveResponse;
import com.example.leaveservice.dto.LeaveRequest;
import com.example.leaveservice.dto.LeaveResponse;
import com.example.leaveservice.grpc.EmployeeGrpcClient;
import com.example.leaveservice.service.LeaveService;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;

import org.junit.jupiter.api.BeforeEach;
import com.example.leaveservice.repository.LeaveRepository;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class LeaveServiceApplicationTests {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private LeaveRepository leaveRepository;

    @MockBean
    private EmployeeGrpcClient employeeGrpcClient;

    @BeforeEach
    void setUp() {
        leaveRepository.clear();
    }

    @Test
    void contextLoads() {
    }

    @Test
    void testApplyForLeave_Success() {
        // Given
        Long employeeId = 1L;
        int leaveDays = 5;
        LeaveRequest request = new LeaveRequest(employeeId, leaveDays);

        LeaveBalanceResponse balanceResponse = LeaveBalanceResponse.newBuilder()
                .setApproved(true)
                .setAvailableBalance(15)
                .setMessage("Check successful: Sufficient leave balance.")
                .build();

        UpdateLeaveResponse updateResponse = UpdateLeaveResponse.newBuilder()
                .setSuccess(true)
                .setRemainingBalance(10)
                .setMessage("Leave balance deducted successfully.")
                .build();

        Mockito.when(employeeGrpcClient.checkLeaveBalance(employeeId, leaveDays)).thenReturn(balanceResponse);
        Mockito.when(employeeGrpcClient.updateLeaveBalance(employeeId, leaveDays)).thenReturn(updateResponse);

        // When
        LeaveResponse response = leaveService.applyForLeave(request);

        // Then
        assertNotNull(response);
        assertEquals("APPROVED", response.getStatus());
        assertTrue(response.getMessage().contains("Remaining balance: 10"));
        assertEquals(5, response.getLeaveDays());

        // Verify retrieval of all leaves
        List<LeaveResponse> allLeaves = leaveService.getAllLeaves();
        assertFalse(allLeaves.isEmpty());
        assertEquals(1, allLeaves.size());
        assertEquals("APPROVED", allLeaves.getFirst().getStatus());
    }

    @Test
    void testApplyForLeave_InsufficientBalance() {
        // Given
        Long employeeId = 1L;
        int leaveDays = 20;
        LeaveRequest request = new LeaveRequest(employeeId, leaveDays);

        LeaveBalanceResponse balanceResponse = LeaveBalanceResponse.newBuilder()
                .setApproved(false)
                .setAvailableBalance(15)
                .setMessage("Check failed: Insufficient leave balance.")
                .build();

        Mockito.when(employeeGrpcClient.checkLeaveBalance(employeeId, leaveDays)).thenReturn(balanceResponse);

        // When
        LeaveResponse response = leaveService.applyForLeave(request);

        // Then
        assertNotNull(response);
        assertEquals("REJECTED", response.getStatus());
        assertTrue(response.getMessage().contains("Insufficient leave balance"));
    }
}
