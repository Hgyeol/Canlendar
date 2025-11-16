package com.calendar.service;

import com.calendar.dto.ScheduleDto;
import com.calendar.entity.Schedule;
import com.calendar.repository.ScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;

    public ScheduleDto saveSchedule(ScheduleDto scheduleDto) {
        Schedule schedule = Schedule.builder()
                .scheduleId(scheduleDto.getId())
                .description(scheduleDto.getDesc())
                .color(scheduleDto.getColor())
                .groupId(scheduleDto.getGroupId())
                .type(scheduleDto.getType())
                .author(scheduleDto.getAuthor())
                .date(scheduleDto.getDate())
                .build();
        scheduleRepository.save(schedule);
        return scheduleDto;
    }

    public List<ScheduleDto> getAllSchedules() {
        return scheduleRepository.findAll().stream()
                .map(schedule -> ScheduleDto.builder()
                        .id(schedule.getScheduleId())
                        .desc(schedule.getDescription())
                        .color(schedule.getColor())
                        .groupId(schedule.getGroupId())
                        .type(schedule.getType())
                        .author(schedule.getAuthor())
                        .date(schedule.getDate())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteSchedule(String scheduleId) {
        scheduleRepository.deleteByScheduleId(scheduleId);
    }

    public List<ScheduleDto> getSchedulesByDate(String date) {
        return scheduleRepository.findByDate(date).stream()
                .map(schedule -> ScheduleDto.builder()
                        .id(schedule.getScheduleId())
                        .desc(schedule.getDescription())
                        .color(schedule.getColor())
                        .groupId(schedule.getGroupId())
                        .type(schedule.getType())
                        .author(schedule.getAuthor())
                        .date(schedule.getDate())
                        .build())
                .collect(Collectors.toList());
    }
}
