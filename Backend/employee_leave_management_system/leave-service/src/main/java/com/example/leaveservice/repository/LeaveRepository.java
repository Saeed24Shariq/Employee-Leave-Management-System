package com.example.leaveservice.repository;

import com.example.leaveservice.entity.Leave;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class LeaveRepository {
    private final Map<Long, Leave> leaves = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    public Leave save(Leave leave) {
        if (leave.getId() == null) {
            leave.setId(idCounter.getAndIncrement());
        }
        leaves.put(leave.getId(), leave);
        return leave;
    }

    public Optional<Leave> findById(Long id) {
        return Optional.ofNullable(leaves.get(id));
    }

    public List<Leave> findAll() {
        return new ArrayList<>(leaves.values());
    }

    public void clear() {
        leaves.clear();
        idCounter.set(1);
    }
}
