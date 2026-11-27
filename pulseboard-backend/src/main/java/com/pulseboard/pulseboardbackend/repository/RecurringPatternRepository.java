package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.RecurringPattern;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface RecurringPatternRepository
        extends JpaRepository<RecurringPattern, Long> {

    Optional<RecurringPattern> findByCategoryIgnoreCase(String category);

    @Query("""
    SELECT p
    FROM RecurringPattern p
    WHERE (:category = ''
           OR LOWER(p.category) = LOWER(:category))
      AND (
          :search = ''
          OR LOWER(p.category) LIKE LOWER(CONCAT('%', :search, '%'))
          OR LOWER(p.summary) LIKE LOWER(CONCAT('%', :search, '%'))
      )
    ORDER BY p.updatedAt DESC
""")
    Page<RecurringPattern> searchPatterns(
            @Param("category") String category,
            @Param("search") String search,
            Pageable pageable
    );
}