package com.example.employeeservice.grpc;

import com.example.employee_leave_management_system.proto.*;
import com.example.employeeservice.entity.Employee;
import com.example.employeeservice.repository.EmployeeRepository;
import io.grpc.Server;
import io.grpc.ServerBuilder;
import io.grpc.stub.StreamObserver;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.Optional;

@Service
public class EmployeeGrpcService extends EmployeeServiceGrpc.EmployeeServiceImplBase {
    private final EmployeeRepository employeeRepository;

    public EmployeeGrpcService(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Override
    public void checkLeaveBalance(LeaveBalanceRequest request, StreamObserver<LeaveBalanceResponse> responseObserver) {
        long employeeId = request.getEmployeeId();
        int leaveDays = request.getLeaveDays();

        Optional<Employee> employeeOpt = employeeRepository.findById(employeeId);
        LeaveBalanceResponse.Builder responseBuilder = LeaveBalanceResponse.newBuilder();

        if (employeeOpt.isEmpty()) {
            responseBuilder.setApproved(false)
                    .setAvailableBalance(0)
                    .setMessage("Employee not found with ID: " + employeeId);
        } else {
            Employee employee = employeeOpt.get();
            int balance = employee.getLeaveBalance();
            if (balance >= leaveDays) {
                responseBuilder.setApproved(true)
                        .setAvailableBalance(balance)
                        .setMessage("Check successful: Sufficient leave balance.");
            } else {
                responseBuilder.setApproved(false)
                        .setAvailableBalance(balance)
                        .setMessage("Check failed: Insufficient leave balance.");
            }
        }

        responseObserver.onNext(responseBuilder.build());
        responseObserver.onCompleted();
    }

    @Override
    public void updateLeaveBalance(UpdateLeaveRequest request, StreamObserver<UpdateLeaveResponse> responseObserver) {
        long employeeId = request.getEmployeeId();
        int leaveDays = request.getLeaveDays();

        Optional<Employee> employeeOpt = employeeRepository.findById(employeeId);
        UpdateLeaveResponse.Builder responseBuilder = UpdateLeaveResponse.newBuilder();

        if (employeeOpt.isEmpty()) {
            responseBuilder.setSuccess(false)
                    .setRemainingBalance(0)
                    .setMessage("Employee not found with ID: " + employeeId);
        } else {
            Employee employee = employeeOpt.get();
            int currentBalance = employee.getLeaveBalance();
            if (currentBalance >= leaveDays) {
                int newBalance = currentBalance - leaveDays;
                employee.setLeaveBalance(newBalance);
                employeeRepository.save(employee);

                responseBuilder.setSuccess(true)
                        .setRemainingBalance(newBalance)
                        .setMessage("Leave balance deducted successfully.");
            } else {
                responseBuilder.setSuccess(false)
                        .setRemainingBalance(currentBalance)
                        .setMessage("Update failed: Insufficient leave balance.");
            }
        }

        responseObserver.onNext(responseBuilder.build());
        responseObserver.onCompleted();
    }
}

@Component
class GrpcServerRunner implements CommandLineRunner {
    private final EmployeeGrpcService employeeGrpcService;
    private final int port;
    private Server server;

    public GrpcServerRunner(EmployeeGrpcService employeeGrpcService, 
                            @Value("${grpc.server.port:9090}") int port) {
        this.employeeGrpcService = employeeGrpcService;
        this.port = port;
    }

    @Override
    public void run(String... args) throws Exception {
        this.server = ServerBuilder.forPort(port)
                .addService(employeeGrpcService)
                .build();

        try {
            server.start();
            System.out.println("gRPC Server started, listening on port " + port);
            
            // Register shutdown hook to cleanly close the server
            Runtime.getRuntime().addShutdownHook(new Thread(() -> {
                System.out.println("*** shutting down gRPC server since JVM is shutting down");
                if (server != null) {
                    server.shutdown();
                }
                System.out.println("*** server shut down");
            }));
        } catch (IOException e) {
            System.err.println("Failed to start gRPC server on port " + port + ": " + e.getMessage());
            throw e;
        }
    }
}
