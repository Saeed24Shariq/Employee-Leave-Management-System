package com.example.employeeservice.repository;

import com.example.employeeservice.entity.Employee;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class EmployeeRepository {
    private final Map<Long, Employee> employees = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    public EmployeeRepository() {
        // Pre-populate mock employees
        save(new Employee(null, "John Doe", 15));
        save(new Employee(null, "Jane Smith", 10));
        save(new Employee(null, "Bob Johnson", 5));
    }

    public Employee save(Employee employee) {
        if (employee.getId() == null) {
            employee.setId(idCounter.getAndIncrement());
        }
        employees.put(employee.getId(), employee);
        return employee;
    }

    public Optional<Employee> findById(Long id) {
        return Optional.ofNullable(employees.get(id));
    }

    public List<Employee> findAll() {
        return new ArrayList<>(employees.values());
    }

    public boolean deleteById(Long id) {
        return employees.remove(id) != null;
    }
}
