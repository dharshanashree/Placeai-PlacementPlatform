package com.placeai.repository;

import com.placeai.model.Company;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Repository
public class CompanyRepository {

    private final JdbcTemplate jdbcTemplate;

    public CompanyRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Company> findAll(int limit, int offset) {
        String sql = "SELECT * FROM companies ORDER BY ai_health_score DESC LIMIT ? OFFSET ?";
        return jdbcTemplate.query(sql, this::mapRow, limit, offset);
    }

    public int countAll() {
        Integer c = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM companies", Integer.class);
        return c == null ? 0 : c;
    }

    public Optional<Company> findById(Long id) {
        String sql = "SELECT * FROM companies WHERE id = ?";
        return jdbcTemplate.query(sql, this::mapRow, id).stream().findFirst();
    }

    public Long save(Company c) {
        String sql = "INSERT INTO companies (name, industry, tier, ai_health_score, status, avg_package_lpa, description) VALUES (?,?,?,?,?,?,?)";
        jdbcTemplate.update(sql, c.getName(), c.getIndustry(), c.getTier(), c.getAiHealthScore(),
                c.getStatus(), c.getAvgPackageLpa(), c.getDescription());
        return jdbcTemplate.queryForObject("SELECT LAST_INSERT_ID()", Long.class);
    }

    private Company mapRow(ResultSet rs, int rowNum) throws SQLException {
        Company c = new Company();
        c.setId(rs.getLong("id"));
        c.setName(rs.getString("name"));
        c.setIndustry(rs.getString("industry"));
        c.setTier(rs.getString("tier"));
        c.setAiHealthScore(rs.getInt("ai_health_score"));
        c.setStatus(rs.getString("status"));
        c.setAvgPackageLpa(rs.getBigDecimal("avg_package_lpa"));
        c.setDescription(rs.getString("description"));
        return c;
    }
}
