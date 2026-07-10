package com.placeai.repository;

import com.placeai.model.Drive;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class DriveRepository {

    private final JdbcTemplate jdbcTemplate;

    public DriveRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String BASE_SELECT =
        "SELECT d.*, c.name AS company_name FROM drives d JOIN companies c ON d.company_id = c.id ";

    public List<Drive> findAll() {
        String sql = BASE_SELECT + "ORDER BY d.drive_date ASC";
        return jdbcTemplate.query(sql, this::mapRow);
    }

    public List<Drive> findUpcoming(int limitCount) {
        String sql = BASE_SELECT + "WHERE d.drive_date >= CURDATE() ORDER BY d.drive_date ASC LIMIT ?";
        return jdbcTemplate.query(sql, this::mapRow, limitCount);
    }

    public Long save(Drive d) {
        String sql = "INSERT INTO drives (company_id, role_title, employment_type, eligibility_state, total_applications, eligible_pool, drive_date, mode, win_probability, status) " +
                     "VALUES (?,?,?,?,?,?,?,?,?,?)";
        jdbcTemplate.update(sql, d.getCompanyId(), d.getRoleTitle(), d.getEmploymentType(), d.getEligibilityState(),
                d.getTotalApplications(), d.getEligiblePool(), d.getDriveDate(), d.getMode(), d.getWinProbability(), d.getStatus());
        return jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }

    public java.util.Optional<Drive> findById(Long id) {
        String sql = BASE_SELECT + "WHERE d.id = ?";
        return jdbcTemplate.query(sql, this::mapRow, id).stream().findFirst();
    }

    public int countActive() {
        Integer c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM drives WHERE status != 'Closed'", Integer.class);
        return c == null ? 0 : c;
    }

    /** Top drives ranked by win probability, used as a deterministic "match" proxy for the student dashboard. */
    public java.util.List<java.util.Map<String, Object>> findTopMatches(int limitCount) {
        String sql = "SELECT d.id, c.name AS company_name, d.role_title, d.mode, d.win_probability, " +
                     "c.avg_package_lpa, d.status " +
                     "FROM drives d JOIN companies c ON d.company_id = c.id " +
                     "WHERE d.status != 'Closed' " +
                     "ORDER BY d.win_probability DESC LIMIT ?";
        return jdbcTemplate.queryForList(sql, limitCount);
    }

    private Drive mapRow(ResultSet rs, int rowNum) throws SQLException {
        Drive d = new Drive();
        d.setId(rs.getLong("id"));
        d.setCompanyId(rs.getLong("company_id"));
        d.setCompanyName(rs.getString("company_name"));
        d.setRoleTitle(rs.getString("role_title"));
        d.setEmploymentType(rs.getString("employment_type"));
        d.setEligibilityState(rs.getString("eligibility_state"));
        d.setTotalApplications(rs.getInt("total_applications"));
        d.setEligiblePool(rs.getInt("eligible_pool"));
        d.setDriveDate(rs.getDate("drive_date") != null ? rs.getDate("drive_date").toLocalDate() : null);
        d.setMode(rs.getString("mode"));
        d.setWinProbability(rs.getInt("win_probability"));
        d.setStatus(rs.getString("status"));
        return d;
    }
}
