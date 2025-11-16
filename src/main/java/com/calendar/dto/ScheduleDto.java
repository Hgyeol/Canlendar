package com.calendar.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScheduleDto {
    private String id;
    private String desc;
    private String color;
    private String groupId;
    private String type;
    private String author;
    private String date;
}
