package com.placeai.repository;

import com.placeai.model.Offer;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;

@Repository
public class OfferRepository {

    private final JdbcTemplate jdbcTemplate;

    public OfferRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String BASE_SELECT =
        "SELECT o.*, u.full_name AS candidate_name FROM offers o " +
        "JOIN applications a ON o.application_id = a.id " +
        "JOIN users u ON a.student_id = u.id ";

    public List<Offer> findAll(int limit, int offset) {
        String sql = BASE_SELECT + "ORDER BY o.issued_at DESC LIMIT ? OFFSET ?";
        return jdbcTemplate.query(sql, this::mapRow, limit, offset);
    }

    public int countAll() {
        Integer c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM offers", Integer.class);
        return c == null ? 0 : c;
    }

    public double acceptanceRate() {
        String sql = "SELECT " +
            "ROUND(100.0 * SUM(CASE WHEN status='ACCEPTED' THEN 1 ELSE 0 END) / NULLIF(COUNT(*),0), 1) AS rate " +
            "FROM offers";
        Double rate = jdbcTemplate.queryForObject(sql, Double.class);
        return rate == null ? 0.0 : rate;
    }

    public int countByStatus(String status) {
        String sql = "SELECT COUNT(*) FROM offers WHERE status = ?";
        Integer c = jdbcTemplate.queryForObject(sql, Integer.class, status);
        return c == null ? 0 : c;
    }

    public Long issueOffer(Long applicationId, java.math.BigDecimal packageAmount, String department, int aiYieldScore) {
        String sql = "INSERT INTO offers (application_id, package_amount, department, status, ai_yield_score) VALUES (?,?,?,'PENDING',?)";
        jdbcTemplate.update(sql, applicationId, packageAmount, department, aiYieldScore);
        return jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }

    public void respondToOffer(Long offerId, String status) {
        String sql = "UPDATE offers SET status = ?, responded_at = NOW() WHERE id = ?";
        jdbcTemplate.update(sql, status, offerId);
    }

    private Offer mapRow(ResultSet rs, int rowNum) throws SQLException {
        Offer o = new Offer();
        o.setId(rs.getLong("id"));
        o.setApplicationId(rs.getLong("application_id"));
        o.setCandidateName(rs.getString("candidate_name"));
        o.setDepartment(rs.getString("department"));
        o.setPackageAmount(rs.getBigDecimal("package_amount"));
        o.setStatus(rs.getString("status"));
        o.setAiYieldScore(rs.getInt("ai_yield_score"));
        return o;
    }
}
