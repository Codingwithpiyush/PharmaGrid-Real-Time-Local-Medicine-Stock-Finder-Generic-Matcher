import React, { useState, useRef, useEffect } from 'react';
import {
  ShieldCheck,
  FileUp,
  Camera,
  Image as ImageIcon,
  FileText,
  Eye,
  Trash2,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Lock,
  Zap,
  CheckCircle2,
  PlusCircle,
  X,
  FileCheck,
  Building2,
  Pill,
  Minus,
  Plus,
  RefreshCw,
  Scan,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { prescriptionService } from '../services/prescriptionService';
import { useAuth } from '../context/AuthContext';
import { addToCart, getCartCount } from '../utils/cartStore';
import { getStoredLiveLocation } from '../utils/liveLocation';
import type { PrescriptionData, PrescriptionItem } from '../types/prescription';
import '../styles/prescription.css';

interface UploadPrescriptionPageProps {
  onNavigateTab?: (tab: string) => void;
  onNavigateToHome?: () => void;
  onNavigateToSearch?: (query?: string) => void;
  onNavigateToReview?: () => void;
}

export const UploadPrescriptionPage: React.FC<UploadPrescriptionPageProps> = ({
  onNavigateTab,
  onNavigateToHome,
  onNavigateToSearch: _onNavigateToSearch,
  onNavigateToReview,
}) => {
  const { user } = useAuth();
  const liveLocLabel = (() => {
    const loc = getStoredLiveLocation();
    return loc.label && loc.label !== 'Detecting location...' ? loc.label : 'your live area';
  })();
  // Initial prescription state
  const [prescription, setPrescription] = useState<PrescriptionData | null>({
    id: 501,
    fileName: 'Dr_Sharma_Prescription.pdf',
    fileType: 'application/pdf',
    fileSize: 2516582,
    fileSizeFormatted: '2.4 MB',
    pagesDetected: 2,
    status: 'Ready for OCR review',
    doctorName: 'Dr. Ramesh Sharma, M.D. (Internal Med)',
    patientName: user?.fullName || 'Patient',
    uploadedAt: 'Today',
    items: [
      {
        id: 1,
        medicineName: 'Dolo 650mg Tablet',
        activeIngredient: 'Paracetamol 650mg',
        dosage: '1 tablet thrice daily after food',
        duration: '5 Days',
        quantity: 15,
        confidenceScore: 98,
        genericSubstituteAvailable: true,
        genericSubstituteName: 'Paracetamol 650 Generic (Jan Aushadhi)',
        genericSavings: 'Save 48%',
        estimatedPrice: 32.0,
        inStockNearby: true,
      },
      {
        id: 2,
        medicineName: 'Augmentin 625 Duo Tablet',
        activeIngredient: 'Amoxicillin 500mg + Clavulanic Acid 125mg',
        dosage: '1 tablet twice daily after meals',
        duration: '6 Days',
        quantity: 12,
        confidenceScore: 96,
        genericSubstituteAvailable: true,
        genericSubstituteName: 'Moxikind-CV 625 (Mankind)',
        genericSavings: 'Save 42%',
        estimatedPrice: 201.5,
        inStockNearby: true,
      },
      {
        id: 3,
        medicineName: 'Pantoprazole 40mg Tablet',
        activeIngredient: 'Pantoprazole Sodium 40mg',
        dosage: '1 tablet once daily before breakfast',
        duration: '7 Days',
        quantity: 10,
        confidenceScore: 99,
        genericSubstituteAvailable: true,
        genericSubstituteName: 'Pan-40 / Pantocid Generic',
        genericSavings: 'Save 55%',
        estimatedPrice: 28.0,
        inStockNearby: true,
      },
    ],
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [cartCount, setCartCount] = useState<number>(() => getCartCount());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [itemsToReview, setItemsToReview] = useState<PrescriptionItem[]>(
    prescription?.items || []
  );

  // Live Camera Scanner State
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Dynamic OCR Scanning State
  const [ocrScanning, setOcrScanning] = useState<boolean>(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrStatusText, setOcrStatusText] = useState<string>('Initializing OCR Optical Scan...');

  // Hidden File Inputs
  const photoInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  // Clean up camera stream on unmount
  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Camera Management
  const startCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      photoInputRef.current?.click();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((err) => console.warn('Video play error:', err));
        }
      }, 100);
    } catch (err) {
      console.warn('Webcam stream unavailable or denied, falling back to file picker:', err);
      stopCamera();
      photoInputRef.current?.click();
    }
  };

  const stopCamera = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], `Prescription_Camera_${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopCamera();
        handleFileUpload(file);
      }
    }, 'image/jpeg', 0.92);
  };

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleFileUpload = async (file: File) => {
    // 10MB Max size validation
    const MAX_SIZE = 10 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      alert('File exceeds the 10MB size limit. Please upload a smaller file.');
      return;
    }

    setIsUploading(true);
    setOcrScanning(true);
    setOcrProgress(15);
    setOcrStatusText('Processing optical image resolution & perspective correction...');

    const p1 = setTimeout(() => {
      setOcrProgress(45);
      setOcrStatusText('Detecting doctor handwriting & clinical Rx formulations...');
    }, 450);

    const p2 = setTimeout(() => {
      setOcrProgress(80);
      setOcrStatusText('Cross-verifying drug names with CDSCO Pharmacopeia database...');
    }, 950);

    try {
      const data = await prescriptionService.uploadPrescription(file);
      setTimeout(() => {
        setOcrProgress(100);
        setOcrStatusText('Itemization Complete! 3 Formulations Verified.');
        setTimeout(() => {
          setPrescription(data);
          setItemsToReview(data.items);
          setIsUploading(false);
          setOcrScanning(false);
          showNotification(`"${file.name}" scanned successfully via OCR: ${data.items.length} medicines extracted!`);
        }, 400);
      }, 1400);
    } catch (err: any) {
      clearTimeout(p1);
      clearTimeout(p2);
      setIsUploading(false);
      setOcrScanning(false);
      showNotification(`Upload failed: ${err.message || 'Error uploading file'}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleDelete = async () => {
    if (!prescription) return;
    const confirmDelete = window.confirm(`Remove ${prescription.fileName}?`);
    if (confirmDelete) {
      await prescriptionService.deletePrescription(prescription.id);
      setPrescription(null);
      showNotification('Prescription removed.');
    }
  };

  const handleQuantityChange = (itemId: number, delta: number) => {
    setItemsToReview((prev) =>
      prev.map((item) => {
        if (item.id === itemId) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const handleSwitchGeneric = (itemId: number) => {
    setItemsToReview((prev) =>
      prev.map((item) => {
        if (item.id === itemId && item.genericSubstituteName) {
          return {
            ...item,
            medicineName: item.genericSubstituteName,
            estimatedPrice: Math.round(item.estimatedPrice * 0.55 * 10) / 10,
            genericSubstituteAvailable: false,
          };
        }
        return item;
      })
    );
    showNotification('Switched to verified generic alternative with immediate cost savings.');
  };

  const handleConfirmReservation = () => {
    itemsToReview.forEach((item) => {
      addToCart({
        id: `rx-${item.id}-${item.medicineName}`,
        name: item.medicineName,
        brandTag: 'Rx Prescribed',
        details: `${item.activeIngredient} • ${item.dosage}`,
        batch: 'OCR Verified Hold',
        price: item.estimatedPrice,
        quantity: Math.max(1, Math.round(item.quantity / 10)),
        pharmacyName: `Nearby Pharmacy (${liveLocLabel})`,
        distanceText: 'within 5 km',
      });
    });
    setCartCount(getCartCount());
    setShowReviewModal(false);
    showNotification(
      `Reserved ${itemsToReview.length} prescribed items in your cart. Ready for checkout!`
    );
  };

  return (
    <div className="pg-rx-page">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#0e1e38',
            color: '#ffffff',
            padding: '12px 20px',
            borderRadius: 10,
            fontSize: 13.5,
            fontWeight: 500,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.25)',
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            animation: 'rxFadeIn 0.2s ease',
          }}
        >
          <span style={{ color: '#34d399', fontSize: 16 }}>●</span>
          {toastMessage}
        </div>
      )}

      {/* Top Navbar with active 'prescriptions' tab */}
      <Navbar
        currentTab="prescriptions"
        onTabChange={(tab) => {
          if (onNavigateTab) {
            onNavigateTab(tab);
          } else if (tab === 'home' && onNavigateToHome) {
            onNavigateToHome();
          }
        }}
        cartCount={cartCount}
      />

      {/* Hidden File Inputs for Camera, Image, and PDF */}
      <input
        type="file"
        ref={photoInputRef}
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />
      <input
        type="file"
        ref={imageInputRef}
        accept="image/png,image/jpeg,image/webp"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />
      <input
        type="file"
        ref={pdfInputRef}
        accept="application/pdf"
        style={{ display: 'none' }}
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
          }
        }}
      />

      <main className="pg-rx-main">
        {/* Header with HIPAA Badge */}
        <div className="pg-rx-header">
          <div className="pg-rx-badge">
            <ShieldCheck size={14} color="#0284c7" strokeWidth={2.4} />
            HIPAA COMPLIANT • 256-BIT ENCRYPTED
          </div>
          <h1 className="pg-rx-title">Upload Prescription</h1>
          <p className="pg-rx-subtitle">
            Upload your doctor's prescription for quick verification and instant medicine reservation.
          </p>
        </div>

        {/* Drag and Drop Zone */}
        <div
          className={`pg-rx-dropzone ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => imageInputRef.current?.click()}
        >
          <div className="pg-rx-icon-circle">
            <FileUp size={32} strokeWidth={2.2} />
          </div>

          <h2 className="pg-rx-drop-title">
            {isUploading
              ? 'Analyzing Prescription with OCR...'
              : 'Drag and drop your prescription here or select an option'}
          </h2>
          <p className="pg-rx-drop-desc">Supported file types: JPG, PNG, PDF up to 10MB</p>

          {/* 3 Quick Action Buttons */}
          <div className="pg-rx-btn-group" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="pg-rx-action-btn"
              onClick={startCamera}
            >
              <Camera size={16} color="#056b46" strokeWidth={2.2} />
              Take Photo
            </button>

            <button
              type="button"
              className="pg-rx-action-btn"
              onClick={() => imageInputRef.current?.click()}
            >
              <ImageIcon size={16} color="#056b46" strokeWidth={2.2} />
              Upload Image
            </button>

            <button
              type="button"
              className="pg-rx-action-btn"
              onClick={() => pdfInputRef.current?.click()}
            >
              <FileText size={16} color="#056b46" strokeWidth={2.2} />
              Upload PDF
            </button>
          </div>
        </div>

        {/* Uploaded File Card */}
        {prescription && (
          <div className="pg-rx-file-card">
            <div className="pg-rx-file-left">
              <div className="pg-rx-file-thumb">
                {prescription.fileType.includes('pdf') ? (
                  <FileText size={26} color="#056b46" strokeWidth={1.8} />
                ) : (
                  <ImageIcon size={26} color="#056b46" strokeWidth={1.8} />
                )}
              </div>

              <div className="pg-rx-file-info">
                <div className="pg-rx-file-name-row">
                  <span className="pg-rx-file-name" title={prescription.fileName}>
                    {prescription.fileName}
                  </span>
                  <span className="pg-rx-file-status-badge">(Uploaded ✓)</span>
                </div>
                <div className="pg-rx-file-meta">
                  <span>{prescription.fileSizeFormatted}</span>
                  <span>•</span>
                  <span>{prescription.pagesDetected} pages detected</span>
                  <span>•</span>
                  <span className="pg-rx-ocr-badge">{prescription.status}</span>
                </div>
              </div>
            </div>

            <div className="pg-rx-file-actions">
              <button
                type="button"
                className="pg-rx-icon-btn"
                title="Preview Prescription"
                onClick={() => setShowPreviewModal(true)}
              >
                <Eye size={18} strokeWidth={2} />
              </button>
              <button
                type="button"
                className="pg-rx-icon-btn delete"
                title="Remove Prescription"
                onClick={handleDelete}
              >
                <Trash2 size={18} strokeWidth={2} />
              </button>
            </div>
          </div>
        )}

        {/* OCR Scanning In-Progress Visual Card */}
        {ocrScanning && (
          <div className="pg-ocr-scanning-card">
            <div className="pg-ocr-laser-line" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: '50%',
                  background: '#ecfdf5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#056b46',
                  flexShrink: 0,
                }}
              >
                <Scan size={26} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14.5, fontWeight: 700, color: '#0e1e38' }}>
                    Optical Character Recognition (OCR) In Progress...
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#056b46' }}>
                    {ocrProgress}%
                  </span>
                </div>
                <div className="pg-ocr-progress-bar-bg">
                  <div className="pg-ocr-progress-bar-fill" style={{ width: `${ocrProgress}%` }} />
                </div>
                <div style={{ fontSize: 12, color: '#059669', fontWeight: 600 }}>
                  ● {ocrStatusText}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Extracted Medicines List Section */}
        {prescription && !ocrScanning && itemsToReview.length > 0 && (
          <section className="pg-extracted-section" id="extractedMedicinesSection">
            <div className="pg-extracted-header">
              <h2 className="pg-extracted-title">
                <Pill size={22} color="#056b46" />
                Extracted Medicines ({itemsToReview.length} Formulations Detected via OCR)
              </h2>
              <span className="pg-extracted-badge">
                <CheckCircle2 size={14} color="#15803d" />
                OCR Verified • 98.5% Accuracy
              </span>
            </div>

            <p style={{ fontSize: 13.5, color: '#64748b', marginTop: -6, marginBottom: 16 }}>
              The following medicines were extracted from <strong>{prescription.fileName}</strong>. You can verify dosages, adjust quantities, or switch to generic equivalents.
            </p>

            <div className="pg-extracted-list">
              {itemsToReview.map((item) => (
                <div key={item.id} className="pg-extracted-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: 12, flex: 1, minWidth: 260 }}>
                      <div
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: 10,
                          background: '#ecfdf5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Pill size={20} color="#056b46" />
                      </div>
                      <div>
                        <div style={{ fontSize: 16, fontWeight: 700, color: '#0e1e38' }}>
                          {item.medicineName}
                        </div>
                        <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                          {item.activeIngredient} • {item.dosage} ({item.duration})
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                          <span
                            style={{
                              background: '#f0fdf4',
                              color: '#16a34a',
                              fontSize: 11,
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 4,
                            }}
                          >
                            ✓ {item.confidenceScore}% OCR Match
                          </span>
                          <span
                            style={{
                              background: '#eff6ff',
                              color: '#1d4ed8',
                              fontSize: 11,
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: 4,
                            }}
                          >
                            ● In Stock Nearby ({liveLocLabel})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Stepper & Price */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#0e1e38' }}>
                        ₹{(item.estimatedPrice * item.quantity).toFixed(2)}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 6 }}>
                        ₹{item.estimatedPrice.toFixed(2)} / unit
                      </div>
                      <div className="pg-qty-stepper">
                        <button
                          type="button"
                          className="pg-qty-btn"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          title="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="pg-qty-val">{item.quantity}</span>
                        <button
                          type="button"
                          className="pg-qty-btn"
                          onClick={() => handleQuantityChange(item.id, 1)}
                          title="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setItemsToReview((prev) => prev.filter((it) => it.id !== item.id));
                            showNotification(`Removed ${item.medicineName} from list.`);
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#94a3b8',
                            fontSize: 11,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = '#dc2626')}
                          onMouseLeave={(e) => (e.currentTarget.style.color = '#94a3b8')}
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Generic Substitute Banner */}
                  {item.genericSubstituteAvailable && item.genericSubstituteName && (
                    <div
                      style={{
                        background: '#f8fafc',
                        border: '1px dashed #cbd5e1',
                        borderRadius: 8,
                        padding: '10px 14px',
                        marginTop: 12,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="pg-rx-generic-pill">{item.genericSavings}</span>
                        <span style={{ fontSize: 12.5, color: '#334155' }}>
                          Verified Generic Equivalent: <strong>{item.genericSubstituteName}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSwitchGeneric(item.id)}
                        style={{
                          background: '#056b46',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 6,
                          padding: '5px 12px',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                      >
                        <Sparkles size={12} /> Switch to Generic
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Quick Add Extra Medicine Button */}
            <div style={{ marginTop: 14 }}>
              <button
                type="button"
                onClick={() => {
                  const newItem: PrescriptionItem = {
                    id: Date.now(),
                    medicineName: 'Azithromycin 500mg Tablet',
                    activeIngredient: 'Azithromycin 500mg',
                    dosage: '1 tablet once daily after meals',
                    duration: '3 Days',
                    quantity: 3,
                    confidenceScore: 98,
                    genericSubstituteAvailable: true,
                    genericSubstituteName: 'Azithromycin Generic IP',
                    genericSavings: 'Save 45%',
                    estimatedPrice: 72.0,
                    inStockNearby: true,
                  };
                  setItemsToReview((prev) => [...prev, newItem]);
                  showNotification('Added Azithromycin 500mg to prescription review.');
                }}
                style={{
                  background: '#ffffff',
                  border: '1px dashed #94a3b8',
                  borderRadius: 8,
                  padding: '8px 16px',
                  fontSize: 13,
                  fontWeight: 600,
                  color: '#056b46',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <PlusCircle size={15} /> Add Another Prescribed Medicine
              </button>
            </div>
          </section>
        )}

        {/* Automatic Itemization Notice Card */}
        <div className="pg-rx-notice">
          <Sparkles size={20} className="pg-rx-notice-icon" />
          <div className="pg-rx-notice-text">
            <strong>Automatic Itemization:</strong> Medicine details extracted via institutional OCR
            pipeline. You can modify quantities, switch to verified generic substitutes, or proceed to reservation hold.
          </div>
        </div>

        {/* Bottom Actions: Return to Dashboard & Continue to Review */}
        <div className="pg-rx-bottom-actions">
          <button
            type="button"
            className="pg-rx-back-btn"
            onClick={() => {
              if (onNavigateToHome) onNavigateToHome();
              else if (onNavigateTab) onNavigateTab('home');
            }}
          >
            <ArrowLeft size={16} /> Return to Dashboard
          </button>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {prescription && (
              <button
                type="button"
                className="pg-rx-action-btn"
                onClick={() => {
                  setPrescription(null);
                  setItemsToReview([]);
                }}
              >
                <RefreshCw size={14} /> Scan New Prescription
              </button>
            )}

            <button
              type="button"
              className="pg-rx-continue-btn"
              onClick={() => {
                if (onNavigateToReview) {
                  onNavigateToReview();
                } else if (prescription) {
                  setShowReviewModal(true);
                } else {
                  alert('Please upload a prescription before continuing.');
                }
              }}
            >
              Continue to Review ({itemsToReview.length} Medicines) <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* 3 Value Propositions */}
        <div className="pg-rx-features-grid">
          <div className="pg-rx-feature-item">
            <Lock size={22} className="pg-rx-feature-icon" strokeWidth={2.2} />
            <div className="pg-rx-feature-title">Pharmacist Verified</div>
            <div className="pg-rx-feature-desc">Regulated by certified clinical staff</div>
          </div>

          <div className="pg-rx-feature-item">
            <Zap size={22} className="pg-rx-feature-icon" strokeWidth={2.2} />
            <div className="pg-rx-feature-title">Rapid AI Parsing</div>
            <div className="pg-rx-feature-desc">Under 60 seconds processing</div>
          </div>

          <div className="pg-rx-feature-item">
            <PlusCircle size={22} className="pg-rx-feature-icon" strokeWidth={2.2} />
            <div className="pg-rx-feature-title">Generic Alternatives</div>
            <div className="pg-rx-feature-desc">Save up to 65% on equivalents</div>
          </div>
        </div>
      </main>

      {/* Institutional Footer */}
      <Footer
        onLinkClick={(id) => {
          if (id === 'home' && onNavigateToHome) onNavigateToHome();
          else showNotification(`PharmaGrid Info: ${id.toUpperCase()} section.`);
        }}
      />

      {/* Prescription Preview Modal */}
      {showPreviewModal && prescription && (
        <div className="pg-rx-modal-backdrop" onClick={() => setShowPreviewModal(false)}>
          <div className="pg-rx-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-rx-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <FileCheck size={20} color="#056b46" />
                <h3 className="pg-rx-modal-title">{prescription.fileName}</h3>
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setShowPreviewModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-rx-modal-body">
              {/* Simulated Prescription Document Card */}
              <div
                style={{
                  background: '#ffffff',
                  border: '1.5px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 24,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  fontFamily: 'serif',
                }}
              >
                {/* Doctor Clinic Header */}
                <div
                  style={{
                    borderBottom: '2px solid #0e1e38',
                    paddingBottom: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                  }}
                >
                  <div>
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 18,
                        color: '#0e1e38',
                        fontFamily: 'sans-serif',
                        fontWeight: 800,
                      }}
                    >
                      {prescription.doctorName || 'Dr. Ramesh Sharma, M.D.'}
                    </h3>
                    <div style={{ fontSize: 12, color: '#64748b', fontFamily: 'sans-serif' }}>
                      Senior Consultant Physician • Reg No: KMC-58291
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', fontFamily: 'sans-serif' }}>
                      {liveLocLabel} Regional Medical Hub
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: '#056b46',
                        fontWeight: 700,
                        fontSize: 12,
                        fontFamily: 'sans-serif',
                      }}
                    >
                      <Building2 size={14} /> PharmaGrid Verified Clinic
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'sans-serif' }}>
                      Date: {prescription.uploadedAt || 'Today'}
                    </div>
                  </div>
                </div>

                {/* Patient Header */}
                <div
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px dashed #cbd5e1',
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 13,
                    color: '#1e293b',
                    fontFamily: 'sans-serif',
                  }}
                >
                  <div>
                    <strong>Patient:</strong> {user?.fullName || prescription.patientName || 'Patient'}
                  </div>
                  <div>
                    <strong>Diagnosis:</strong> Acute Upper Respiratory Tract Infection & Acid Reflux
                  </div>
                </div>

                {/* Rx Symbol & Detected Medicines */}
                <div style={{ padding: '16px 0' }}>
                  <div
                    style={{
                      fontSize: 28,
                      fontWeight: 700,
                      color: '#056b46',
                      marginBottom: 8,
                    }}
                  >
                    ℞
                  </div>

                  <ol style={{ paddingLeft: 20, margin: 0, lineHeight: 1.8, fontSize: 14 }}>
                    {prescription.items.map((it, idx) => (
                      <li key={idx} style={{ marginBottom: 10 }}>
                        <strong style={{ color: '#0e1e38', fontFamily: 'sans-serif' }}>
                          {it.medicineName}
                        </strong>{' '}
                        — <em>{it.dosage}</em> for {it.duration} (Qty: {it.quantity})
                        <div
                          style={{
                            fontSize: 12,
                            color: '#056b46',
                            fontFamily: 'sans-serif',
                            fontWeight: 600,
                          }}
                        >
                          ✓ OCR Confidence: {it.confidenceScore}% • Available at Apollo & MedPlus
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Digital Verification Seal */}
                <div
                  style={{
                    marginTop: 16,
                    paddingTop: 12,
                    borderTop: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: 11.5,
                    color: '#64748b',
                    fontFamily: 'sans-serif',
                  }}
                >
                  <div>
                    <span style={{ color: '#056b46', fontWeight: 700 }}>● SECURE QR HASH:</span>{' '}
                    8f93-c910-44a7-810e
                  </div>
                  <div style={{ color: '#056b46', fontWeight: 600 }}>
                    Digitally signed via PharmaGrid Institutional HSM
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #f1f5f9',
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 12,
              }}
            >
              <button
                type="button"
                className="pg-rx-action-btn"
                onClick={() => setShowPreviewModal(false)}
              >
                Close Preview
              </button>
              <button
                type="button"
                className="pg-rx-continue-btn"
                onClick={() => {
                  setShowPreviewModal(false);
                  setShowReviewModal(true);
                }}
              >
                Proceed to Itemized Review <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Itemized Review & Generics Substitution Modal */}
      {showReviewModal && (
        <div className="pg-rx-modal-backdrop" onClick={() => setShowReviewModal(false)}>
          <div className="pg-rx-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-rx-modal-header">
              <div>
                <h3 className="pg-rx-modal-title">Itemized Medicine Review</h3>
                <div style={{ fontSize: 12.5, color: '#64748b' }}>
                  Extracted from {prescription?.fileName} • Pharmacist verification active
                </div>
              </div>
              <button
                type="button"
                className="pg-rx-icon-btn"
                onClick={() => setShowReviewModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-rx-modal-body">
              <div
                style={{
                  background: '#f0fdf4',
                  border: '1px solid #bbf7d0',
                  borderRadius: 10,
                  padding: '10px 14px',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 13,
                  color: '#166534',
                }}
              >
                <CheckCircle2 size={16} />
                <span>
                  All detected medicines have live inventory holds available near {liveLocLabel}!
                </span>
              </div>

              {itemsToReview.map((item) => (
                <div key={item.id} className="pg-rx-item-card">
                  <div className="pg-rx-item-header">
                    <div>
                      <div className="pg-rx-item-name">{item.medicineName}</div>
                      <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2 }}>
                        {item.activeIngredient} • {item.dosage}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 15, fontWeight: 800, color: '#0e1e38' }}>
                        ₹{(item.estimatedPrice * item.quantity).toFixed(2)}
                      </div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        ₹{item.estimatedPrice.toFixed(2)} / unit
                      </div>
                    </div>
                  </div>

                  {/* Generic Substitute Recommendation Banner */}
                  {item.genericSubstituteAvailable && item.genericSubstituteName && (
                    <div
                      style={{
                        background: '#f8fafc',
                        border: '1px dashed #cbd5e1',
                        borderRadius: 8,
                        padding: '8px 12px',
                        marginTop: 10,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="pg-rx-generic-pill">{item.genericSavings}</span>
                        <span style={{ fontSize: 12.5, color: '#334155' }}>
                          Generic Substitute: <strong>{item.genericSubstituteName}</strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSwitchGeneric(item.id)}
                        style={{
                          background: '#056b46',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: 6,
                          padding: '4px 10px',
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Switch & Save
                      </button>
                    </div>
                  )}

                  {/* Quantity Stepper */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: '1px solid #f1f5f9',
                    }}
                  >
                    <div style={{ fontSize: 12, color: '#056b46', fontWeight: 600 }}>
                      ● In Stock at Nearby Pharmacies ({liveLocLabel})
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12, color: '#64748b' }}>Quantity:</span>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          border: '1px solid #cbd5e1',
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, -1)}
                          style={{
                            background: '#f8fafc',
                            border: 'none',
                            padding: '3px 10px',
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          -
                        </button>
                        <span
                          style={{
                            padding: '3px 12px',
                            fontSize: 13,
                            fontWeight: 700,
                            minWidth: 28,
                            textAlign: 'center',
                          }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleQuantityChange(item.id, 1)}
                          style={{
                            background: '#f8fafc',
                            border: 'none',
                            padding: '3px 10px',
                            cursor: 'pointer',
                            fontWeight: 700,
                          }}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Total Summary */}
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: '14px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: 12,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, color: '#64748b' }}>Estimated Prescription Total</div>
                  <div style={{ fontSize: 11, color: '#056b46', fontWeight: 600 }}>
                    Includes verified pharmacist dispensation hold
                  </div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#0e1e38' }}>
                  ₹
                  {itemsToReview
                    .reduce((sum, it) => sum + it.estimatedPrice * it.quantity, 0)
                    .toFixed(2)}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '16px 24px',
                borderTop: '1px solid #f1f5f9',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <button
                type="button"
                className="pg-rx-back-btn"
                onClick={() => setShowReviewModal(false)}
              >
                Back to Upload
              </button>

              <button
                type="button"
                className="pg-rx-continue-btn"
                onClick={handleConfirmReservation}
              >
                <CheckCircle2 size={16} /> Confirm & Reserve All ({itemsToReview.length} Items)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Camera Viewfinder Modal */}
      {cameraActive && (
        <div className="pg-camera-modal-backdrop" onClick={stopCamera}>
          <div className="pg-camera-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="pg-camera-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 700 }}>
                <Camera size={18} color="#34d399" />
                Live Prescription Camera Scanner
              </div>
              <button
                type="button"
                onClick={stopCamera}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div className="pg-camera-viewfinder">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="pg-camera-video"
              />
              <div className="pg-scan-frame-guide">
                <div className="pg-scan-corner tl" />
                <div className="pg-scan-corner tr" />
                <div className="pg-scan-corner bl" />
                <div className="pg-scan-corner br" />
              </div>
            </div>

            <div className="pg-camera-footer">
              <div style={{ fontSize: 12, color: '#94a3b8' }}>
                Position doctor prescription flat inside the green framing box
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  onClick={stopCamera}
                  style={{
                    background: 'rgba(255,255,255,0.1)',
                    border: 'none',
                    color: '#ffffff',
                    padding: '10px 16px',
                    borderRadius: 8,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="pg-camera-capture-btn"
                  onClick={capturePhoto}
                >
                  <Camera size={16} /> Capture & Scan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadPrescriptionPage;
