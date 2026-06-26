# Employee Leave Management System

A modern, high-performance distributed microservices application for managing employee leave requests. The project demonstrates a hybrid communication architecture using **REST** for external client-to-service communication and **gRPC** for high-speed, low-latency inter-service communication.

---

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Component Walkthrough](#component-walkthrough)
   - [Backend Services](#backend-services)
   - [Frontend Client](#frontend-client)
3. [gRPC Integration: Deep Dive](#grpc-integration-deep-dive)
   - [Protobuf Schema](#protobuf-schema)
   - [Blocking vs. Asynchronous Stubs](#blocking-vs-asynchronous-stubs)
4. [Getting Started & Run Instructions](#getting-started--run-instructions)
   - [Prerequisites](#prerequisites)
   - [Step 1: Build the Backend](#step-1-build-the-backend)
   - [Step 2: Start Employee Service](#step-2-start-employee-service)
   - [Step 3: Start Leave Service](#step-3-start-leave-service)
   - [Step 4: Start Frontend Client](#step-4-start-frontend-client)
5. [API Reference & Examples](#api-reference--examples)

---

## System Architecture

The application is split into a **React Frontend** and a **Java Spring Boot Backend** that consists of two microservices and a shared Protocol Buffers module.

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (Vite + React Client)"]
        UI[Glassmorphic UI]
    end

    subgraph Gateway ["Vite Dev Proxy"]
        Proxy[Vite Proxy - port 5173]
    end

    subgraph Microservices ["Spring Boot Backend"]
        LS[Leave Service - port 8081]
        ES[Employee Service - port 8080]
        GS[gRPC Server - port 9090]
    end

    UI -->|"/api/leaves"| Proxy
    UI -->|"/api/employees"| Proxy
    Proxy -->|REST| LS
    Proxy -->|REST| ES
    LS -->|"gRPC: Check & Deduct Balance"| GS
    GS -->|"Internal Service Call"| ES
```

### Communication Flow:
1. The **User** interacts with the React UI to submit a leave request.
2. The **Frontend** dispatches a REST `POST` request to `/api/leaves` via the Vite proxy.
3. The **Leave Service** receives the request and starts a transactional check. It requires the current employee's leave balance to approve or reject the request.
4. Instead of calling a slow REST API, the **Leave Service** uses a high-performance **gRPC client** to query the **Employee Service** on port `9090`.
5. The **Employee Service** gRPC handler processes the requests, queries its repository, and responds back.
6. If the leave balance is sufficient, the **Leave Service** instructs the **Employee Service** (via gRPC) to deduct the balance, updates the leave request status to `APPROVED`, and returns the final response to the frontend.

---

## Component Walkthrough

### Backend Services

The backend codebase is organized as a Gradle multi-module project under `Backend/employee_leave_management_system/`:

*   **`proto` Module**:
    *   Holds the core service contracts and message models inside `src/main/proto/employee.proto`.
    *   Compiles protobuf definitions into Java files (like `EmployeeServiceGrpc.java` and request/response DTOs) during build time. This ensures type safety and contract consistency across all microservices.
*   **`employee-service`**:
    *   **Port Config**: REST `8080`, gRPC `9090`.
    *   Manages employee profiles, onboarding, and leave balances.
    *   Uses an in-memory concurrent map repository pre-populated with mock data (`John Doe`, `Jane Smith`, `Bob Johnson`).
    *   Exposes `EmployeeGrpcService` which extends `EmployeeServiceImplBase` to process gRPC RPC requests from other services.
*   **`leave-service`**:
    *   **Port Config**: REST `8081`.
    *   Handles leave submission, tracking, and statuses.
    *   Maintains its own in-memory repository for leave records.
    *   Uses `EmployeeGrpcClient` to communicate with the `employee-service` via a gRPC channel.

### Frontend Client

Located in `Frontend/employee_leave_management_system/`:
*   Built with **React**, **Vite**, and **Vanilla CSS**.
*   Implements a beautiful **glassmorphic dark-mode interface** with smooth micro-animations.
*   Features:
    *   **Dashboard**: Displays quick statistics (total employees, active leaves, approval rates).
    *   **Employees Portal**: Allows searching, viewing remaining leave balances, and adding new employees.
    *   **Leaves Portal**: Allows submitting new leave requests, filtering request lists, and showing real-time approval/rejection response reasons.

---

## gRPC Integration: Deep Dive

gRPC (Google Remote Procedure Call) is a modern open-source high-performance RPC framework that can run in any environment. It uses **Protocol Buffers** (protobuf) as its Interface Definition Language (IDL) and message serialization format.

### Protobuf Schema
The contract between the two services is defined in `employee.proto`:

```protobuf
syntax = "proto3";

option java_multiple_files = true;
option java_package = "com.example.employee_leave_management_system.proto";
option java_outer_classname = "EmployeeProto";

package employee;

message LeaveBalanceRequest {
  int64 employeeId = 1;
  int32 leaveDays = 2;
}

message LeaveBalanceResponse {
  bool approved = 1;
  int32 availableBalance = 2;
  string message = 3;
}

message UpdateLeaveRequest {
  int64 employeeId = 1;
  int32 leaveDays = 2;
}

message UpdateLeaveResponse {
  bool success = 1;
  int32 remainingBalance = 2;
  string message = 3;
}

service EmployeeService {
  rpc CheckLeaveBalance (LeaveBalanceRequest) returns (LeaveBalanceResponse);
  rpc UpdateLeaveBalance (UpdateLeaveRequest) returns (UpdateLeaveResponse);
}
```

---

### Blocking vs. Asynchronous Stubs

When generating gRPC Java client classes, the protobuf compiler generates different styles of stubs to interact with the server. Understanding these stubs is crucial for designing performant, non-blocking distributed systems.

#### 1. Blocking Stubs (Synchronous)
A **Blocking Stub** is a synchronous client stub. When you make a call using a blocking stub, the execution thread blocks (waits) until the server returns a response or throws an exception.

*   **Implementation in `EmployeeGrpcClient.java`**:
    ```java
    // Initialize the stub
    this.blockingStub = EmployeeServiceGrpc.newBlockingStub(channel);

    // Call synchronously
    LeaveBalanceResponse response = blockingStub.checkLeaveBalance(request);
    ```
*   **Pros**:
    *   **Simplicity**: Looks and behaves like a standard local method call. No callbacks or thread coordination are needed.
    *   **Familiar flow**: Integrates easily with traditional MVC frameworks (like Spring Web MVC) where each HTTP request is allocated its own thread that can safely block.
*   **Cons**:
    *   **Resource Heavy**: The client thread is completely inactive and consumed while waiting for the network roundtrip. If downstream latency increases or the server is slow, thread exhaustion can occur on the client service.
    *   **No Streaming**: Cannot be used for client-streaming or bidirectional-streaming RPCs (which inherently require asynchronous flow control).

---

#### 2. Async Stubs (Asynchronous / Non-blocking)
An **Async Stub** is a fully non-blocking client stub. When you make an RPC call using an async stub, the calling thread returns immediately. You must provide a **StreamObserver** callback to handle response updates, errors, and completion events.

*   **Conceptual Usage**:
    ```java
    // Initialize the stub
    EmployeeServiceGrpc.EmployeeServiceStub asyncStub = EmployeeServiceGrpc.newStub(channel);

    // Call asynchronously with StreamObserver callback
    asyncStub.checkLeaveBalance(request, new StreamObserver<LeaveBalanceResponse>() {
        @Override
        public void onNext(LeaveBalanceResponse response) {
            // Invoked when server sends response
            System.out.println("Result: " + response.getApproved());
        }

        @Override
        public void onError(Throwable t) {
            // Invoked on gRPC failure or timeout
            System.err.println("Failed: " + t.getMessage());
        }

        @Override
        public void onCompleted() {
            // Invoked when server completes sending responses
            System.out.println("RPC Call completed.");
        }
    });
    ```
*   **Pros**:
    *   **High Concurrency**: Extremely resource-efficient. A small number of threads can process thousands of concurrent calls since threads are freed up immediately instead of waiting for I/O.
    *   **Supports All RPC Types**: Required for unary, client-streaming, server-streaming, and bidirectional streaming.
*   **Cons**:
    *   **Complexity**: Requires handling callback closures, dealing with thread safety in callbacks, and managing asynchronous context propagation.
    *   **Debugging Difficulties**: Asynchronous stack traces are harder to follow.

---

#### 3. Future Stubs (CompletableFuture / ListenableFuture)
A **Future Stub** returns a `ListenableFuture` (Google Guava). It allows you to write non-blocking code using standard future/promise chains.

*   **Conceptual Usage**:
    ```java
    EmployeeServiceGrpc.EmployeeServiceFutureStub futureStub = EmployeeServiceGrpc.newFutureStub(channel);
    ListenableFuture<LeaveBalanceResponse> future = futureStub.checkLeaveBalance(request);
    
    // You can attach callbacks, block selectively, or convert it to a Java CompletableFuture:
    CompletableFuture<LeaveBalanceResponse> javaFuture = FutureConverter.toCompletableFuture(future);
    ```

---

## Getting Started & Run Instructions

### Prerequisites
*   **Java 17** or higher installed.
*   **Node.js (v18+)** and npm installed.
*   Bash-compliant terminal (Linux/macOS) or Git Bash (Windows).

### Step 1: Build the Backend
From the root of the project, navigate to the backend directory and run a clean build to generate the protobuf code:

```bash
cd Backend/employee_leave_management_system
./gradlew clean build -x test
```

### Step 2: Start Employee Service
The Employee Service must be started first so the Leave Service can connect to its gRPC port.

```bash
cd employee-service
../gradlew bootRun
```
*   **REST Server**: `http://localhost:8080`
*   **gRPC Server**: `localhost:9090`

### Step 3: Start Leave Service
In a new terminal window, start the Leave Service:

```bash
cd Backend/employee_leave_management_system/leave-service
../gradlew bootRun
```
*   **REST Server**: `http://localhost:8081`

### Step 4: Start Frontend Client
In a new terminal window, install dependencies and launch the Vite Dev Server:

```bash
cd Frontend/employee_leave_management_system
npm install
npm run dev
```
*   **Web Console**: `http://localhost:5173`

---

## API Reference & Examples

### Employee Service (`http://localhost:8080`)

#### 1. Get All Employees
*   **Endpoint**: `GET /api/employees`
*   **Curl**:
    ```bash
    curl -X GET http://localhost:8080/api/employees
    ```

#### 2. Create Employee
*   **Endpoint**: `POST /api/employees`
*   **Curl**:
    ```bash
    curl -X POST http://localhost:8080/api/employees \
         -H "Content-Type: application/json" \
         -d '{"name": "Alice Green", "leaveBalance": 20}'
    ```

---

### Leave Service (`http://localhost:8081`)

#### 1. Apply For Leave
*   **Endpoint**: `POST /api/leaves`
*   **Curl**:
    ```bash
    curl -X POST http://localhost:8081/api/leaves \
         -H "Content-Type: application/json" \
         -d '{"employeeId": 1, "leaveDays": 5}'
    ```
    *This endpoint automatically calls `employee-service` via gRPC to verify and deduct the balance before completing.*

#### 2. Get All Leave Requests
*   **Endpoint**: `GET /api/leaves`
*   **Curl**:
    ```bash
    curl -X GET http://localhost:8081/api/leaves
    ```
# Employee-Leave-Management-System
