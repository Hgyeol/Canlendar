package com.calendar.controller;

import com.calendar.dto.ScheduleDto;
import com.calendar.service.ScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/schedules")
@RequiredArgsConstructor
public class ScheduleController {

    private final ScheduleService scheduleService;

    @PostMapping
    public ScheduleDto saveSchedule(@RequestBody ScheduleDto schedule) {
        return scheduleService.saveSchedule(schedule);
    }

    @GetMapping
    public Map<String, List<ScheduleDto>> getAllSchedules() {
        return scheduleService.getAllSchedules().stream()
                .collect(Collectors.groupingBy(ScheduleDto::getDate));
    }

    @DeleteMapping("/{id}")
    public void deleteSchedule(@PathVariable String id) {
        scheduleService.deleteSchedule(id);
    }

    @GetMapping("/{date}")
    public List<ScheduleDto> getSchedulesByDate(@PathVariable String date) {
        return scheduleService.getSchedulesByDate(date);
    }
}
