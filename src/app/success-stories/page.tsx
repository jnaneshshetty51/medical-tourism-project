'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Play, Heart, Share2, MapPin, Calendar, Star, Filter, CheckCircle, Award } from 'lucide-react';
import styles from './stories.module.css';

interface VideoTestimonial {
  id: string;
  patientName: string;
  patientCountry: string;
  patientCity?: string;
  videoUrl: string;
  videoThumbnail?: string;
  videoDuration: number;
  videoTitle: string;
  videoDescription: string;
  treatmentType: string;
  treatmentCategory?: string;
  hospitalName: string;
  hospitalCity: string;
  treatmentDate: string;
  overallRating: number;
  isVerified: boolean;
  featured: boolean;
  views: number;
  likes: number;
  beforePhotos?: string[];
  afterPhotos?: string[];
  tags?: string[];
}

const TREATMENT_FILTERS = [
  'All Treatments',
  'Cardiac Care',
  'Orthopedic',
  'Cancer Treatment',
  'Cosmetic Surgery',
  'Dental Care',
  'IVF & Fertility',
  'Transplant',
  'Wellness',
];

const COUNTRY_FILTERS = [
  'All Countries',
  'United States',
  'United Kingdom',
  'Australia',
  'Canada',
  'UAE',
  'Saudi Arabia',
  'Nigeria',
  'Kenya',
];

export default function SuccessStoriesPage() {
  const [stories, setStories] = useState<VideoTestimonial[]>([]);
  const [filteredStories, setFilteredStories] = useState<VideoTestimonial[]>([]);
  const [selectedTreatment, setSelectedTreatment] = useState('All Treatments');
  const [selectedCountry, setSelectedCountry] = useState('All Countries');
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'rating' | 'featured'>('featured');
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchStories();
  }, []);

  useEffect(() => {
    filterAndSortStories();
  }, [stories, selectedTreatment, selectedCountry, sortBy]);

  const fetchStories = async () => {
    try {
      setLoading(true);
      setFailed(false);
      const response = await fetch('/api/testimonials/videos');
      if (!response.ok) throw new Error('Stories unavailable');
      if (response.ok) {
        const data = await response.json();
        setStories(data.testimonials || []);
      }
    } catch (error) {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortStories = () => {
    let filtered = [...stories];

    // Filter by treatment
    if (selectedTreatment !== 'All Treatments') {
      filtered = filtered.filter(s =>
        s.treatmentType.includes(selectedTreatment) ||
        s.treatmentCategory === selectedTreatment
      );
    }

    // Filter by country
    if (selectedCountry !== 'All Countries') {
      filtered = filtered.filter(s => s.patientCountry === selectedCountry);
    }

    // Sort
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.treatmentDate).getTime() - new Date(a.treatmentDate).getTime());
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => (b.views + b.likes) - (a.views + a.likes));
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.overallRating - a.overallRating);
    } else {
      // Featured first
      filtered.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return b.overallRating - a.overallRating;
      });
    }

    setFilteredStories(filtered);
  };

  const handleLike = async (storyId: string) => {
    try {
      await fetch(`/api/testimonials/videos/${storyId}/like`, {
        method: 'POST',
      });
      // Update local state
      setStories(stories.map(s =>
        s.id === storyId ? { ...s, likes: s.likes + 1 } : s
      ));
    } catch (error) {
      console.error('Error liking story:', error);
    }
  };

  const handleShare = async (story: VideoTestimonial) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.videoTitle,
          text: `${story.patientName}'s success story with ${story.treatmentType}`,
          url: `/success-stories/${story.id}`,
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy link
      navigator.clipboard.writeText(`${window.location.origin}/success-stories/${story.id}`);
      alert('Link copied to clipboard!');
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading success stories...</div>
      </div>
    );
  }

  if (failed) return <section className={styles.container}><h1>Patient stories</h1><p role="alert">Stories could not be loaded.</p><button onClick={fetchStories}>Try again</button></section>;

  const featuredStories = filteredStories.filter(s => s.featured).slice(0, 3);
  const regularStories = filteredStories.filter(s => !s.featured);

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroIcon}>
            <Award size={48} />
          </div>
          <h1 className={styles.heroTitle}>Patient Success Stories</h1>
          <p className={styles.heroSubtitle}>
            Read experiences patients have agreed to share.
          </p>
          <div className={styles.heroStats}>
            <div className={styles.statItem}>
              <strong>{stories.length}</strong>
              <span>Success Stories</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filtersSection}>
        <div className={styles.filtersContainer}>
          <button
            className={styles.filterToggle}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={18} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {showFilters && (
            <div className={styles.filtersGrid}>
              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Treatment Type</label>
                <select
                  value={selectedTreatment}
                  onChange={(e) => setSelectedTreatment(e.target.value)}
                  className={styles.filterSelect}
                >
                  {TREATMENT_FILTERS.map(filter => (
                    <option key={filter} value={filter}>{filter}</option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Country</label>
                <select
                  value={selectedCountry}
                  onChange={(e) => setSelectedCountry(e.target.value)}
                  className={styles.filterSelect}
                >
                  {COUNTRY_FILTERS.map(filter => (
                    <option key={filter} value={filter}>{filter}</option>
                  ))}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label className={styles.filterLabel}>Sort By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className={styles.filterSelect}
                >
                  <option value="featured">Featured First</option>
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>
            </div>
          )}

          <div className={styles.resultsCount}>
            Showing {filteredStories.length} {filteredStories.length === 1 ? 'story' : 'stories'}
          </div>
        </div>
      </div>

      {!filteredStories.length && <p role="status" className={styles.resultsCount}>{stories.length ? 'No stories match these filters.' : 'There are no published patient stories yet.'}</p>}
      {(selectedCountry !== 'All Countries' || selectedTreatment !== 'All Treatments') && <button onClick={() => { setSelectedCountry('All Countries'); setSelectedTreatment('All Treatments'); }}>Clear filters</button>}
      {/* Featured Stories */}
      {featuredStories.length > 0 && (
        <div className={styles.featuredSection}>
          <h2 className={styles.sectionTitle}>
            <Award size={24} />
            Featured Success Stories
          </h2>
          <div className={styles.featuredGrid}>
            {featuredStories.map((story) => (
              <div key={story.id} className={styles.featuredCard}>
                <div className={styles.videoWrapper}>
                  <Image
                    src={story.videoThumbnail || '/images/video-placeholder.jpg'}
                    alt={story.videoTitle}
                    className={styles.thumbnail}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    style={{ objectFit: 'cover' }}
                  />
                  <button
                    onClick={() => setPlayingVideo(story.id)}
                    className={styles.playButton}
                  >
                    <Play size={32} fill="white" />
                  </button>
                  <div className={styles.duration}>{formatDuration(story.videoDuration)}</div>
                  {story.featured && (
                    <div className={styles.featuredBadge}>
                      <Award size={14} />
                      Featured
                    </div>
                  )}
                </div>
                <div className={styles.cardContent}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.cardTitle}>{story.videoTitle}</h3>
                    {story.isVerified && (
                      <span className={styles.verifiedBadge} title="Verified Patient">
                        <CheckCircle size={16} />
                      </span>
                    )}
                  </div>
                  <p className={styles.cardDescription}>{story.videoDescription}</p>
                  <div className={styles.patientInfo}>
                    <strong>{story.patientName}</strong>
                    <span className={styles.separator}>•</span>
                    <span>{story.patientCountry}</span>
                  </div>
                  <div className={styles.treatmentInfo}>
                    <span className={styles.treatmentTag}>{story.treatmentType}</span>
                    <span className={styles.separator}>•</span>
                    <span className={styles.hospitalTag}>{story.hospitalName}, {story.hospitalCity}</span>
                  </div>
                  <div className={styles.rating}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={star <= story.overallRating ? '#fbbf24' : 'none'}
                        color={star <= story.overallRating ? '#fbbf24' : '#d1d5db'}
                      />
                    ))}
                    <span className={styles.ratingText}>({story.overallRating}/5)</span>
                  </div>
                  <div className={styles.cardActions}>
                    <button onClick={() => handleLike(story.id)} className={styles.likeButton}>
                      <Heart size={16} />
                      {story.likes}
                    </button>
                    <button onClick={() => handleShare(story)} className={styles.shareButton}>
                      <Share2 size={16} />
                      Share
                    </button>
                    <span className={styles.views}>{story.views} views</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Stories Grid */}
      <div className={styles.storiesSection}>
        <h2 className={styles.sectionTitle}>All Success Stories</h2>
        <div className={styles.storiesGrid}>
          {regularStories.map((story) => (
            <div key={story.id} className={styles.storyCard}>
              <div className={styles.videoWrapper}>
                <Image
                  src={story.videoThumbnail || '/images/video-placeholder.jpg'}
                  alt={story.videoTitle}
                  className={styles.thumbnail}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  style={{ objectFit: 'cover' }}
                />
                <button
                  onClick={() => setPlayingVideo(story.id)}
                  className={styles.playButton}
                >
                  <Play size={24} fill="white" />
                </button>
                <div className={styles.duration}>{formatDuration(story.videoDuration)}</div>
                {story.isVerified && (
                  <div className={styles.verifiedCorner}>
                    <CheckCircle size={18} />
                  </div>
                )}
              </div>
              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{story.videoTitle}</h3>
                <div className={styles.patientInfo}>
                  <strong>{story.patientName}</strong>
                  <span className={styles.separator}>•</span>
                  <span>{story.patientCountry}</span>
                </div>
                <div className={styles.treatmentBadge}>{story.treatmentType}</div>
                <div className={styles.rating}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      fill={star <= story.overallRating ? '#fbbf24' : 'none'}
                      color={star <= story.overallRating ? '#fbbf24' : '#d1d5db'}
                    />
                  ))}
                </div>
                <div className={styles.cardActions}>
                  <button onClick={() => handleLike(story.id)} className={styles.likeButton}>
                    <Heart size={14} />
                    {story.likes}
                  </button>
                  <span className={styles.views}>{story.views} views</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Share Your Story CTA */}
      <div className={styles.ctaSection}>
        <div className={styles.ctaCard}>
          <h2 className={styles.ctaTitle}>Share Your Success Story</h2>
          <p className={styles.ctaText}>
            Inspire others on their medical journey. Share your experience and help future patients make informed decisions.
          </p>
          <Link href="/success-stories/submit" className={styles.ctaButton}>
            Share Your Story
          </Link>

        </div>
      </div>

      {/* Video Modal */}
      {playingVideo && (
        <div className={styles.videoModal} onClick={() => setPlayingVideo(null)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setPlayingVideo(null)} className={styles.closeButton}>
              ×
            </button>
            <video
              src={stories.find(s => s.id === playingVideo)?.videoUrl}
              controls
              autoPlay
              className={styles.videoPlayer}
            >
              Your browser does not support video playback.
            </video>
          </div>
        </div>
      )}
    </div>
  );
}

