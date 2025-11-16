package com.calendar.service;

import com.calendar.dto.UserDto;
import com.calendar.entity.User;
import com.calendar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public User signup(UserDto userDto) {
        User user = User.builder()
                .email(userDto.getEmail())
                .nickname(userDto.getNickname())
                .pw(userDto.getPw())
                .build();
        return userRepository.save(user);
    }

    public Optional<User> login(UserDto userDto) {
        return userRepository.findByEmail(userDto.getEmail())
                .filter(user -> user.getPw().equals(userDto.getPw()));
    }
}
