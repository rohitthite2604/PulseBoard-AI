package com.pulseboard.pulseboardbackend.repository;

import com.pulseboard.pulseboardbackend.entity.Recommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import java.util.List;

public interface RecommendationRepository
        extends JpaRepository<Recommendation, Long> {

    @Modifying
    @Query("""
        DELETE FROM Recommendation r
        WHERE r.recurringPattern.id = :patternId
    """)
    int deleteByRecurringPatternId(
            @Param("patternId") Long patternId
    );

    @EntityGraph(attributePaths = "recurringPattern")
    Page<Recommendation> findByRecurringPattern_CategoryIgnoreCase(
            String category,
            Pageable pageable
    );

    @EntityGraph(attributePaths = "recurringPattern")
    Page<Recommendation> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = "recurringPattern")
    List<Recommendation> findByRecurringPattern_IdOrderByCreatedAtAsc(
            Long patternId
    );
}
