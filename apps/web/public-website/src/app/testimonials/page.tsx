'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Star, Quote, Send, CheckCircle, XCircle, AlertCircle, Plus } from 'lucide-react';

interface Testimonial {
  id: string;
  patientName: string;
  patientCountry?: string;
  patientAge?: number;
  content: string;
  rating: number;
  treatmentType: string;
  treatmentDate?: string;
  photos?: string[];
  videoUrl?: string;
  isVerified: boolean;
  isFeatured: boolean;
  publishedAt?: string;
  createdAt: string;
  hospital?: {
    id: string;
    name: string;
    city?: string;
    country?: string;
  } | null;
}

interface TestimonialFormData {
  patientName: string;
  email: string;
  patientCountry: string;
  patientAge: string;
  content: string;
  rating: number;
  treatmentType: string;
  treatmentDate: string;
  hospital: string;
  hasPublishConsent: boolean;
}

interface FormErrors {
  patientName?: string;
  email?: string;
  content?: string;
  rating?: string;
  treatmentType?: string;
  hospital?: string;
  general?: string;
}

export default function TestimonialsPage() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<TestimonialFormData>({
    patientName: '',
    email: '',
    patientCountry: '',
    patientAge: '',
    content: '',
    rating: 5,
    treatmentType: '',
    treatmentDate: '',
    hospital: '',
    hasPublishConsent: true,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      setError(null);
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
      const response = await fetch(`${API_BASE_URL}/api/public/testimonials?limit=50`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch testimonials');
      }

      const data = await response.json();
      setTestimonials(data.testimonials || []);
    } catch (err: any) {
      console.error('Error fetching testimonials:', err);
      setError(err.message || 'Failed to load testimonials');
      // Fallback to empty array on error
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.patientName.trim()) {
      newErrors.patientName = 'Name is required';
    } else if (formData.patientName.trim().length < 2) {
      newErrors.patientName = 'Name must be at least 2 characters';
    }

    if (formData.email && formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Please enter a valid email address';
      }
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Testimonial is required';
    } else if (formData.content.trim().length < 20) {
      newErrors.content = 'Testimonial must be at least 20 characters';
    } else if (formData.content.trim().length > 2000) {
      newErrors.content = 'Testimonial must be less than 2000 characters';
    }

    if (!formData.rating || formData.rating < 1 || formData.rating > 5) {
      newErrors.rating = 'Please select a rating between 1 and 5';
    }

    if (!formData.treatmentType.trim()) {
      newErrors.treatmentType = 'Treatment type is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    if (type === 'checkbox') {
      setFormData({ ...formData, [name]: checked });
    } else if (name === 'rating') {
      setFormData({ ...formData, [name]: parseInt(value, 10) });
    } else {
      setFormData({ ...formData, [name]: value });
    }

    // Clear error for this field when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors({ ...errors, [name]: undefined });
    }
    // Clear success/error status when user makes changes
    if (submitStatus !== 'idle') {
      setSubmitStatus('idle');
      setSubmitMessage('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    if (!validateForm()) {
      setSubmitStatus('error');
      setSubmitMessage('Please fix the errors in the form before submitting.');
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');
    setSubmitMessage('');
    setErrors({});

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';
      const response = await fetch(`${API_BASE_URL}/api/public/testimonials`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientName: formData.patientName.trim(),
          email: formData.email.trim() || undefined,
          patientCountry: formData.patientCountry.trim() || undefined,
          patientAge: formData.patientAge ? parseInt(formData.patientAge, 10) : undefined,
          content: formData.content.trim(),
          rating: formData.rating,
          treatmentType: formData.treatmentType.trim(),
          treatmentDate: formData.treatmentDate || undefined,
          hospital: formData.hospital.trim() || undefined,
          hasPublishConsent: formData.hasPublishConsent,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle validation errors from server
        if (data.details && Array.isArray(data.details)) {
          const serverErrors: FormErrors = {};
          data.details.forEach((detail: { field: string; message: string }) => {
            serverErrors[detail.field as keyof FormErrors] = detail.message;
          });
          setErrors(serverErrors);
        }
        throw new Error(data.message || data.error || 'Failed to submit testimonial');
      }

      // Success
      setSubmitStatus('success');
      setSubmitMessage(data.message || 'Your testimonial has been submitted successfully! It will be reviewed before being published.');
      setFormData({
        patientName: '',
        email: '',
        patientCountry: '',
        patientAge: '',
        content: '',
        rating: 5,
        treatmentType: '',
        treatmentDate: '',
        hospital: '',
        hasPublishConsent: true,
      });
      setShowForm(false);

      // Refresh testimonials list
      fetchTestimonials();

      // Clear success message after 5 seconds
      setTimeout(() => {
        setSubmitStatus('idle');
        setSubmitMessage('');
      }, 5000);
    } catch (error: any) {
      console.error('Error submitting testimonial:', error);
      setSubmitStatus('error');
      setSubmitMessage(error.message || 'Failed to submit your testimonial. Please try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              AstraVeda Global Care
            </Link>
            <div className="flex items-center space-x-6">
              <Link href="/" className="text-gray-700 hover:text-blue-600">
                Home
              </Link>
              <Link href="/treatments" className="text-gray-700 hover:text-blue-600">
                Treatments
              </Link>
              <Link href="/hospitals" className="text-gray-700 hover:text-blue-600">
                Hospitals
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-blue-600">
                Contact
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Patient Testimonials
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-6">
            Read real stories from patients who have successfully received treatment through AstraVeda Global Care.
            Their experiences reflect our commitment to quality healthcare and exceptional service.
          </p>
          <button
            onClick={() => setShowForm(!showForm)}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
          >
            <Plus className="h-5 w-5" />
            Share Your Story
          </button>
        </div>
      </div>

      {/* Submission Form */}
      {showForm && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Share Your Experience</h2>
            
            {submitStatus === 'success' && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-green-800">{submitMessage}</p>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-red-800">{submitMessage}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="patientName" className="block text-sm font-medium text-gray-700 mb-2">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="patientName"
                    name="patientName"
                    value={formData.patientName}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.patientName ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="John Doe"
                  />
                  {errors.patientName && (
                    <p className="mt-1 text-sm text-red-600">{errors.patientName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="john@example.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="patientCountry" className="block text-sm font-medium text-gray-700 mb-2">
                    Country
                  </label>
                  <input
                    type="text"
                    id="patientCountry"
                    name="patientCountry"
                    value={formData.patientCountry}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="USA"
                  />
                </div>

                <div>
                  <label htmlFor="patientAge" className="block text-sm font-medium text-gray-700 mb-2">
                    Age (Optional)
                  </label>
                  <input
                    type="number"
                    id="patientAge"
                    name="patientAge"
                    value={formData.patientAge}
                    onChange={handleChange}
                    min="1"
                    max="120"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="45"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="treatmentType" className="block text-sm font-medium text-gray-700 mb-2">
                  Treatment Type <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="treatmentType"
                  name="treatmentType"
                  value={formData.treatmentType}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.treatmentType ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Cardiac Surgery, Knee Replacement"
                />
                {errors.treatmentType && (
                  <p className="mt-1 text-sm text-red-600">{errors.treatmentType}</p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="hospital" className="block text-sm font-medium text-gray-700 mb-2">
                    Hospital Name
                  </label>
                  <input
                    type="text"
                    id="hospital"
                    name="hospital"
                    value={formData.hospital}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Apollo Hospitals"
                  />
                </div>

                <div>
                  <label htmlFor="treatmentDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Treatment Date (Optional)
                  </label>
                  <input
                    type="date"
                    id="treatmentDate"
                    name="treatmentDate"
                    value={formData.treatmentDate}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-2">
                  Rating <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: star })}
                      className={`p-2 rounded-lg transition ${
                        star <= formData.rating
                          ? 'text-yellow-400 bg-yellow-50'
                          : 'text-gray-300 hover:text-yellow-400'
                      }`}
                    >
                      <Star className="h-6 w-6 fill-current" />
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">{formData.rating} out of 5</span>
                </div>
                {errors.rating && (
                  <p className="mt-1 text-sm text-red-600">{errors.rating}</p>
                )}
              </div>

              <div>
                <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
                  Your Testimonial <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="content"
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows={6}
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                    errors.content ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Share your experience with us..."
                />
                <p className="mt-1 text-sm text-gray-500">
                  {formData.content.length}/2000 characters
                </p>
                {errors.content && (
                  <p className="mt-1 text-sm text-red-600">{errors.content}</p>
                )}
              </div>

              <div className="flex items-start">
                <input
                  type="checkbox"
                  id="hasPublishConsent"
                  name="hasPublishConsent"
                  checked={formData.hasPublishConsent}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="hasPublishConsent" className="ml-2 text-sm text-gray-700">
                  I consent to having my testimonial published on the AstraVeda Global Care website (optional)
                </label>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="h-5 w-5" />
                      Submit Testimonial
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setErrors({});
                    setSubmitStatus('idle');
                    setSubmitMessage('');
                  }}
                  className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Testimonials Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading testimonials...</p>
          </div>
        )}

        {error && !loading && (
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchTestimonials}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && testimonials.length === 0 && (
          <div className="text-center py-12">
            <Quote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No testimonials available at the moment.</p>
            <p className="text-gray-500 mt-2">Be the first to share your story!</p>
          </div>
        )}

        {!loading && !error && testimonials.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.id}
                className="bg-white rounded-xl shadow-sm hover:shadow-md transition p-6 relative"
              >
                {testimonial.isVerified && (
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                      Verified
                    </span>
                  </div>
                )}
                
                {testimonial.isFeatured && (
                  <div className="absolute top-4 left-4">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
                      Featured
                    </span>
                  </div>
                )}
                
                <div className="mb-4">
                  <Quote className="h-8 w-8 text-blue-200 mb-3" />
                  <p className="text-gray-700 italic leading-relaxed">{testimonial.content}</p>
                </div>

                <div className="flex items-center gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < testimonial.rating
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <p className="font-semibold text-gray-900">{testimonial.patientName}</p>
                  {testimonial.patientCountry && (
                    <p className="text-sm text-gray-600">{testimonial.patientCountry}</p>
                  )}
                  <div className="mt-2 text-sm">
                    <p className="text-gray-500">
                      <span className="font-medium">{testimonial.treatmentType}</span>
                      {testimonial.hospital && (
                        <>
                          {' '}at{' '}
                          <span className="font-medium">{testimonial.hospital.name}</span>
                        </>
                      )}
                    </p>
                    {testimonial.publishedAt && (
                      <p className="text-gray-400 mt-1">
                        {new Date(testimonial.publishedAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA */}
      <div className="bg-blue-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Start Your Medical Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-6">
            Join thousands of satisfied patients who have received world-class treatment
          </p>
          <Link
            href="/contact"
            className="bg-white text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-gray-100 transition inline-block"
          >
            Get Free Consultation
          </Link>
        </div>
      </div>
    </div>
  );
}
