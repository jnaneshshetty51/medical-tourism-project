'use client';

import { useState, useEffect } from 'react';
import { Video, Eye, ThumbsUp, CheckCircle, XCircle, Award, Trash2 } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import styles from './testimonials.module.css';

interface VideoTestimonial {
  id: string;
  patientName: string;
  patientCountry: string;
  videoTitle: string;
  treatmentType: string;
  hospitalName: string;
  overallRating: number;
  status: string;
  featured: boolean;
  isVerified: boolean;
  views: number;
  likes: number;
  createdAt: string;
}

export default function AdminTestimonialsPage() {
  const [testimonials, setTestimonials] = useState<VideoTestimonial[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTestimonials();
  }, [filter]);

  const fetchTestimonials = async () => {
    try {
      const url = filter === 'ALL' 
        ? '/api/admin/testimonials/videos'
        : `/api/admin/testimonials/videos?status=${filter}`;
      
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setTestimonials(data.testimonials || []);
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await fetch(`/api/admin/testimonials/videos/${id}/approve`, {
        method: 'POST',
      });
      fetchTestimonials();
    } catch (error) {
      console.error('Error approving testimonial:', error);
    }
  };

  const handleReject = async (id: string) => {
    try {
      await fetch(`/api/admin/testimonials/videos/${id}/reject`, {
        method: 'POST',
      });
      fetchTestimonials();
    } catch (error) {
      console.error('Error rejecting testimonial:', error);
    }
  };

  const handleToggleFeatured = async (id: string, featured: boolean) => {
    try {
      await fetch(`/api/admin/testimonials/videos/${id}/feature`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: !featured }),
      });
      fetchTestimonials();
    } catch (error) {
      console.error('Error toggling featured:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this testimonial?')) return;
    
    try {
      await fetch(`/api/admin/testimonials/videos/${id}`, {
        method: 'DELETE',
      });
      fetchTestimonials();
    } catch (error) {
      console.error('Error deleting testimonial:', error);
    }
  };

  return (
    <AdminLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Video Testimonials Management</h1>
            <p className={styles.subtitle}>Review, approve, and manage patient success stories</p>
          </div>
        </div>

        {/* Filters */}
        <div className={styles.filters}>
          <button
            onClick={() => setFilter('ALL')}
            className={`${styles.filterButton} ${filter === 'ALL' ? styles.active : ''}`}
          >
            All ({testimonials.length})
          </button>
          <button
            onClick={() => setFilter('PENDING')}
            className={`${styles.filterButton} ${filter === 'PENDING' ? styles.active : ''}`}
          >
            Pending Review
          </button>
          <button
            onClick={() => setFilter('APPROVED')}
            className={`${styles.filterButton} ${filter === 'APPROVED' ? styles.active : ''}`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('REJECTED')}
            className={`${styles.filterButton} ${filter === 'REJECTED' ? styles.active : ''}`}
          >
            Rejected
          </button>
        </div>

        {/* Testimonials List */}
        <div className={styles.list}>
          {loading ? (
            <div className={styles.loading}>Loading...</div>
          ) : testimonials.length === 0 ? (
            <div className={styles.empty}>No testimonials found</div>
          ) : (
            testimonials.map((testimonial) => (
              <div key={testimonial.id} className={styles.testimonialCard}>
                <div className={styles.cardLeft}>
                  <h3 className={styles.cardTitle}>{testimonial.videoTitle}</h3>
                  <div className={styles.cardMeta}>
                    <span><strong>{testimonial.patientName}</strong></span>
                    <span>•</span>
                    <span>{testimonial.patientCountry}</span>
                    <span>•</span>
                    <span>{testimonial.treatmentType}</span>
                  </div>
                  <div className={styles.cardInfo}>
                    <span>{testimonial.hospitalName}</span>
                    <span>•</span>
                    <span>{testimonial.overallRating}⭐</span>
                  </div>
                  <div className={styles.cardStats}>
                    <span className={styles.stat}>
                      <Eye size={14} />
                      {testimonial.views} views
                    </span>
                    <span className={styles.stat}>
                      <ThumbsUp size={14} />
                      {testimonial.likes} likes
                    </span>
                  </div>
                </div>

                <div className={styles.cardRight}>
                  <div className={styles.badges}>
                    <span className={`${styles.statusBadge} ${styles[testimonial.status.toLowerCase()]}`}>
                      {testimonial.status}
                    </span>
                    {testimonial.featured && (
                      <span className={styles.featuredBadge}>
                        <Award size={12} />
                        Featured
                      </span>
                    )}
                    {testimonial.isVerified && (
                      <span className={styles.verifiedBadge}>
                        <CheckCircle size={12} />
                        Verified
                      </span>
                    )}
                  </div>

                  <div className={styles.actions}>
                    {testimonial.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleApprove(testimonial.id)}
                          className={`${styles.actionButton} ${styles.approve}`}
                        >
                          <CheckCircle size={16} />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(testimonial.id)}
                          className={`${styles.actionButton} ${styles.reject}`}
                        >
                          <XCircle size={16} />
                          Reject
                        </button>
                      </>
                    )}
                    {testimonial.status === 'APPROVED' && (
                      <button
                        onClick={() => handleToggleFeatured(testimonial.id, testimonial.featured)}
                        className={`${styles.actionButton} ${styles.feature}`}
                      >
                        <Award size={16} />
                        {testimonial.featured ? 'Unfeature' : 'Feature'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(testimonial.id)}
                      className={`${styles.actionButton} ${styles.delete}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

