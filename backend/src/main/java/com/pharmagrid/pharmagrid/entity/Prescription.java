package com.pharmagrid.pharmagrid.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "prescriptions")
public class Prescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String fileName;

    @Column(length = 100)
    private String fileType;

    private Long fileSize;

    @Column(length = 50)
    private String fileSizeFormatted;

    private Integer pagesDetected = 1;

    @Column(length = 100)
    private String status = "Ready for OCR review";

    @Column(length = 150)
    private String doctorName;

    @Column(length = 150)
    private String patientName;

    @Column(columnDefinition = "TEXT")
    private String extractedItemsJson;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false)
    private LocalDateTime uploadedAt = LocalDateTime.now();

    public Prescription() {
    }

    public Prescription(String fileName, String fileType, Long fileSize, String fileSizeFormatted, Integer pagesDetected, String status) {
        this.fileName = fileName;
        this.fileType = fileType;
        this.fileSize = fileSize;
        this.fileSizeFormatted = fileSizeFormatted;
        this.pagesDetected = pagesDetected;
        this.status = status;
        this.uploadedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFileType() {
        return fileType;
    }

    public void setFileType(String fileType) {
        this.fileType = fileType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public String getFileSizeFormatted() {
        return fileSizeFormatted;
    }

    public void setFileSizeFormatted(String fileSizeFormatted) {
        this.fileSizeFormatted = fileSizeFormatted;
    }

    public Integer getPagesDetected() {
        return pagesDetected;
    }

    public void setPagesDetected(Integer pagesDetected) {
        this.pagesDetected = pagesDetected;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getExtractedItemsJson() {
        return extractedItemsJson;
    }

    public void setExtractedItemsJson(String extractedItemsJson) {
        this.extractedItemsJson = extractedItemsJson;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }
}
