import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { packageApi } from '@/features/package/api/package.api';
import { usePackages } from '@/features/package/hooks/use-packages';
import { leadApi } from '@/features/lead/api/lead.api';
import {
  Compass,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Loader2,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle,
  XCircle,
  HelpCircle,
  MessageSquare,
} from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/config/api';
import '@/styles/package-detail-page.css';

export function PublicPackageDetailPage() {
  const { slug } = useParams();

  // Load package by slug
  const { data: pkg, isLoading } = useQuery({
    queryKey: ['public-packages', slug],
    queryFn: async () => {
      const response = await packageApi.getBySlug(slug);
      return response.data.data.package;
    },
    retry: false,
  });

  // Load other packages for "More Trips Departure"
  const { data: packagesData } = usePackages({ status: 'PUBLISHED', limit: 5 });
  const otherPackages = (packagesData?.packages || []).filter(p => p.slug !== slug).slice(0, 4);

  // States
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [activePill, setActivePill] = useState('Activities');
  const [expandedDays, setExpandedDays] = useState({});
  const [expandedFaqs, setExpandedFaqs] = useState({});
  const [expandedPolicy, setExpandedPolicy] = useState({
    inclusions: true,
    exclusions: false,
    paymentPolicy: false,
    cancellationPolicy: false,
    terms: false,
  });
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleFaqExpanded = (faqIdx) => {
    setExpandedFaqs(prev => ({
      ...prev,
      [faqIdx]: !prev[faqIdx],
    }));
  };

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      departureDate: '',
      numberOfPax: 1,
      extraBed: '',
      withoutExtraBed: '',
      singleSupplementary: '',
      countryCode: '+91',
      referralNo: '',
    },
  });

  // Default images in case package doesn't have multiple
  const images = pkg?.coverImage
    ? [pkg.coverImage, '/images/hero-2.png', '/images/hero-3.png', '/images/hero-4.png', '/images/hero-5.png']
    : ['/images/ayodhya.png', '/images/hero-1.png', '/images/hero-2.png', '/images/hero-3.png', '/images/hero-5.png'];

  const toggleDayExpanded = (dayIdx) => {
    setExpandedDays(prev => ({
      ...prev,
      [dayIdx]: !prev[dayIdx],
    }));
  };

  const togglePolicyExpanded = (policyKey) => {
    setExpandedPolicy(prev => ({
      ...prev,
      [policyKey]: !prev[policyKey],
    }));
  };

  const handlePrevImg = () => {
    setActiveImgIndex(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImg = () => {
    setActiveImgIndex(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const onSubmitEnquiry = async (data) => {
    setIsSubmitting(true);
    const payload = {
      name: data.name,
      phone: `${data.countryCode} ${data.phone}`,
      email: data.email || undefined,
      destination: pkg.startingLocation + ' to ' + pkg.endingLocation,
      numberOfAdults: Number(data.numberOfPax),
      numberOfChildren: 0,
      numberOfDays: pkg.duration?.days || 2,
      referralNo: data.referralNo || undefined,
      notes: `Preference Details for Trip: ${pkg.name}
Departure Date: ${data.departureDate}
No of Paxs: ${data.numberOfPax}
Extra Bed Required: ${data.extraBed || 'No'}
Without Extra Bed: ${data.withoutExtraBed || 'No'}
Single Supplementary: ${data.singleSupplementary || 'No'}`,
    };

    try {
      await leadApi.create(payload);
      setEnquirySuccess(true);
      reset();
      toast.success('Your preferences have been received! We will connect with you soon.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Pre-expand first day on load
  useEffect(() => {
    if (pkg?.itinerary?.length > 0) {
      setExpandedDays({ 0: true });
    }
  }, [pkg]);

  if (isLoading) {
    return (
      <div className="veda-detail-container" style={{ textAlign: 'center', padding: '100px 24px' }}>
        <Loader2 size={32} className="veda-spinner" style={{ margin: '0 auto 16px', color: '#166534' }} />
        <p style={{ color: '#64748b' }}>Loading itinerary details...</p>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="veda-detail-container" style={{ textAlign: 'center', padding: '100px 24px' }}>
        <Compass size={48} style={{ margin: '0 auto 16px', color: '#94a3b8' }} />
        <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>Package Not Found</h2>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>This package itinerary template could not be loaded.</p>
        <Link to="/packages" className="veda-enquire-btn" style={{ width: 'auto', display: 'inline-block' }}>
          Back to Packages
        </Link>
      </div>
    );
  }

  return (
    <div className="veda-detail-container">
      {/* Top Gallery + Brief Info Grid */}
      <section className="veda-detail-top-grid">
        {/* Left Gallery Slider */}
        <div className="veda-detail-gallery-box">
          <div className="veda-detail-slider-main">
            <img src={images[activeImgIndex]} alt={`${pkg.name} view`} />
            <button className="veda-slider-nav veda-slider-prev" onClick={handlePrevImg}>
              <ChevronLeft size={20} />
            </button>
            <button className="veda-slider-nav veda-slider-next" onClick={handleNextImg}>
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Feature list icons below slider */}
          <div className="veda-facility-icons">
            <div className="veda-facility-item">
              <div className="veda-facility-icon-circle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 22h20M4 22V11a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11M12 2v4M9 6h6M8 12h2v2H8zm6 0h2v2h-2zm-6 4h2v2H8zm6 0h2v2h-2z" /></svg>
              </div>
              Hotel
            </div>
            <div className="veda-facility-item">
              <div className="veda-facility-icon-circle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
              </div>
              Meals
            </div>
            <div className="veda-facility-item">
              <div className="veda-facility-icon-circle">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="22" height="13" rx="2" ry="2" /><path d="M4 16v4M20 16v4M12 16v4M7 20h10" /></svg>
              </div>
              Transfers
            </div>
          </div>
        </div>

        {/* Right Brief Info */}
        <div className="veda-detail-brief-box">
          <span className="veda-flexi-badge">FLEXI PACKAGE</span>
          <h1 className="veda-detail-pkg-name">
            {pkg.name}
            <br />
            <span className="veda-detail-duration">
              {pkg.duration?.nights}N / {pkg.duration?.days}D
            </span>
          </h1>

          {pkg.startingLocation && (
            <div className="veda-detail-route-list">
              <strong>Route: </strong>
              {pkg.startingLocation} &rarr; {pkg.endingLocation}
            </div>
          )}

          {/* Action Box: Price on Request + Button */}
          <div className="veda-detail-action-container">
            <div className="veda-detail-action-price">
              {pkg.price ? `₹${pkg.price.toLocaleString()}` : 'Price On Request'}
            </div>
            <button
              className="veda-detail-action-btn"
              onClick={() => {
                const element = document.getElementById("preference-form-section");
                element?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Enquire Now
            </button>
          </div>

          {/* Share */}
          <div className="veda-detail-share-box">
            <span>Share It On: </span>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="veda-share-social-btn veda-social-fb">F</a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="veda-share-social-btn veda-social-tw">T</a>
            <a href="https://wa.me/917559336716" target="_blank" rel="noopener noreferrer" className="veda-share-social-btn veda-social-wa">W</a>
          </div>
        </div>
      </section>

      {/* Main detail columns */}
      <div className="veda-detail-workspace-grid">

        {/* Left Column (Overview, Itinerary, Policy, Reviews) */}
        <div className="veda-detail-left-col">
          {/* Pills selector */}
          <div className="veda-detail-pill-tabs">
            <button
              className={`veda-detail-pill ${activePill === 'Activities' ? 'veda-detail-pill-active' : ''}`}
              onClick={() => setActivePill('Activities')}
            >
              Activities
            </button>
            <button
              className={`veda-detail-pill ${activePill === 'Pilgrimage Packages' ? 'veda-detail-pill-active' : ''}`}
              onClick={() => setActivePill('Pilgrimage Packages')}
            >
              Pilgrimage Packages
            </button>
          </div>

          {/* Overview */}
          <div className="veda-overview-card">
            <h3 className="veda-overview-title">Overview</h3>
            <p className="veda-overview-text">
              {pkg.overview || pkg.shortDescription || "No detailed overview configured for this package theme yet. Connect with our customized travel planning desk to finalize destinations list."}
            </p>
          </div>

          {/* Highlights */}
          {pkg.highlights && pkg.highlights.filter(Boolean).length > 0 && (
            <div className="veda-highlights-card">
              <h3 className="veda-highlights-title">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ marginRight: '6px' }}
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                Tour Highlights &amp; Key Features
              </h3>
              <div className="veda-highlights-grid">
                {pkg.highlights.filter(Boolean).map((highlight, idx) => (
                  <div key={idx} className="veda-highlights-item">
                    <div className="veda-highlights-icon-box">
                      <svg
                        className="veda-highlights-check"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="3"
                        width="11"
                        height="11"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="veda-highlights-text">{highlight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Itinerary Accordion list */}
          <div className="veda-itinerary-section">
            <h3 className="veda-itinerary-header">Package Itinerary</h3>
            <div className="veda-itinerary-timeline">
              {pkg.itinerary?.length === 0 ? (
                <p style={{ fontSize: '13px', color: '#64748b', padding: '16px' }}>No day-wise itinerary configured.</p>
              ) : (
                pkg.itinerary.map((day, idx) => {
                  const isExpanded = !!expandedDays[idx];
                  return (
                    <div key={day._id || idx} className="veda-timeline-day-item">
                      {/* Day count circle */}
                      <div className="veda-timeline-circle">
                        DAY
                        <span>{day.dayNumber || idx + 1}</span>
                      </div>

                      {/* Header block with toggle */}
                      <div className="veda-timeline-content-box">
                        <div
                          className="veda-timeline-content-header"
                          onClick={() => toggleDayExpanded(idx)}
                        >
                          <div>
                            <h4 className="veda-timeline-day-title">{day.title}</h4>
                            <span className="veda-timeline-day-meal">Meal : {day.meals?.join(', ') || 'Breakfast'}</span>
                          </div>
                          <div>
                            {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </div>
                        </div>

                        {/* Collapsible details body */}
                        {isExpanded && (
                          <div className="veda-timeline-content-body">
                            {/* Metadata row for Destination, Hotel, and Map link */}
                            {(day.destination || day.hotel || day.mapLink) && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px', alignItems: 'center' }}>
                                {day.destination && (
                                  <span style={{ fontSize: '11px', background: '#f0fdf4', border: '1px solid #dcfce7', color: '#166534', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                                    📍 Destination: {day.destination}
                                  </span>
                                )}
                                {day.hotel && (
                                  <span style={{ fontSize: '11px', background: '#eff6ff', border: '1px solid #dbeafe', color: '#1d4ed8', padding: '3px 8px', borderRadius: '6px', fontWeight: 600 }}>
                                    🏨 Stay: {day.hotel}
                                  </span>
                                )}
                                {day.mapLink && (
                                  <a
                                    href={day.mapLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ fontSize: '11px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', padding: '3px 8px', borderRadius: '6px', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                                  >
                                    🗺 View Map Link
                                  </a>
                                )}
                              </div>
                            )}

                            {/* Side by side Image + Description */}
                            <div className="veda-day-body-row">
                              <div className="veda-day-img-box">
                                <img src={day.image || images[idx % images.length]} alt={day.title} />
                              </div>
                              <div className="veda-day-text-box" style={{ whiteSpace: 'pre-line' }}>
                                {day.description}
                              </div>
                            </div>

                            {/* Dynamic nested activities */}
                            {day.activities && day.activities.length > 0 && (
                              <div style={{ marginTop: '16px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                                <h6 style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '10px', tracking: '0.05em' }}>Daily Activities Schedule</h6>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                  {day.activities.map((act, actIdx) => (
                                    <div key={actIdx} style={{ display: 'flex', gap: '12px', background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '10px', padding: '10px' }}>
                                      {act.image && (
                                        <img src={act.image} alt={act.title} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '6px', flexShrink: 0 }} />
                                      )}
                                      <div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                          <span style={{ fontSize: '9px', fontWeight: 700, background: '#e2e8f0', color: '#475569', padding: '1px 5px', borderRadius: '4px' }}>{act.type}</span>
                                          {act.time && <span style={{ fontSize: '10px', fontWeight: 600, color: '#64748b' }}>⏰ {act.time}</span>}
                                        </div>
                                        <h6 style={{ fontSize: '12px', fontWeight: 700, color: '#1e293b', margin: '4px 0 2px 0' }}>{act.title}</h6>
                                        {act.description && <p style={{ fontSize: '11px', color: '#64748b', margin: 0 }}>{act.description}</p>}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Recommended Hotels & Vehicles list */}
          {((pkg.hotels && pkg.hotels.length > 0) || (pkg.vehicles && pkg.vehicles.length > 0)) && (
            <div className="veda-overview-card" style={{ marginTop: '24px' }}>
              <h3 className="veda-overview-title">Recommended Staying Options</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                {pkg.hotels && pkg.hotels.length > 0 && (
                  <div>
                    <h5 style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>🏨 Stay Accommodations</h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {pkg.hotels.map((h, i) => (
                        <span key={i} style={{ fontSize: '11px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#334155', padding: '4px 12px', borderRadius: '20px', fontWeight: 600 }}>{h}</span>
                      ))}
                    </div>
                  </div>
                )}
                {pkg.vehicles && pkg.vehicles.length > 0 && (
                  <div style={{ marginTop: '8px' }}>
                    <h5 style={{ fontSize: '11px', fontWeight: 700, color: '#475569', textTransform: 'uppercase', marginBottom: '8px', letterSpacing: '0.05em' }}>🚗 Transport Vehicles</h5>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {pkg.vehicles.map((v, i) => (
                        <span key={i} style={{ fontSize: '11px', background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#334155', padding: '4px 12px', borderRadius: '20px', fontWeight: 600 }}>{v}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* FAQs Accordion */}
          {pkg.faqs && pkg.faqs.length > 0 && (
            <div className="veda-overview-card" style={{ marginTop: '24px' }}>
              <h3 className="veda-overview-title">Frequently Asked Questions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' }}>
                {pkg.faqs.map((faq, i) => {
                  const isFaqExpanded = !!expandedFaqs[i];
                  return (
                    <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                      <div
                        onClick={() => toggleFaqExpanded(i)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: '#f8fafc', cursor: 'pointer', fontWeight: 700, fontSize: '12px', color: '#1e293b' }}
                      >
                        <span>{faq.question}</span>
                        {isFaqExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                      {isFaqExpanded && (
                        <div style={{ padding: '12px 16px', fontSize: '12px', color: '#475569', lineHeight: 1.5, background: '#fff', borderTop: '1px solid #e2e8f0', whiteSpace: 'pre-line' }}>
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Accordion Policy list */}
          <div className="veda-policies-container">
            <h3 className="veda-itinerary-header">Policies</h3>

            {/* Inclusions */}
            <div className="veda-policy-accordion">
              <div className="veda-policy-trigger" onClick={() => togglePolicyExpanded('inclusions')}>
                <span>Inclusions</span>
                {expandedPolicy.inclusions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {expandedPolicy.inclusions && (
                <div className="veda-policy-content">
                  <ul style={{ listStyle: 'disc', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {pkg.inclusions?.length > 0 ? pkg.inclusions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    )) : (
                      <>
                        <li>Breakfast on all days.</li>
                        <li>Private air-conditioned Sedan/SUV cab vehicle.</li>
                        <li>Experienced local driver cum guide services.</li>
                        <li>Clean and verified standard double occupancy hotel rooms.</li>
                      </>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Exclusions */}
            <div className="veda-policy-accordion">
              <div className="veda-policy-trigger" onClick={() => togglePolicyExpanded('exclusions')}>
                <span>Exclusions</span>
                {expandedPolicy.exclusions ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {expandedPolicy.exclusions && (
                <div className="veda-policy-content">
                  <ul style={{ listStyle: 'disc', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {pkg.exclusions?.length > 0 ? pkg.exclusions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    )) : (
                      <>
                        <li>Monument tickets and local guide hire allowances.</li>
                        <li>Any meals not listed under inclusions.</li>
                        <li>Laundry, driver tips, and personal shopping expenses.</li>
                      </>
                    )}
                  </ul>
                </div>
              )}
            </div>

            {/* Payment Policy */}
            <div className="veda-policy-accordion">
              <div className="veda-policy-trigger" onClick={() => togglePolicyExpanded('paymentPolicy')}>
                <span>Payment Policy</span>
                {expandedPolicy.paymentPolicy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {expandedPolicy.paymentPolicy && (
                <div className="veda-policy-content">
                  <p>
                    {pkg.policies?.booking || "Pay 30% booking advance payment to confirm vehicle schedules and room allotments. Balance payment due 7 days before tour departure date."}
                  </p>
                </div>
              )}
            </div>

            {/* Cancellation Policy */}
            <div className="veda-policy-accordion">
              <div className="veda-policy-trigger" onClick={() => togglePolicyExpanded('cancellationPolicy')}>
                <span>Cancellation Policy</span>
                {expandedPolicy.cancellationPolicy ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {expandedPolicy.cancellationPolicy && (
                <div className="veda-policy-content">
                  <p>
                    {pkg.policies?.cancellation || "Cancel 15 days before departure for a full refund (less booking token fee). Cancel between 15 to 7 days before departure for a 50% refund."}
                  </p>
                </div>
              )}
            </div>

            {/* Terms and Conditions */}
            <div className="veda-policy-accordion">
              <div className="veda-policy-trigger" onClick={() => togglePolicyExpanded('terms')}>
                <span>Terms and Conditions</span>
                {expandedPolicy.terms ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </div>
              {expandedPolicy.terms && (
                <div className="veda-policy-content">
                  <p>
                    {pkg.policies?.refund || "All customized packages are subject to availability. Rates are subject to state road tax modifications and fuel rates changes."}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="veda-reviews-section">
            <h3 className="veda-reviews-header">Customer Reviews</h3>
            <div className="veda-reviews-carousel">
              <div className="veda-review-card">
                <span className="veda-review-quote-icon">“</span>
                <p className="veda-review-text">
                  Very excellent service provided by veda travels. They provided comfortable vehicle for my team. The vehicle was very clean and hygiene Driver ...
                </p>
                <div className="veda-review-author">Chandramouli Napa</div>
              </div>
              <div className="veda-review-card">
                <span className="veda-review-quote-icon">“</span>
                <p className="veda-review-text">
                  Myself with 15 relatives booked car and hotel rooms with veda Travels for our pilgrimage to Varanasi / Chitrakoot / Allahabad through their represe ...
                </p>
                <div className="veda-review-author">Jayant Udeshi</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (Sticky Form) */}
        <aside className="veda-preference-sidebar" id="preference-form-section">
          <h3 className="veda-preference-title">Your Preference</h3>
          {enquirySuccess ? (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
              <CheckCircle size={40} color="#4caf50" style={{ margin: '0 auto 12px' }} />
              <h4 style={{ fontWeight: 700, fontSize: '16px', marginBottom: '8px' }}>Preferences Saved!</h4>
              <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px' }}>
                We have received your custom requirements and will contact you shortly.
              </p>
              <button className="veda-enquire-btn" onClick={() => setEnquirySuccess(false)}>
                Submit Again
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmitEnquiry)} className="veda-preference-form">
              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="Name*"
                  required
                  className="veda-modal-input"
                  {...register('name')}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <select className="veda-country-code" {...register('countryCode')} style={{ height: '40px' }}>
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                </select>
                <input
                  type="tel"
                  placeholder="Phone"
                  required
                  className="veda-modal-input"
                  {...register('phone')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="email"
                  placeholder="Email*"
                  required
                  className="veda-modal-input"
                  {...register('email')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="date"
                  placeholder="Date of Departure"
                  className="veda-modal-input"
                  {...register('departureDate')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="number"
                  placeholder="No of Paxs"
                  className="veda-modal-input"
                  {...register('numberOfPax')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="Per Person Cost"
                  className="veda-modal-input"
                  {...register('perPersonCost')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="Extra Bed"
                  className="veda-modal-input"
                  {...register('extraBed')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="W/o Extra Bed"
                  className="veda-modal-input"
                  {...register('withoutExtraBed')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="Single Supplementary"
                  className="veda-modal-input"
                  {...register('singleSupplementary')}
                />
              </div>

              <div className="veda-modal-group">
                <input
                  type="text"
                  placeholder="Referral Code (Optional)"
                  className="veda-modal-input"
                  {...register('referralNo')}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="veda-enquire-btn"
                style={{ background: '#e67e22', borderRadius: '20px', width: 'fit-content', padding: '10px 32px', margin: '12px auto 0' }}
              >
                {isSubmitting ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Loader2 size={14} className="veda-spinner" />
                    Saving...
                  </span>
                ) : (
                  'Submit'
                )}
              </button>
            </form>
          )}
        </aside>
      </div>

      {/* Bottom section: More departures list */}
      {otherPackages.length > 0 && (
        <section className="veda-more-trips-section">
          <h3 className="veda-more-trips-title">More Trips Departure</h3>
          <div className="veda-more-trips-grid">
            {otherPackages.map((trip) => (
              <Link key={trip._id} to={`/packages/${trip.slug}`} className="veda-trip-thumb-card">
                <img src={trip.coverImage || '/images/hero-1.png'} alt={trip.name} />
                <div className="veda-trip-thumb-overlay">
                  <span className="veda-trip-thumb-name">{trip.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
