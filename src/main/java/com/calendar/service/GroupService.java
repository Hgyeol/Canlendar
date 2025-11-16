package com.calendar.service;

import com.calendar.dto.GroupDto;
import com.calendar.entity.Group;
import com.calendar.repository.GroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository groupRepository;

    public GroupDto createGroup(GroupDto groupDto) {
        String inviteCode = UUID.randomUUID().toString().substring(0, 8);
        Group group = Group.builder()
                .name(groupDto.getName())
                .leader(groupDto.getLeader())
                .members(groupDto.getMembers())
                .inviteCode(inviteCode)
                .build();
        groupRepository.save(group);
        groupDto.setInviteCode(inviteCode);
        return groupDto;
    }

    public List<GroupDto> getAllGroups() {
        return groupRepository.findAll().stream()
                .map(group -> GroupDto.builder()
                        .name(group.getName())
                        .leader(group.getLeader())
                        .members(group.getMembers())
                        .inviteCode(group.getInviteCode())
                        .build())
                .collect(Collectors.toList());
    }

    public GroupDto joinGroup(String inviteCode, String userId) {
        return groupRepository.findByInviteCode(inviteCode)
                .map(group -> {
                    group.getMembers().add(userId);
                    groupRepository.save(group);
                    return GroupDto.builder()
                            .name(group.getName())
                            .leader(group.getLeader())
                            .members(group.getMembers())
                            .inviteCode(group.getInviteCode())
                            .build();
                })
                .orElse(null);
    }

    public void deleteGroup(String inviteCode) {
        groupRepository.findByInviteCode(inviteCode)
                .ifPresent(groupRepository::delete);
    }
}
