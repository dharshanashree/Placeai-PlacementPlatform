package com.placeai.repository;

import com.placeai.model.Application;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Repository
public class ApplicationRepository {

    private final JdbcTemplate jdbcTemplate;

    public ApplicationRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String BASE_SELECT =
        "SELECT a.*, u.full_name AS student_name, d.role_title, c.name AS company_name " +
        "FROM applications a " +
        "JOIN users u ON a.student_id = u.id " +
        "JOIN drives d ON a.drive_id = d.id " +
        "JOIN companies c ON d.company_id = c.id ";

    public boolean existsForStudentAndDrive(Long studentId, Long driveId) {
        String sql = "SELECT COUNT(*) FROM applications WHERE student_id = ? AND drive_id = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, studentId, driveId);
        return count != null && count > 0;
    }

    public Long apply(Long studentId, Long driveId, int matchPercent) {
        String sql = "INSERT INTO applications (student_id, drive_id, match_percent, status) VALUES (?, ?, ?, 'APPLIED')";
        jdbcTemplate.update(sql, studentId, driveId, matchPercent);
        // bump total_applications count on the drive
        jdbcTemplate.update("UPDATE drives SET total_applications = total_applications + 1 WHERE id = ?", driveId);
        return jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }

    public List<Application> findByStudent(Long studentId) {
        String sql = BASE_SELECT + "WHERE a.student_id = ? ORDER BY a.applied_at DESC";
        return jdbcTemplate.query(sql, this::mapRow, studentId);
    }

    public List<Application> findByDrive(Long driveId) {
        String sql = BASE_SELECT + "WHERE a.drive_id = ? ORDER BY a.match_percent DESC";
        return jdbcTemplate.query(sql, this::mapRow, driveId);
    }

    public List<Application> findAllForOfficer() {
        String sql = BASE_SELECT + "ORDER BY a.applied_at DESC LIMIT 100";
        return jdbcTemplate.query(sql, this::mapRow);
    }

    /** Applications that are SELECTED but don't have an offer yet - recruiter's queue. */
    public List<Application> findSelectedWithoutOffer() {
        String sql = BASE_SELECT +
            "WHERE a.status = 'SELECTED' AND a.id NOT IN (SELECT application_id FROM offers) " +
            "ORDER BY a.applied_at DESC";
        return jdbcTemplate.query(sql, this::mapRow);
    }

    public Optional<Application> findById(Long id) {
        String sql = BASE_SELECT + "WHERE a.id = ?";
        return jdbcTemplate.query(sql, this::mapRow, id).stream().findFirst();
    }

    public void updateStatus(Long applicationId, String status, String aiFeedback) {
        String sql = "UPDATE applications SET status = ?, ai_feedback = ? WHERE id = ?";
        jdbcTemplate.update(sql, status, aiFeedback, applicationId);
    }

    /** Returns [studentEmail, studentName, companyName] for a given application - used for email notifications. */
    public String[] getStudentContactByApplicationId(Long applicationId) {
        String sql = "SELECT u.email, u.full_name, c.name AS company_name " +
                     "FROM applications a " +
                     "JOIN users u ON a.student_id = u.id " +
                     "JOIN drives d ON a.drive_id = d.id " +
                     "JOIN companies c ON d.company_id = c.id " +
                     "WHERE a.id = ?";
        return jdbcTemplate.query(sql, (rs, rowNum) -> new String[] {
                rs.getString("email"), rs.getString("full_name"), rs.getString("company_name")
        }, applicationId).stream().findFirst().orElse(null);
    }

    private Application mapRow(ResultSet rs, int rowNum) throws SQLException {
        Application a = new Application();
        a.setId(rs.getLong("id"));
        a.setStudentId(rs.getLong("student_id"));
        a.setStudentName(rs.getString("student_name"));
        a.setDriveId(rs.getLong("drive_id"));
        a.setRoleTitle(rs.getString("role_title"));
        a.setCompanyName(rs.getString("company_name"));
        a.setMatchPercent(rs.getInt("match_percent"));
        a.setStatus(rs.getString("status"));
        a.setAiFeedback(rs.getString("ai_feedback"));
        a.setAppliedAt(rs.getTimestamp("applied_at") != null ? rs.getTimestamp("applied_at").toLocalDateTime() : null);
        return a;
    }
}
