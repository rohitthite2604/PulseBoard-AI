package com.pulseboard.pulseboardbackend.controller;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/dev")
public class AiDiagnosticController {

    private final ChatClient chatClient;

    public AiDiagnosticController(ChatClient chatClient) {
        this.chatClient = chatClient;
    }

    @GetMapping("/ai-test")
    public Map<String, String> testAi(
            @RequestParam(defaultValue = "Reply with: Spring AI is working") String prompt
    ) {
        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();

        return Map.of(
                "status", "SUCCESS",
                "model", "llama3.2",
                "response", response
        );
    }
}