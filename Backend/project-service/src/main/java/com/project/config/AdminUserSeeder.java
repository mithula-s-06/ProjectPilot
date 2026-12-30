package com.project.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.project.entity.User;
import com.project.repository.UserRepository;

/**
 * Ensures a profile document exists in MongoDB for the default administrator
 * so admin theme and notification preferences persist across sessions.
 */
@Component
public class AdminUserSeeder implements CommandLineRunner {

    private final UserRepository userRepository;

    @Autowired
    public AdminUserSeeder(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public void run(String... args) {
        if (userRepository.findFirstByEmailIgnoreCase("admin@pp.edu").isEmpty()) {
            User admin = new User();
            admin.setName("System Administrator");
            admin.setEmail("admin@pp.edu");
            admin.setRole("ADMIN");
            admin.setDepartment("Administration");
            admin.setCollegeName("ProjectPilot Platform");
            admin.setTeam("Not Assigned");
            admin.setThemePreference("light");
            admin.setFeedbackNotifications(true);
            admin.setReportDueAlerts(true);
            admin.setRiskAlerts(true);
            userRepository.save(admin);
            System.out.println("[AdminUserSeeder] Default administrator profile (admin@pp.edu) seeded in MongoDB.");
        }
    }
}
