
package com.pharmagrid.pharmagrid.repository;

import com.pharmagrid.pharmagrid.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OtpVerificationRepository
        extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByIdentifierOrderByCreatedAtDesc(
            String identifier
    );

    List<OtpVerification> findByIdentifier(String identifier);

    void deleteByIdentifier(String identifier);
}
