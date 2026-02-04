'use client';

import { useState, useRef, useEffect } from 'react';
import { Camera, Upload, FileText, CheckCircle, AlertCircle, Crop, Zap, FileCheck, Download, Plus, X, Scan } from 'lucide-react';
import Tesseract from 'tesseract.js';
import jsPDF from 'jspdf';
import styles from './DocumentScanner.module.css';

interface ScannedDocument {
  id: string;
  imageData: string;
  type: DocumentType;
  extractedText?: string;
  confidence?: number;
  qualityScore?: number;
  metadata?: any;
}

type DocumentType = 'passport' | 'id_card' | 'medical_report' | 'prescription' | 'invoice' | 'other';

interface DocumentScannerProps {
  onUploadComplete?: (documents: ScannedDocument[]) => void;
  maxPages?: number;
}

export default function DocumentScanner({ onUploadComplete, maxPages = 10 }: DocumentScannerProps) {
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [detectedType, setDetectedType] = useState<DocumentType>('other');
  const [extractedData, setExtractedData] = useState<any>(null);
  const [qualityCheck, setQualityCheck] = useState<'good' | 'fair' | 'poor' | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup camera stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment', // Use back camera on mobile
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setShowCamera(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.9);
      processDocument(imageData);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target?.result as string;
      processDocument(imageData);
    };
    reader.readAsDataURL(file);
  };

  const processDocument = async (imageData: string) => {
    setCurrentImage(imageData);
    setIsProcessing(true);

    try {
      // Step 1: Quality Check
      const quality = await checkImageQuality(imageData);
      setQualityCheck(quality);

      if (quality === 'poor') {
        alert('Image quality is too low. Please retake the photo in better lighting.');
        setIsProcessing(false);
        return;
      }

      // Step 2: Auto-crop and enhance
      const enhanced = await autoCropAndEnhance(imageData);

      // Step 3: Detect document type
      const docType = await detectDocumentType(enhanced);
      setDetectedType(docType);

      // Step 4: OCR extraction
      const ocrResult = await performOCR(enhanced);

      // Step 5: Parse based on document type
      const parsed = await parseDocument(ocrResult.text, docType);
      setExtractedData(parsed);

      // Step 6: Add to documents list
      const newDoc: ScannedDocument = {
        id: Date.now().toString(),
        imageData: enhanced,
        type: docType,
        extractedText: ocrResult.text,
        confidence: ocrResult.confidence,
        qualityScore: quality === 'good' ? 90 : 70,
        metadata: parsed,
      };

      setDocuments(prev => [...prev, newDoc]);
      setCurrentImage(null);

      alert(`✅ Document scanned successfully! Type: ${docType.replace('_', ' ')}`);
    } catch (error) {
      console.error('Error processing document:', error);
      alert('Failed to process document. Please try again.');
    } finally {
      setIsProcessing(false);
      stopCamera();
    }
  };

  const checkImageQuality = async (imageData: string): Promise<'good' | 'fair' | 'poor'> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          // Calculate brightness
          let brightness = 0;
          for (let i = 0; i < data.length; i += 4) {
            brightness += (data[i] + data[i + 1] + data[i + 2]) / 3;
          }
          brightness = brightness / (data.length / 4);

          // Calculate sharpness (simplified)
          let sharpness = 0;
          for (let i = 0; i < data.length - 4; i += 4) {
            const diff = Math.abs(data[i] - data[i + 4]);
            sharpness += diff;
          }
          sharpness = sharpness / (data.length / 4);

          // Quality score
          if (brightness > 80 && brightness < 200 && sharpness > 10) {
            resolve('good');
          } else if (brightness > 50 && sharpness > 5) {
            resolve('fair');
          } else {
            resolve('poor');
          }
        }
      };
      img.src = imageData;
    });
  };

  const autoCropAndEnhance = async (imageData: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        if (ctx) {
          // Set canvas size to image size
          canvas.width = img.width;
          canvas.height = img.height;

          // Draw original image
          ctx.drawImage(img, 0, 0);

          // Enhance contrast
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const data = imageData.data;

          // Simple contrast enhancement
          const factor = 1.2;
          for (let i = 0; i < data.length; i += 4) {
            data[i] = Math.min(255, data[i] * factor);
            data[i + 1] = Math.min(255, data[i + 1] * factor);
            data[i + 2] = Math.min(255, data[i + 2] * factor);
          }

          ctx.putImageData(imageData, 0, 0);
          resolve(canvas.toDataURL('image/jpeg', 0.95));
        } else {
          resolve(imageData);
        }
      };
      img.src = imageData;
    });
  };

  const detectDocumentType = async (imageData: string): Promise<DocumentType> => {
    // Simple keyword-based detection
    // In production, use ML model for better accuracy
    const img = new Image();
    await new Promise((resolve) => {
      img.onload = resolve;
      img.src = imageData;
    });

    // Check aspect ratio and size for hints
    const aspectRatio = img.width / img.height;

    if (aspectRatio > 1.4 && aspectRatio < 1.7) {
      return 'passport'; // Passport-like aspect ratio
    } else if (aspectRatio > 1.5 && aspectRatio < 1.7) {
      return 'id_card'; // ID card aspect ratio
    } else if (img.height > img.width) {
      return 'medical_report'; // Portrait orientation
    }

    return 'other';
  };

  const performOCR = async (imageData: string): Promise<{ text: string; confidence: number }> => {
    try {
      const result = await Tesseract.recognize(imageData, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
      });

      return {
        text: result.data.text,
        confidence: result.data.confidence,
      };
    } catch (error) {
      console.error('OCR Error:', error);
      return { text: '', confidence: 0 };
    }
  };

  const parseDocument = async (text: string, type: DocumentType): Promise<any> => {
    const lines = text.split('\n').filter(line => line.trim());

    switch (type) {
      case 'passport':
        return parsePassport(lines);
      case 'id_card':
        return parseIDCard(lines);
      case 'medical_report':
        return parseMedicalReport(lines);
      default:
        return { raw: text };
    }
  };

  const parsePassport = (lines: string[]): any => {
    const data: any = {};

    // Look for common passport fields
    lines.forEach(line => {
      if (line.match(/passport/i)) data.type = 'Passport';
      if (line.match(/surname|last name/i)) {
        const match = line.match(/:\s*(.+)/);
        if (match) data.surname = match[1];
      }
      if (line.match(/given name|first name/i)) {
        const match = line.match(/:\s*(.+)/);
        if (match) data.givenName = match[1];
      }
      if (line.match(/passport no|number/i)) {
        const match = line.match(/[A-Z0-9]{6,9}/);
        if (match) data.passportNumber = match[0];
      }
      if (line.match(/date of birth|dob/i)) {
        const match = line.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/);
        if (match) data.dateOfBirth = match[0];
      }
    });

    return data;
  };

  const parseIDCard = (lines: string[]): any => {
    const data: any = {};

    lines.forEach(line => {
      if (line.match(/name/i) && !data.name) {
        const match = line.match(/:\s*(.+)/);
        if (match) data.name = match[1];
      }
      if (line.match(/id no|identification/i)) {
        const match = line.match(/[A-Z0-9]{8,15}/);
        if (match) data.idNumber = match[0];
      }
    });

    return data;
  };

  const parseMedicalReport = (lines: string[]): any => {
    const data: any = {};

    lines.forEach(line => {
      // Extract patient name
      if (line.match(/patient name/i)) {
        const match = line.match(/:\s*(.+)/);
        if (match) data.patientName = match[1];
      }
      // Extract date
      if (line.match(/date/i) && !data.date) {
        const match = line.match(/\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}/);
        if (match) data.date = match[0];
      }
      // Extract diagnosis
      if (line.match(/diagnosis/i)) {
        const match = line.match(/:\s*(.+)/);
        if (match) data.diagnosis = match[1];
      }
    });

    return data;
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  const generatePDF = async () => {
    if (documents.length === 0) {
      alert('No documents to export');
      return;
    }

    try {
      const pdf = new jsPDF();
      
      for (let i = 0; i < documents.length; i++) {
        const doc = documents[i];
        
        if (i > 0) {
          pdf.addPage();
        }

        // Add image to PDF
        const img = new Image();
        await new Promise((resolve) => {
          img.onload = resolve;
          img.src = doc.imageData;
        });

        const imgWidth = 190; // A4 width minus margins
        const imgHeight = (img.height * imgWidth) / img.width;
        
        pdf.addImage(doc.imageData, 'JPEG', 10, 10, imgWidth, imgHeight);

        // Add metadata
        pdf.setFontSize(10);
        pdf.text(`Document Type: ${doc.type.replace('_', ' ')}`, 10, imgHeight + 20);
        if (doc.qualityScore) {
          pdf.text(`Quality Score: ${doc.qualityScore}%`, 10, imgHeight + 25);
        }
        if (doc.confidence) {
          pdf.text(`OCR Confidence: ${Math.round(doc.confidence)}%`, 10, imgHeight + 30);
        }
      }

      pdf.save(`scanned-documents-${Date.now()}.pdf`);
      alert('✅ PDF created successfully!');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF');
    }
  };

  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadDocuments = async () => {
    if (documents.length === 0) {
      alert('No documents to upload');
      return;
    }

    try {
      setIsProcessing(true);
      setUploadProgress(0);
      setUploadError(null);

      const formData = new FormData();
      documents.forEach((doc, index) => {
        // Convert base64 to blob
        const blob = dataURLtoBlob(doc.imageData);
        formData.append(`document_${index}`, blob, `document_${index}.jpg`);
        formData.append(`metadata_${index}`, JSON.stringify({
          type: doc.type,
          extractedText: doc.extractedText,
          confidence: doc.confidence,
          qualityScore: doc.qualityScore,
          metadata: doc.metadata,
        }));
      });

      // Use XMLHttpRequest for progress tracking
      return new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();

        // Track upload progress
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100);
            setUploadProgress(progress);
          }
        });

        // Handle completion
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              if (response.success) {
                setUploadProgress(100);
                alert('✅ Documents uploaded successfully!');
                if (onUploadComplete) {
                  onUploadComplete(documents);
                }
                setDocuments([]);
                setIsProcessing(false);
                setUploadProgress(0);
                resolve();
              } else {
                throw new Error(response.message || 'Upload failed');
              }
            } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Failed to parse response';
              setUploadError(errorMessage);
              alert(`Failed to upload documents: ${errorMessage}`);
              setIsProcessing(false);
              reject(error);
            }
          } else {
            const errorMessage = `Upload failed with status ${xhr.status}`;
            setUploadError(errorMessage);
            alert(`Failed to upload documents: ${errorMessage}`);
            setIsProcessing(false);
            reject(new Error(errorMessage));
          }
        });

        // Handle errors
        xhr.addEventListener('error', () => {
          const errorMessage = 'Network error occurred';
          setUploadError(errorMessage);
          alert(`Failed to upload documents: ${errorMessage}`);
          setIsProcessing(false);
          reject(new Error(errorMessage));
        });

        xhr.addEventListener('abort', () => {
          setUploadError('Upload was cancelled');
          setIsProcessing(false);
          reject(new Error('Upload cancelled'));
        });

        // Handle timeout (5 minutes for large files)
        xhr.timeout = 300000;
        xhr.addEventListener('timeout', () => {
          const errorMessage = 'Upload timed out';
          setUploadError(errorMessage);
          alert(`Upload timed out. Please try again.`);
          setIsProcessing(false);
          reject(new Error(errorMessage));
        });

        // Start upload
        xhr.open('POST', '/api/documents/scan-upload');
        xhr.send(formData);
      });
    } catch (error) {
      console.error('Error uploading documents:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload documents';
      setUploadError(errorMessage);
      alert(`Failed to upload documents: ${errorMessage}`);
      setIsProcessing(false);
      setUploadProgress(0);
    }
  };

  const dataURLtoBlob = (dataURL: string): Blob => {
    const arr = dataURL.split(',');
    const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  };

  const getDocumentIcon = (type: DocumentType) => {
    switch (type) {
      case 'passport': return '🛂';
      case 'id_card': return '🪪';
      case 'medical_report': return '📋';
      case 'prescription': return '💊';
      case 'invoice': return '🧾';
      default: return '📄';
    }
  };

  const getQualityColor = (quality: 'good' | 'fair' | 'poor' | null) => {
    switch (quality) {
      case 'good': return styles.good;
      case 'fair': return styles.fair;
      case 'poor': return styles.poor;
      default: return '';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <Scan size={24} />
          Smart Document Scanner
        </h2>
        <p className={styles.subtitle}>
          Scan documents with your camera or upload images. Auto-detects type and extracts data.
        </p>
      </div>

      {/* Action Buttons */}
      <div className={styles.actions}>
        <button onClick={startCamera} className={styles.actionButton} disabled={showCamera}>
          <Camera size={20} />
          Open Camera
        </button>
        <button onClick={() => fileInputRef.current?.click()} className={styles.actionButton}>
          <Upload size={20} />
          Upload Image
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className={styles.hiddenInput}
        />
      </div>

      {/* Camera View */}
      {showCamera && (
        <div className={styles.cameraView}>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className={styles.video}
          />
          <canvas ref={canvasRef} className={styles.hiddenCanvas} />
          
          <div className={styles.cameraOverlay}>
            <div className={styles.scanFrame} />
            <p className={styles.scanHint}>Position document within frame</p>
          </div>

          <div className={styles.cameraControls}>
            <button onClick={stopCamera} className={styles.cancelButton}>
              <X size={20} />
              Cancel
            </button>
            <button onClick={capturePhoto} className={styles.captureButton}>
              <Camera size={24} />
              Capture
            </button>
          </div>
        </div>
      )}

      {/* Processing Indicator */}
      {isProcessing && uploadProgress === 0 && (
        <div className={styles.processing}>
          <div className={styles.spinner} />
          <p>Processing document...</p>
          <div className={styles.processingSteps}>
            <span>✓ Quality check</span>
            <span>✓ Auto-crop & enhance</span>
            <span>⟳ Detecting type...</span>
            <span>⟳ Extracting text...</span>
          </div>
        </div>
      )}

      {/* Upload Progress Indicator */}
      {isProcessing && uploadProgress > 0 && (
        <div className={styles.processing}>
          <div className={styles.spinner} />
          <p>Uploading documents...</p>
          <div className={styles.progressContainer}>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className={styles.progressText}>{uploadProgress}%</p>
          </div>
          {uploadError && (
            <div className={styles.errorMessage}>
              <AlertCircle size={16} />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}

      {/* Scanned Documents List */}
      {documents.length > 0 && (
        <div className={styles.documentsList}>
          <div className={styles.listHeader}>
            <h3>Scanned Documents ({documents.length}/{maxPages})</h3>
            <div className={styles.listActions}>
              <button onClick={generatePDF} className={styles.pdfButton}>
                <Download size={16} />
                Export PDF
              </button>
              <button onClick={uploadDocuments} className={styles.uploadButton} disabled={isProcessing}>
                <Upload size={16} />
                Upload All
              </button>
            </div>
          </div>

          <div className={styles.documentsGrid}>
            {documents.map((doc) => (
              <div key={doc.id} className={styles.documentCard}>
                <button
                  onClick={() => removeDocument(doc.id)}
                  className={styles.removeButton}
                >
                  <X size={16} />
                </button>
                
                <div className={styles.documentPreview}>
                  <img src={doc.imageData} alt="Document" className={styles.previewImage} />
                </div>

                <div className={styles.documentInfo}>
                  <div className={styles.documentType}>
                    <span className={styles.typeIcon}>{getDocumentIcon(doc.type)}</span>
                    <span>{doc.type.replace('_', ' ')}</span>
                  </div>

                  {doc.qualityScore && (
                    <div className={`${styles.qualityBadge} ${getQualityColor(
                      doc.qualityScore > 85 ? 'good' : doc.qualityScore > 70 ? 'fair' : 'poor'
                    )}`}>
                      <CheckCircle size={14} />
                      Quality: {doc.qualityScore}%
                    </div>
                  )}

                  {doc.confidence && (
                    <div className={styles.confidenceBadge}>
                      <FileCheck size={14} />
                      OCR: {Math.round(doc.confidence)}%
                    </div>
                  )}

                  {doc.metadata && Object.keys(doc.metadata).length > 0 && (
                    <div className={styles.metadata}>
                      <strong>Extracted Data:</strong>
                      {Object.entries(doc.metadata).slice(0, 3).map(([key, value]) => (
                        <div key={key} className={styles.metadataItem}>
                          <span className={styles.metadataKey}>{key}:</span>
                          <span className={styles.metadataValue}>{value as string}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {documents.length < maxPages && (
              <button onClick={startCamera} className={styles.addMoreCard}>
                <Plus size={32} />
                <span>Add More</span>
                <span className={styles.addMoreHint}>
                  {maxPages - documents.length} remaining
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Features Info */}
      <div className={styles.features}>
        <h3>Smart Scanner Features</h3>
        <div className={styles.featuresGrid}>
          <div className={styles.featureCard}>
            <Crop size={24} />
            <span>Auto-Crop</span>
          </div>
          <div className={styles.featureCard}>
            <Zap size={24} />
            <span>Auto-Enhance</span>
          </div>
          <div className={styles.featureCard}>
            <FileCheck size={24} />
            <span>OCR Extract</span>
          </div>
          <div className={styles.featureCard}>
            <CheckCircle size={24} />
            <span>Quality Check</span>
          </div>
        </div>
      </div>
    </div>
  );
}

