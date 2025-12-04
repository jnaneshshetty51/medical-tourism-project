'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Video, Image as ImageIcon, Star, Upload, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import styles from './submit.module.css';

export default function SubmitStoryPage() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    patientName: session?.user?.name || '',
    patientCountry: '',
    patientCity: '',
    videoTitle: '',
    videoDescription: '',
    treatmentType: '',
    hospitalName: '',
    hospitalCity: '',
    doctorName: '',
    treatmentDate: '',
    recoveryDuration: '',
    overallRating: 5,
    treatmentRating: 5,
    hospitalRating: 5,
    supportRating: 5,
    reviewText: '',
  });

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [beforePhotos, setBeforePhotos] = useState<File[]>([]);
  const [afterPhotos, setAfterPhotos] = useState<File[]>([]);
  const [consents, setConsents] = useState({
    photosConsent: false,
    consentGiven: false,
    allowContact: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRatingChange = (field: string, rating: number) => {
    setFormData({
      ...formData,
      [field]: rating,
    });
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check size (max 100MB)
      if (file.size > 100 * 1024 * 1024) {
        alert('Video file must be less than 100MB');
        return;
      }
      setVideoFile(file);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const files = Array.from(e.target.files || []);
    if (type === 'before') {
      setBeforePhotos(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
    } else {
      setAfterPhotos(prev => [...prev, ...files].slice(0, 5));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!videoFile) {
      alert('Please upload a video');
      return;
    }

    if (!consents.consentGiven) {
      alert('Please confirm your consent to share your story');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = new FormData();
      
      // Add form data
      Object.entries(formData).forEach(([key, value]) => {
        submitData.append(key, value.toString());
      });

      // Add files
      submitData.append('video', videoFile);
      beforePhotos.forEach((photo, idx) => {
        submitData.append(`beforePhoto${idx}`, photo);
      });
      afterPhotos.forEach((photo, idx) => {
        submitData.append(`afterPhoto${idx}`, photo);
      });

      // Add consents
      Object.entries(consents).forEach(([key, value]) => {
        submitData.append(key, value.toString());
      });

      const response = await fetch('/api/testimonials/videos/submit', {
        method: 'POST',
        body: submitData,
      });

      if (response.ok) {
        setSubmitted(true);
        setTimeout(() => {
          router.push('/success-stories');
        }, 3000);
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to submit story');
      }
    } catch (error) {
      console.error('Error submitting story:', error);
      alert('Failed to submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={styles.container}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            <CheckCircle size={64} />
          </div>
          <h2>Thank You for Sharing Your Story!</h2>
          <p>Your testimonial has been submitted and will be reviewed by our team. We'll notify you once it's published.</p>
          <Link href="/success-stories" className={styles.backButton}>
            View Success Stories
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link href="/success-stories" className={styles.backLink}>
          <ArrowLeft size={20} />
          Back to Stories
        </Link>
        <h1 className={styles.title}>Share Your Success Story</h1>
        <p className={styles.subtitle}>
          Inspire others on their medical journey. Your story can help patients make informed decisions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Personal Information */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Your Information</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Your Name *</label>
              <input
                type="text"
                name="patientName"
                value={formData.patientName}
                onChange={handleInputChange}
                required
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Country *</label>
              <input
                type="text"
                name="patientCountry"
                value={formData.patientCountry}
                onChange={handleInputChange}
                required
                className={styles.input}
                placeholder="e.g., United States"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>City</label>
              <input
                type="text"
                name="patientCity"
                value={formData.patientCity}
                onChange={handleInputChange}
                className={styles.input}
              />
            </div>
          </div>
        </div>

        {/* Video Upload */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Video size={20} />
            Your Video Testimonial *
          </h3>
          <p className={styles.sectionSubtitle}>
            Upload a 30-90 second video sharing your experience (Max 100MB)
          </p>
          <div className={styles.uploadBox}>
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className={styles.fileInput}
              id="videoUpload"
            />
            <label htmlFor="videoUpload" className={styles.uploadLabel}>
              <Upload size={32} />
              <span>{videoFile ? videoFile.name : 'Click to upload video'}</span>
              {videoFile && <span className={styles.fileSize}>({(videoFile.size / (1024 * 1024)).toFixed(2)} MB)</span>}
            </label>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Video Title *</label>
            <input
              type="text"
              name="videoTitle"
              value={formData.videoTitle}
              onChange={handleInputChange}
              required
              className={styles.input}
              placeholder="e.g., My Successful Heart Surgery Journey in India"
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Video Description *</label>
            <textarea
              name="videoDescription"
              value={formData.videoDescription}
              onChange={handleInputChange}
              required
              rows={4}
              className={styles.textarea}
              placeholder="Brief description of your video..."
            />
          </div>
        </div>

        {/* Treatment Details */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Treatment Details</h3>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Treatment Type *</label>
              <input
                type="text"
                name="treatmentType"
                value={formData.treatmentType}
                onChange={handleInputChange}
                required
                className={styles.input}
                placeholder="e.g., Cardiac Bypass Surgery"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Hospital Name *</label>
              <input
                type="text"
                name="hospitalName"
                value={formData.hospitalName}
                onChange={handleInputChange}
                required
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Hospital City *</label>
              <input
                type="text"
                name="hospitalCity"
                value={formData.hospitalCity}
                onChange={handleInputChange}
                required
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Doctor Name</label>
              <input
                type="text"
                name="doctorName"
                value={formData.doctorName}
                onChange={handleInputChange}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Treatment Date *</label>
              <input
                type="date"
                name="treatmentDate"
                value={formData.treatmentDate}
                onChange={handleInputChange}
                required
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Recovery Duration</label>
              <input
                type="text"
                name="recoveryDuration"
                value={formData.recoveryDuration}
                onChange={handleInputChange}
                className={styles.input}
                placeholder="e.g., 2 weeks"
              />
            </div>
          </div>
        </div>

        {/* Before/After Photos */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <ImageIcon size={20} />
            Before & After Photos (Optional)
          </h3>
          <p className={styles.sectionSubtitle}>
            Share your transformation (Max 5 photos each). Only share if you're comfortable.
          </p>
          <div className={styles.photosGrid}>
            <div className={styles.photoUpload}>
              <label className={styles.photoLabel}>Before Photos</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handlePhotoUpload(e, 'before')}
                className={styles.fileInput}
                id="beforePhotos"
              />
              <label htmlFor="beforePhotos" className={styles.photoUploadBox}>
                <ImageIcon size={24} />
                <span>Upload Before Photos</span>
                {beforePhotos.length > 0 && (
                  <span className={styles.photoCount}>{beforePhotos.length} photo(s)</span>
                )}
              </label>
            </div>

            <div className={styles.photoUpload}>
              <label className={styles.photoLabel}>After Photos</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => handlePhotoUpload(e, 'after')}
                className={styles.fileInput}
                id="afterPhotos"
              />
              <label htmlFor="afterPhotos" className={styles.photoUploadBox}>
                <ImageIcon size={24} />
                <span>Upload After Photos</span>
                {afterPhotos.length > 0 && (
                  <span className={styles.photoCount}>{afterPhotos.length} photo(s)</span>
                )}
              </label>
            </div>
          </div>
        </div>

        {/* Ratings */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Star size={20} />
            Your Experience Rating
          </h3>
          
          <div className={styles.ratingGroup}>
            <label className={styles.ratingLabel}>Overall Experience</label>
            <div className={styles.stars}>
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleRatingChange('overallRating', rating)}
                  className={styles.starButton}
                >
                  <Star
                    size={32}
                    fill={rating <= formData.overallRating ? '#fbbf24' : 'none'}
                    color={rating <= formData.overallRating ? '#fbbf24' : '#d1d5db'}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className={styles.ratingGrid}>
            <div className={styles.ratingGroup}>
              <label className={styles.ratingLabel}>Treatment Quality</label>
              <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => handleRatingChange('treatmentRating', rating)}
                    className={styles.starButton}
                  >
                    <Star
                      size={24}
                      fill={rating <= formData.treatmentRating ? '#fbbf24' : 'none'}
                      color={rating <= formData.treatmentRating ? '#fbbf24' : '#d1d5db'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.ratingGroup}>
              <label className={styles.ratingLabel}>Hospital Facilities</label>
              <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => handleRatingChange('hospitalRating', rating)}
                    className={styles.starButton}
                  >
                    <Star
                      size={24}
                      fill={rating <= formData.hospitalRating ? '#fbbf24' : 'none'}
                      color={rating <= formData.hospitalRating ? '#fbbf24' : '#d1d5db'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.ratingGroup}>
              <label className={styles.ratingLabel}>Support & Care</label>
              <div className={styles.stars}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => handleRatingChange('supportRating', rating)}
                    className={styles.starButton}
                  >
                    <Star
                      size={24}
                      fill={rating <= formData.supportRating ? '#fbbf24' : 'none'}
                      color={rating <= formData.supportRating ? '#fbbf24' : '#d1d5db'}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label}>Detailed Review (Optional)</label>
            <textarea
              name="reviewText"
              value={formData.reviewText}
              onChange={handleInputChange}
              rows={6}
              className={styles.textarea}
              placeholder="Share more details about your experience..."
            />
          </div>
        </div>

        {/* Consents */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Consent & Permissions</h3>
          
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={consents.photosConsent}
              onChange={(e) => setConsents({ ...consents, photosConsent: e.target.checked })}
              className={styles.checkbox}
            />
            <span>I consent to sharing before/after photos publicly</span>
          </label>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={consents.consentGiven}
              onChange={(e) => setConsents({ ...consents, consentGiven: e.target.checked })}
              className={styles.checkbox}
              required
            />
            <span>I consent to sharing my testimonial publicly on AstraVeda *</span>
          </label>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={consents.allowContact}
              onChange={(e) => setConsents({ ...consents, allowContact: e.target.checked })}
              className={styles.checkbox}
            />
            <span>I'm open to being contacted by potential patients</span>
          </label>
        </div>

        {/* Submit */}
        <div className={styles.submitSection}>
          <button
            type="submit"
            disabled={isSubmitting}
            className={styles.submitButton}
          >
            {isSubmitting ? 'Submitting...' : 'Submit My Story'}
          </button>
          <p className={styles.submitNote}>
            Your story will be reviewed by our team before being published. We'll notify you via email once it's live.
          </p>
        </div>
      </form>
    </div>
  );
}

