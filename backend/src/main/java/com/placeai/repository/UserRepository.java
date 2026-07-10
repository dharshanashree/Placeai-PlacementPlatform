package com.placeai.repository;

import com.placeai.model.User;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.Statement;
import java.util.List;
import java.util.Optional;

@Repository
public class UserRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private static final String SELECT_ALL_FIELDS =
        "id, full_name, email, password_hash, role, readiness_score, aptitude_score, coding_score, ats_score, created_at, updated_at";

    public Long save(User user) {
        String sql = "INSERT INTO users (full_name, email, password_hash, role, readiness_score, aptitude_score, coding_score, ats_score) " +
                     "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, user.getFullName());
            ps.setString(2, user.getEmail());
            ps.setString(3, user.getPasswordHash());
            ps.setString(4, user.getRole());
            ps.setInt(5, user.getReadinessScore() == null ? 0 : user.getReadinessScore());
            ps.setInt(6, user.getAptitudeScore() == null ? 0 : user.getAptitudeScore());
            ps.setInt(7, user.getCodingScore() == null ? 0 : user.getCodingScore());
            ps.setInt(8, user.getAtsScore() == null ? 0 : user.getAtsScore());
            return ps;
        }, keyHolder);
        return keyHolder.getKey().longValue();
    }

    public Optional<User> findByEmail(String email) {
        String sql = "SELECT " + SELECT_ALL_FIELDS + " FROM users WHERE email = ?";
        List<User> results = jdbcTemplate.query(sql, this::mapRow, email);
        return results.stream().findFirst();
    }

    public Optional<User> findById(Long id) {
        String sql = "SELECT " + SELECT_ALL_FIELDS + " FROM users WHERE id = ?";
        List<User> results = jdbcTemplate.query(sql, this::mapRow, id);
        return results.stream().findFirst();
    }

    public boolean existsByEmail(String email) {
        String sql = "SELECT COUNT(*) FROM users WHERE email = ?";
        Integer count = jdbcTemplate.queryForObject(sql, Integer.class, email);
        return count != null && count > 0;
    }

    public void updateScores(Long userId, int readiness, int aptitude, int coding, int ats) {
        String sql = "UPDATE users SET readiness_score = ?, aptitude_score = ?, coding_score = ?, ats_score = ? WHERE id = ?";
        jdbcTemplate.update(sql, readiness, aptitude, coding, ats, userId);
    }

    public List<User> findAllByRole(String role) {
        String sql = "SELECT " + SELECT_ALL_FIELDS + " FROM users WHERE role = ? ORDER BY created_at DESC";
        return jdbcTemplate.query(sql, this::mapRow, role);
    }

    private User mapRow(java.sql.ResultSet rs, int rowNum) throws java.sql.SQLException {
        User u = new User();
        u.setId(rs.getLong("id"));
        u.setFullName(rs.getString("full_name"));
        u.setEmail(rs.getString("email"));
        u.setPasswordHash(rs.getString("password_hash"));
        u.setRole(rs.getString("role"));
        u.setReadinessScore(rs.getInt("readiness_score"));
        u.setAptitudeScore(rs.getInt("aptitude_score"));
        u.setCodingScore(rs.getInt("coding_score"));
        u.setAtsScore(rs.getInt("ats_score"));
        u.setCreatedAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toLocalDateTime() : null);
        u.setUpdatedAt(rs.getTimestamp("updated_at") != null ? rs.getTimestamp("updated_at").toLocalDateTime() : null);
        return u;
    }
}
