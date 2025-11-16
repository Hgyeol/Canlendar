package com.calendar.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GroupDto {
    private String name;
    private String leader;
    private List<String> members;
    private List<TaskDto> sidebarTasks;
    private String color;
    private String inviteCode;
}
