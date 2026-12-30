package com.project.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.project.entity.User;
import com.project.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.project.repository.TeamRepository teamRepository;

    @Autowired
    private com.project.repository.ProjectRepository projectRepository;

    @Autowired
    private com.project.repository.TaskRepository taskRepository;

    @Autowired
    private com.project.repository.SuggestionRepository suggestionRepository;

    @Autowired
    private com.project.repository.NotificationRepository notificationRepository;

    @Autowired
    private com.project.repository.MemberMetricsRepository memberMetricsRepository;

    @Autowired
    private com.project.repository.DBFileRepository dbFileRepository;

    private void populateDynamicTeams(User user) {
        if (user == null || teamRepository == null) return;
        
        java.util.List<com.project.entity.Team> teams = teamRepository.findAll();
        java.util.List<String> userTeams = new java.util.ArrayList<>();
        
        String userName = user.getName();
        String userRole = user.getRole();
        
        if (userName != null) {
            String normalizedName = userName.trim();
            if ("TEAM_LEADER".equals(userRole) || "Team Leader".equals(userRole)) {
                for (com.project.entity.Team t : teams) {
                    if (t.getLeaderName() != null && t.getLeaderName().trim().equalsIgnoreCase(normalizedName)) {
                        userTeams.add(t.getName());
                    }
                }
            }
        }
        
        if (!userTeams.isEmpty()) {
            user.setTeam(String.join(",", userTeams));
        } else if (user.getTeam() == null || user.getTeam().trim().isEmpty() || "Not Assigned".equalsIgnoreCase(user.getTeam())) {
            user.setTeam("Not Assigned");
        }
    }

    public void addUser(User user) {
        validateUser(user);
        if ("admin@pp.edu".equalsIgnoreCase(user.getEmail().trim())) {
            User existingAdmin = userRepository.findFirstByEmailIgnoreCase("admin@pp.edu").orElse(null);
            if (existingAdmin != null) {
                // Reuse the seeded admin record so concurrent auto-provisioning never creates duplicates
                user.setId(existingAdmin.getId());
                user.setName(existingAdmin.getName());
                user.setEmail(existingAdmin.getEmail());
                user.setRole(existingAdmin.getRole());
                user.setDepartment(existingAdmin.getDepartment());
                user.setCollegeName(existingAdmin.getCollegeName());
                user.setTeam(existingAdmin.getTeam());
                user.setThemePreference(normalizeTheme(existingAdmin.getThemePreference()));
                user.setFeedbackNotifications(existingAdmin.getFeedbackNotifications() != null ? existingAdmin.getFeedbackNotifications() : true);
                user.setReportDueAlerts(existingAdmin.getReportDueAlerts() != null ? existingAdmin.getReportDueAlerts() : true);
                user.setRiskAlerts(existingAdmin.getRiskAlerts() != null ? existingAdmin.getRiskAlerts() : true);
                return;
            }
        }
        if (user.getFeedbackNotifications() == null) user.setFeedbackNotifications(true);
        if (user.getReportDueAlerts() == null) user.setReportDueAlerts(true);
        if (user.getRiskAlerts() == null) user.setRiskAlerts(true);
        user.setThemePreference(normalizeTheme(user.getThemePreference()));
        userRepository.save(user);
    }

    public List<User> getAllUsers() {
        List<User> users = userRepository.findAll();
        for (User u : users) {
            populateDynamicTeams(u);
        }
        return users;
    }

    public org.springframework.data.domain.Page<User> getAllUsers(org.springframework.data.domain.Pageable pageable) {
        org.springframework.data.domain.Page<User> page = userRepository.findAll(pageable);
        for (User u : page.getContent()) {
            populateDynamicTeams(u);
        }
        return page;
    }

    public User getUserById(String id) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            populateDynamicTeams(user);
        }
        return user;
    }

    public void updateUser(User user) {
        validateUser(user);
        User existing = user.getId() != null ? userRepository.findById(user.getId()).orElse(null) : null;
        if (user.getFeedbackNotifications() == null) {
            user.setFeedbackNotifications(existing != null && existing.getFeedbackNotifications() != null ? existing.getFeedbackNotifications() : true);
        }
        if (user.getReportDueAlerts() == null) {
            user.setReportDueAlerts(existing != null && existing.getReportDueAlerts() != null ? existing.getReportDueAlerts() : true);
        }
        if (user.getRiskAlerts() == null) {
            user.setRiskAlerts(existing != null && existing.getRiskAlerts() != null ? existing.getRiskAlerts() : true);
        }
        if (user.getThemePreference() != null) {
            user.setThemePreference(normalizeTheme(user.getThemePreference()));
        } else {
            user.setThemePreference(normalizeTheme(existing != null ? existing.getThemePreference() : null));
        }
        userRepository.save(user);
    }

    /**
     * Updates only theme and notification preferences on an existing user document.
     */
    public User updateUserPreferences(String id, java.util.Map<String, Object> preferences) {
        User existing = userRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (preferences != null) {
            if (preferences.containsKey("themePreference") && preferences.get("themePreference") != null) {
                existing.setThemePreference(normalizeTheme(String.valueOf(preferences.get("themePreference"))));
            }
            if (preferences.containsKey("feedbackNotifications") && preferences.get("feedbackNotifications") instanceof Boolean) {
                existing.setFeedbackNotifications((Boolean) preferences.get("feedbackNotifications"));
            }
            if (preferences.containsKey("reportDueAlerts") && preferences.get("reportDueAlerts") instanceof Boolean) {
                existing.setReportDueAlerts((Boolean) preferences.get("reportDueAlerts"));
            }
            if (preferences.containsKey("riskAlerts") && preferences.get("riskAlerts") instanceof Boolean) {
                existing.setRiskAlerts((Boolean) preferences.get("riskAlerts"));
            }
        }
        User saved = userRepository.save(existing);
        populateDynamicTeams(saved);
        return saved;
    }

    private String normalizeTheme(String theme) {
        if (theme != null && "dark".equalsIgnoreCase(theme.trim())) {
            return "dark";
        }
        return "light";
    }

    public void deleteUser(String id) {
        User user = userRepository.findById(id).orElse(null);
        if (user != null) {
            if ("admin@pp.edu".equalsIgnoreCase(user.getEmail() != null ? user.getEmail().trim() : "")
                    || "ADMIN".equalsIgnoreCase(user.getRole())) {
                throw new IllegalArgumentException("Default administrator account cannot be deleted");
            }
            String userEmail = user.getEmail() != null ? user.getEmail().trim() : "";
            String userName = user.getName() != null ? user.getName().trim() : "";

            // 1. Delete uploaded resume file if exists
            if (user.getResumeId() != null && !user.getResumeId().trim().isEmpty() && dbFileRepository != null) {
                try {
                    dbFileRepository.deleteById(user.getResumeId().trim());
                } catch (Exception e) {
                    System.err.println("Failed to delete user resume file: " + e.getMessage());
                }
            }

            // 2. Delete member metrics for this user
            if (!userEmail.isEmpty() && memberMetricsRepository != null) {
                try {
                    memberMetricsRepository.findByMemberEmailIgnoreCase(userEmail).ifPresent(m -> memberMetricsRepository.delete(m));
                } catch (Exception e) {
                    System.err.println("Failed to delete user metrics: " + e.getMessage());
                }
            }

            // 3. Delete suggestions for this user
            if (!userEmail.isEmpty() && suggestionRepository != null) {
                try {
                    java.util.List<com.project.entity.Suggestion> suggestions = suggestionRepository.findByRecipientEmail(userEmail);
                    if (suggestions != null && !suggestions.isEmpty()) {
                        suggestionRepository.deleteAll(suggestions);
                    }
                } catch (Exception e) {
                    System.err.println("Failed to delete user suggestions: " + e.getMessage());
                }
            }

            // 4. Delete notifications targeted to this user
            if (!userEmail.isEmpty() && notificationRepository != null) {
                try {
                    java.util.List<com.project.entity.Notification> notifications = notificationRepository.findAll();
                    java.util.List<com.project.entity.Notification> toDelete = new java.util.ArrayList<>();
                    for (com.project.entity.Notification n : notifications) {
                        if (n.getTargetEmail() != null && n.getTargetEmail().equalsIgnoreCase(userEmail)) {
                            toDelete.add(n);
                        }
                    }
                    if (!toDelete.isEmpty()) {
                        notificationRepository.deleteAll(toDelete);
                    }
                } catch (Exception e) {
                    System.err.println("Failed to delete user notifications: " + e.getMessage());
                }
            }

            // 5. Clean up Team references (leader, mentor, or member count)
            if (teamRepository != null && (!userName.isEmpty() || (user.getTeam() != null && !user.getTeam().trim().isEmpty()))) {
                try {
                    java.util.Set<String> userTeams = new java.util.HashSet<>();
                    if (user.getTeam() != null && !user.getTeam().trim().isEmpty()
                            && !"Not Assigned".equalsIgnoreCase(user.getTeam().trim())) {
                        for (String teamName : user.getTeam().split(",")) {
                            String trimmedTeam = teamName.trim();
                            if (!trimmedTeam.isEmpty()) {
                                userTeams.add(trimmedTeam.toLowerCase());
                            }
                        }
                    }

                    java.util.List<com.project.entity.Team> teams = teamRepository.findAll();
                    for (com.project.entity.Team t : teams) {
                        boolean modified = false;
                        if (!userName.isEmpty() && t.getLeaderName() != null && t.getLeaderName().equalsIgnoreCase(userName)) {
                            t.setLeaderName("Not Assigned");
                            modified = true;
                        }
                        if (!userName.isEmpty() && t.getMentorName() != null && t.getMentorName().equalsIgnoreCase(userName)) {
                            t.setMentorName("Not Assigned");
                            modified = true;
                        }
                        if (t.getName() != null && userTeams.contains(t.getName().trim().toLowerCase())
                                && t.getMembersCount() != null && t.getMembersCount() > 0) {
                            t.setMembersCount(t.getMembersCount() - 1);
                            modified = true;
                        }
                        if (modified) {
                            teamRepository.save(t);
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Failed to clean up team references: " + e.getMessage());
                }
            }

            // 6. Clean up Project references (mentor, assigned tasks)
            if (projectRepository != null && (!userName.isEmpty() || !userEmail.isEmpty())) {
                try {
                    java.util.List<com.project.entity.Project> projects = projectRepository.findAll();
                    for (com.project.entity.Project p : projects) {
                        boolean modified = false;
                        if (!userName.isEmpty() && p.getMentorName() != null && p.getMentorName().equalsIgnoreCase(userName)) {
                            p.setMentorName("Not Assigned");
                            modified = true;
                        }
                        if (p.getTasks() != null) {
                            for (com.project.entity.Task task : p.getTasks()) {
                                if (isAssignedToUser(task, userName, userEmail)) {
                                    task.setStudent("Unassigned");
                                    modified = true;
                                }
                            }
                        }
                        if (modified) {
                            projectRepository.save(p);
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Failed to clean up project references: " + e.getMessage());
                }
            }

            // 7. Clean up standalone Tasks assigned to this user
            if (taskRepository != null && (!userName.isEmpty() || !userEmail.isEmpty())) {
                try {
                    java.util.List<com.project.entity.Task> tasks = taskRepository.findAll();
                    for (com.project.entity.Task t : tasks) {
                        if (isAssignedToUser(t, userName, userEmail)) {
                            t.setStudent("Unassigned");
                            taskRepository.save(t);
                        }
                    }
                } catch (Exception e) {
                    System.err.println("Failed to clean up task references: " + e.getMessage());
                }
            }

            // Finally, delete user document from UserRepository
            userRepository.delete(user);
        } else {
            userRepository.deleteById(id);
        }
    }

    private boolean isAssignedToUser(com.project.entity.Task task, String userName, String userEmail) {
        if (task == null || task.getStudent() == null) {
            return false;
        }
        String assignedStudent = task.getStudent().trim();
        return (!userName.isEmpty() && assignedStudent.equalsIgnoreCase(userName))
                || (!userEmail.isEmpty() && assignedStudent.equalsIgnoreCase(userEmail));
    }

    private void sanitizeUserSkills(User user) {
        if (user != null && user.getSkills() != null) {
            java.util.Set<String> seen = new java.util.LinkedHashSet<>();
            java.util.List<String> cleaned = new java.util.ArrayList<>();
            for (String s : user.getSkills()) {
                if (s != null && !s.trim().isEmpty()) {
                    String trimmed = s.trim();
                    trimmed = trimmed.replaceAll("(?i)^(languages|programming\\s+languages|frameworks|libraries|databases|tools|technologies|platforms|cloud|concepts|others)\\s*:\\s*", "").trim();
                    if (!trimmed.isEmpty()) {
                        String key = trimmed.toLowerCase().replaceAll("[\\s\\-_.:]", "");
                        if (seen.add(key)) {
                            cleaned.add(trimmed);
                        }
                    }
                }
            }
            user.setSkills(cleaned);
        }
    }

    private void validateUser(User user) {
        if (user.getName() == null || user.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("User name is required");
        }

        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }

        if (user.getDepartment() == null || user.getDepartment().trim().isEmpty()) {
            throw new IllegalArgumentException("Department is required");
        }

        sanitizeUserSkills(user);
    }
}
