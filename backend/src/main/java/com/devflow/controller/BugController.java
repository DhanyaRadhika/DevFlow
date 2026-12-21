
package com.devflow.controller;

import com.devflow.entity.Bug;
import com.devflow.service.BugService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bugs")
@CrossOrigin(origins = "http://localhost:5173")
public class BugController {

    private final BugService bugService;

    public BugController(BugService bugService) {
        this.bugService = bugService;
    }

    // Report a bug
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD', 'TESTER')")
    public Bug createBug(
            @RequestBody Bug bug,
            Authentication authentication) {

        return bugService.createBug(
                bug,
                authentication.getName()
        );
    }

    // Get all bugs
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD', 'TESTER')")
    public List<Bug> getAllBugs() {
        return bugService.getAllBugs();
    }

    // Get bug by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD', 'TESTER')")
    public Bug getBugById(@PathVariable Long id) {
        return bugService.getBugById(id);
    }

    // Update bug
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD', 'TESTER')")
    public Bug updateBug(
            @PathVariable Long id,
            @RequestBody Bug bug,
            Authentication authentication) {

        return bugService.updateBug(
                id,
                bug,
                authentication.getName()
        );
    }

    // Update bug status
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD', 'TESTER')")
    public Bug updateBugStatus(
            @PathVariable Long id,
            @RequestParam String status,
            Authentication authentication) {

        return bugService.updateBugStatus(
                id,
                status,
                authentication.getName()
        );
    }

    // Delete bug
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEAM_LEAD')")
    public String deleteBug(
            @PathVariable Long id,
            Authentication authentication) {

        bugService.deleteBug(
                id,
                authentication.getName()
        );

        return "Bug deleted successfully!";
    }
}
