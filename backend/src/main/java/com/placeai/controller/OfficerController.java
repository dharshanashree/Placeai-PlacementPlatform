package com.placeai.controller;

import com.placeai.model.Company;
import com.placeai.model.Drive;
import com.placeai.repository.ApplicationRepository;
import com.placeai.repository.CompanyRepository;
import com.placeai.repository.DriveRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/officer")
@CrossOrigin
public class OfficerController {

    private final CompanyRepository companyRepository;
    private final DriveRepository driveRepository;
    private final ApplicationRepository applicationRepository;

    public OfficerController(CompanyRepository companyRepository, DriveRepository driveRepository,
                              ApplicationRepository applicationRepository) {
        this.companyRepository = companyRepository;
        this.driveRepository = driveRepository;
        this.applicationRepository = applicationRepository;
    }

    @GetMapping("/dashboard-summary")
    public Map<String, Object> dashboardSummary() {
        return Map.of(
            "activeDrives", driveRepository.countActive(),
            "eligiblePool", companyRepository.countAll(), // placeholder aggregation
            "companies", companyRepository.findAll(10, 0)
        );
    }

    @GetMapping("/drives")
    public Object getDrives() {
        return driveRepository.findAll();
    }

    @GetMapping("/companies")
    public Object getCompanies(@RequestParam(defaultValue = "10") int limit,
                                @RequestParam(defaultValue = "0") int offset) {
        return Map.of(
            "total", companyRepository.countAll(),
            "companies", companyRepository.findAll(limit, offset)
        );
    }

    /** Officer adds a new partner company to the directory. */
    @PostMapping("/companies")
    public Object addCompany(@RequestBody Map<String, Object> body) {
        Company c = new Company();
        c.setName((String) body.get("name"));
        c.setIndustry((String) body.get("industry"));
        c.setTier(body.getOrDefault("tier", "SILVER").toString());
        c.setAiHealthScore(body.get("aiHealthScore") != null ? Integer.valueOf(body.get("aiHealthScore").toString()) : 50);
        c.setStatus(body.getOrDefault("status", "Idle").toString());
        c.setAvgPackageLpa(body.get("avgPackageLpa") != null ? new BigDecimal(body.get("avgPackageLpa").toString()) : BigDecimal.ZERO);
        c.setDescription((String) body.get("description"));

        Long id = companyRepository.save(c);
        return Map.of("id", id, "status", "CREATED");
    }

    /** Officer schedules a new placement drive for an existing company. */
    @PostMapping("/drives")
    public Object addDrive(@RequestBody Map<String, Object> body) {
        Drive d = new Drive();
        d.setCompanyId(Long.valueOf(body.get("companyId").toString()));
        d.setRoleTitle((String) body.get("roleTitle"));
        d.setEmploymentType(body.getOrDefault("employmentType", "Full Time").toString());
        d.setEligibilityState("AI_ANALYZING");
        d.setTotalApplications(0);
        d.setEligiblePool(body.get("eligiblePool") != null ? Integer.valueOf(body.get("eligiblePool").toString()) : 0);
        d.setDriveDate(LocalDate.parse(body.get("driveDate").toString()));
        d.setMode(body.getOrDefault("mode", "Virtual Drive").toString());
        d.setWinProbability(body.get("winProbability") != null ? Integer.valueOf(body.get("winProbability").toString()) : 50);
        d.setStatus("Upcoming");

        Long id = driveRepository.save(d);
        return Map.of("id", id, "status", "SCHEDULED");
    }

    /** Eligibility view for a specific drive: drive detail + every application against it, sorted by match %. */
    @GetMapping("/drives/{driveId}/eligibility")
    public Object driveEligibility(@PathVariable Long driveId) {
        Optional<Drive> drive = driveRepository.findById(driveId);
        if (drive.isEmpty()) {
            return Map.of("error", "Drive not found");
        }
        return Map.of(
            "drive", drive.get(),
            "applications", applicationRepository.findByDrive(driveId)
        );
    }

    /** Export a CSV placement report across all drives — downloadable from the Reports page. */
    @GetMapping("/reports/export")
    public ResponseEntity<byte[]> exportReport() {
        List<Drive> drives = driveRepository.findAll();
        StringBuilder csv = new StringBuilder();
        csv.append("Company,Role,Drive Date,Mode,Status,Eligibility State,Total Applications,Eligible Pool,Win Probability\n");
        for (Drive d : drives) {
            csv.append(csvSafe(d.getCompanyName())).append(",")
               .append(csvSafe(d.getRoleTitle())).append(",")
               .append(d.getDriveDate()).append(",")
               .append(csvSafe(d.getMode())).append(",")
               .append(csvSafe(d.getStatus())).append(",")
               .append(csvSafe(d.getEligibilityState())).append(",")
               .append(d.getTotalApplications()).append(",")
               .append(d.getEligiblePool()).append(",")
               .append(d.getWinProbability()).append("\n");
        }

        byte[] bytes = csv.toString().getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "placement-report.csv");
        return ResponseEntity.ok().headers(headers).body(bytes);
    }

    private String csvSafe(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
