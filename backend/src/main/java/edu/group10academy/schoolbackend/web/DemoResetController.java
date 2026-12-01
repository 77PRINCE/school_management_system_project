package edu.group10academy.schoolbackend.web;

import edu.group10academy.schoolbackend.service.DemoSeedService;
import edu.group10academy.schoolbackend.web.ApiDtos.MessageResponse;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Profile("local")
@RestController
@RequestMapping("/api/demo")
public class DemoResetController {
    private final DemoSeedService seedService;

    public DemoResetController(DemoSeedService seedService) {
        this.seedService = seedService;
    }

    @PostMapping("/reset")
    public MessageResponse reset() {
        seedService.reset();
        return new MessageResponse("Demo data restored to its initial state.");
    }
}
