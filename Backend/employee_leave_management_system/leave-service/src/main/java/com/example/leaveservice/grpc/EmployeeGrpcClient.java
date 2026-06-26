package com.example.leaveservice.grpc;

import com.example.employee_leave_management_system.proto.*;
import io.grpc.ManagedChannel;
import io.grpc.ManagedChannelBuilder;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class EmployeeGrpcClient {
    private final String host;
    private final int port;
    private ManagedChannel channel;
    private EmployeeServiceGrpc.EmployeeServiceBlockingStub blockingStub;

    public EmployeeGrpcClient(@Value("${employee.service.grpc.host:localhost}") String host,
                              @Value("${employee.service.grpc.port:9090}") int port) {
        this.host = host;
        this.port = port;
    }

    @PostConstruct
    public void init() {
        this.channel = ManagedChannelBuilder.forAddress(host, port)
                .usePlaintext() // For development only
                .build(); // building the channel
        this.blockingStub = EmployeeServiceGrpc.newBlockingStub(channel); // creating the blocking stub for
                                                                           // making synchronous calls to the
                                                                           // employee service
    }

    @PreDestroy
    public void shutdown() throws InterruptedException {
        if (channel != null) {
            channel.shutdown().awaitTermination(5, TimeUnit.SECONDS); // shutting down the channel after 5 seconds if not 
                                                                    // already shutdown
        }
    }

    public LeaveBalanceResponse checkLeaveBalance(long employeeId, int leaveDays) {
        LeaveBalanceRequest request = LeaveBalanceRequest.newBuilder() // creating the request object for checking the leave balance
                .setEmployeeId(employeeId) // setting the employee id
                .setLeaveDays(leaveDays) // setting the number of leave days
                .build(); // building the request object
        try {
            return blockingStub.checkLeaveBalance(request); // calling the checkLeaveBalance method of the employee service
        } catch (Exception e) {
            return LeaveBalanceResponse.newBuilder()
                    .setApproved(false)
                    .setAvailableBalance(0)
                    .setMessage("gRPC call failed: " + e.getMessage())
                    .build();
        }
    }

    public UpdateLeaveResponse updateLeaveBalance(long employeeId, int leaveDays) {
        UpdateLeaveRequest request = UpdateLeaveRequest.newBuilder()
                .setEmployeeId(employeeId)
                .setLeaveDays(leaveDays)
                .build();
        try {
            return blockingStub.updateLeaveBalance(request);
        } catch (Exception e) {
            return UpdateLeaveResponse.newBuilder()
                    .setSuccess(false)
                    .setRemainingBalance(0)
                    .setMessage("gRPC call failed: " + e.getMessage())
                    .build();
        }
    }
}
