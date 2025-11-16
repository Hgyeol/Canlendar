package com.calendar.controller;

import com.calendar.dto.UserDto;
import com.calendar.entity.User;
import com.calendar.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequiredArgsConstructor
public class LoginController {

    private final UserService userService;

    @PostMapping("/signup")
    public Map<String, String> signup(@RequestBody UserDto user) {
        userService.signup(user);
        Map<String, String> response = new HashMap<>();
        response.put("message", "회원가입이 완료되었습니다! 로그인해주세요.");
        return response;
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody UserDto user) {
        Map<String, Object> response = new HashMap<>();
        Optional<User> loggedInUser = userService.login(user);
        if (loggedInUser.isPresent()) {
            response.put("success", true);
            response.put("user", loggedInUser.get());
        } else {
            response.put("success", false);
            response.put("message", "이메일 또는 비밀번호가 올바르지 않습니다.");
        }
        return response;
    }
}
