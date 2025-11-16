package com.calendar.controller;

import com.calendar.dto.GroupDto;
import com.calendar.service.GroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;

    @PostMapping
    public GroupDto createGroup(@RequestBody GroupDto group) {
        return groupService.createGroup(group);
    }

    @GetMapping
    public List<GroupDto> getAllGroups() {
        return groupService.getAllGroups();
    }

    @PostMapping("/{inviteCode}/join")
    public GroupDto joinGroup(@PathVariable String inviteCode, @RequestBody String userId) {
        return groupService.joinGroup(inviteCode, userId);
    }

    @DeleteMapping("/{inviteCode}")
    public void deleteGroup(@PathVariable String inviteCode) {
        groupService.deleteGroup(inviteCode);
    }
}
