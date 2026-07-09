import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { usePackages } from '@/features/package/hooks/use-packages';
import { leadApi } from '@/features/lead/api/lead.api';
import { Search, Compass, MapPin, Loader2, ArrowLeft, CheckCircle2, Hotel, Utensils, Car, Percent, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/config/api';
import '@/styles/packages-page.css';

export function PublicDealsPage() {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('discount-desc');

  // Lead modal state
  const [selectedPkgForEnquiry, setSelectedPkgForEnquiry] = useState(null);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      zipCode: '',
      travelDate: '',
      numberOfPax: 1,
      durationOfStay: '',
      needFlight: 'No',
      travelledBefore: 'No',
      comments: '',
      countryCode: '+91',
      referralNo: '',
    },
  });

  const { data, isLoading } = usePackages({
    status: 'PUBLISHED',
  });

  const rawPackages = data?.packages || [];

  // Filter package templates on client side to only show those with active dealDiscount
  const dealsPackages = rawPackages.filter((pkg) => {
    // Must have a deal discount
    if (!pkg.dealDiscount || pkg.dealDiscount.trim() === '') {
      return false;
    }

    // Search query filter
    if (search.trim()) {
      const q = search.toLowerCase();
      const match =
        pkg.name?.toLowerCase().includes(q) ||
        pkg.startingLocation?.toLowerCase().includes(q) ||
        pkg.endingLocation?.toLowerCase().includes(q) ||
        pkg.category?.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });

  // Sort deals
  const sortedDeals = [...dealsPackages].sort((a, b) => {
    if (sortBy === 'name-asc') {
      return a.name.localeCompare(b.name);
    }
    // Default sorting is sort by discount or just default order
    return b.dealDiscount.localeCompare(a.dealDiscount);
  });

  const onSubmitEnquiry = async (formData) => {
    setIsSubmittingEnquiry(true);
    const payload = {
      name: formData.name,
      phone: `${formData.countryCode} ${formData.phone}`,
      email: formData.email || undefined,
      destination: selectedPkgForEnquiry.startingLocation + ' to ' + selectedPkgForEnquiry.endingLocation,
      numberOfAdults: Number(formData.numberOfPax),
      numberOfChildren: 0,
      numberOfDays: Number(formData.durationOfStay) || selectedPkgForEnquiry.duration?.days || 2,
      referralNo: formData.referralNo || undefined,
      notes: `Interested in Hot Deal Package: ${selectedPkgForEnquiry.name}
Deal: ${selectedPkgForEnquiry.dealDiscount}
Travel Date: ${formData.travelDate}
Zip Code: ${formData.zipCode}
Duration: ${formData.durationOfStay} days
Need Flight: ${formData.needFlight}
Travelled with us before: ${formData.travelledBefore}
Comments: ${formData.comments}`,
    };

    try {
      await leadApi.create(payload);
      setEnquirySuccess(true);
      reset();
      toast.success('Your deal enquiry has been successfully received!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const handleCloseEnquiry = () => {
    setSelectedPkgForEnquiry(null);
    setEnquirySuccess(false);
    reset();
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '80vh', paddingBottom: '48px' }}>
      {/* Page Header */}
      <section style={{
        background: 'linear-gradient(135deg, #14532d 0%, #166534 50%, #15803d 100%)',
        color: '#fff',
        padding: '56px 24px',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '4px solid #c27d1d'
      }}>
        {/* Subtle decorative background items */}
        <div style={{ position: 'absolute', top: '-20px', left: '-20px', opacity: 0.1, transform: 'rotate(15deg)' }}>
          <Percent size={200} />
        </div>
        <div style={{ position: 'absolute', bottom: '-40px', right: '-40px', opacity: 0.1, transform: 'rotate(-15deg)' }}>
          <Sparkles size={200} />
        </div>

        <div style={{ position: 'relative', zIndex: 5, maxWidth: '800px', margin: '0 auto' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 800,
            background: 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: '#fef08a',
            padding: '6px 14px',
            borderRadius: '99px',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '16px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
          }}>
            <Sparkles size={12} /> Hot Deals & Limited Time Offers
          </span>
          <h1 style={{ fontSize: '38px', fontWeight: 800, margin: '0 0 12px 0', letterSpacing: '-0.5px' }}>
            Exclusive Travel Deals
          </h1>
          <p style={{ fontSize: '16px', opacity: 0.9, margin: 0, lineHeight: 1.6 }}>
            Grab special discounts on our highly curated pilgrimage journeys, nature retreats, and family holiday packages.
          </p>
        </div>
      </section>

      {/* Main Container */}
      <main style={{ maxWidth: '1200px', margin: '32px auto 0', padding: '0 24px' }}>
        {/* Search & Sort Panel */}
        <div style={{
          background: '#fff',
          borderRadius: '16px',
          padding: '16px 24px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '32px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: '1 1 300px', maxWidth: '500px', position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', color: '#94a3b8' }} />
            <input
              type="text"
              placeholder="Search active deals by location, title or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px 10px 40px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '14px',
                outline: 'none',
                transition: 'border 0.25s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#166534'}
              onBlur={(e) => e.target.style.borderColor = '#cbd5e1'}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b' }}>Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '8px 12px',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                fontSize: '13px',
                color: '#334155',
                outline: 'none',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              <option value="discount-desc">Highest Discount</option>
              <option value="name-asc">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* Results Area */}
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
            <div style={{ textAlign: 'center' }}>
              <Loader2 size={36} className="veda-spinner" style={{ color: '#166534', margin: '0 auto 12px' }} />
              <p style={{ color: '#64748b', fontSize: '14px' }}>Loading active deals...</p>
            </div>
          </div>
        ) : sortedDeals.length === 0 ? (
          <div style={{
            background: '#fff',
            borderRadius: '16px',
            border: '1.5px dashed #cbd5e1',
            padding: '64px 24px',
            textAlign: 'center',
            maxWidth: '600px',
            margin: '0 auto'
          }}>
            <Compass size={48} style={{ color: '#94a3b8', margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginBottom: '8px' }}>
              No Active Deals Found
            </h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px', lineHeight: 1.5 }}>
              We don't have any promotional deals matching your criteria right now. Check back later or contact our team for a custom group deal!
            </p>
            <Link to="/contact" className="veda-enquire-btn" style={{ textDecoration: 'none', display: 'inline-flex', width: 'auto', background: '#166534' }}>
              Contact Support
            </Link>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <p style={{ fontSize: '14px', color: '#64748b', fontWeight: 600 }}>
                Showing {sortedDeals.length} promotional {sortedDeals.length === 1 ? 'deal' : 'deals'} package
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {sortedDeals.map((pkg) => (
                <article key={pkg._id} className="veda-package-list-card" style={{ borderLeft: '4px solid #dc2626' }}>
                  {/* Image */}
                  <div className="veda-card-img-wrapper" style={{ position: 'relative' }}>
                    <img
                      src={pkg.coverImage || '/images/hero-1.png'}
                      alt={pkg.name}
                    />
                    <span className="veda-fixed-badge" style={{ background: '#dc2626' }}>PROMO DEAL</span>
                    <span 
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '8px',
                        background: '#dc2626',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '11px',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
                        zIndex: 10
                      }}
                    >
                      {pkg.dealDiscount}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="veda-card-content">
                    <div>
                      <Link to={`/packages/${pkg.slug}`} className="veda-card-pkg-name">
                        {pkg.name}
                      </Link>
                      <span className="veda-duration-badge">
                        {pkg.duration?.nights} Nights / {pkg.duration?.days} Days
                      </span>
                      <div className="veda-theme-tag">{pkg.category || 'Religious Tour'}</div>
                    </div>

                    {pkg.startingLocation && (
                      <div className="veda-places-info">
                        <strong>Places: </strong>
                        {pkg.startingLocation} &rarr; {pkg.endingLocation}
                      </div>
                    )}

                    {/* Inclusions pills */}
                    {(() => {
                      const inclusionsStr = pkg.inclusions ? pkg.inclusions.join(' ').toLowerCase() : '';
                      const hasHotel = inclusionsStr.includes('hotel') || inclusionsStr.includes('stay') || inclusionsStr.includes('accommodation') || inclusionsStr.includes('resort');
                      const hasMeals = inclusionsStr.includes('meal') || inclusionsStr.includes('breakfast') || inclusionsStr.includes('dinner') || inclusionsStr.includes('lunch') || inclusionsStr.includes('food');
                      const hasTransfers = inclusionsStr.includes('transfer') || inclusionsStr.includes('cab') || inclusionsStr.includes('taxi') || inclusionsStr.includes('transport') || inclusionsStr.includes('car') || inclusionsStr.includes('vehicle');

                      if (!hasHotel && !hasMeals && !hasTransfers) return null;

                      return (
                        <div style={{ display: 'flex', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
                          {hasHotel && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', color: '#166534', fontWeight: 600 }}>
                              <Hotel size={12} style={{ color: '#166534' }} /> Hotel
                            </span>
                          )}
                          {hasMeals && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', color: '#166534', fontWeight: 600 }}>
                              <Utensils size={12} style={{ color: '#166534' }} /> Meals
                            </span>
                          )}
                          {hasTransfers && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#f0fdf4', border: '1px solid #dcfce7', borderRadius: '6px', padding: '3px 8px', fontSize: '11px', color: '#166534', fontWeight: 600 }}>
                              <Car size={12} style={{ color: '#166534' }} /> Transfers
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Price / Enquiry button */}
                  <div className="veda-card-action-box">
                    <div className="veda-price-box" style={{ color: '#dc2626' }}>
                      Price On Request
                    </div>
                    <button
                      className="veda-enquire-btn"
                      style={{ background: '#dc2626' }}
                      onClick={() => setSelectedPkgForEnquiry(pkg)}
                    >
                      Grab This Deal
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Enquiry Modal Popup */}
      {selectedPkgForEnquiry && (
        <div className="veda-modal-overlay">
          <div className="veda-modal-container">
            {/* Header */}
            <div className="veda-modal-header">
              <div className="veda-modal-header-left">
                <h2 className="veda-modal-title" style={{ color: '#dc2626' }}>Enquire Special Deal</h2>
                <p className="veda-modal-subtitle">
                  {selectedPkgForEnquiry.name}
                  <span style={{ background: '#fee2e2', color: '#dc2626' }}>
                    {selectedPkgForEnquiry.dealDiscount} Applied
                  </span>
                </p>
              </div>
              <button className="veda-back-btn" onClick={handleCloseEnquiry}>
                <span className="veda-back-icon">
                  <ArrowLeft size={14} />
                </span>
                Back
              </button>
            </div>

            {/* Form Body */}
            <div className="veda-modal-body">
              {enquirySuccess ? (
                <div style={{ textAlign: 'center', padding: '36px' }}>
                  <CheckCircle2 size={48} color="#4caf50" style={{ margin: '0 auto 16px' }} />
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Enquiry Submitted!</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>
                    Thank you! We have received your query for this special deal. Our representative will contact you shortly.
                  </p>
                  <button className="veda-enquire-btn" style={{ width: 'auto', background: '#dc2626' }} onClick={handleCloseEnquiry}>
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmitEnquiry)} className="veda-modal-form">
                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Name</label>
                      <input
                        type="text"
                        placeholder="Name*"
                        required
                        className="veda-modal-input"
                        {...register('name')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Phone</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <select className="veda-country-code" style={{ height: '40px' }} {...register('countryCode')}>
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                          <option value="+971">+971</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="Phone"
                          required
                          className="veda-modal-input"
                          {...register('phone')}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Email</label>
                      <input
                        type="email"
                        placeholder="Email*"
                        required
                        className="veda-modal-input"
                        {...register('email')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Zip Code</label>
                      <input
                        type="text"
                        placeholder="Zip Code"
                        className="veda-modal-input"
                        {...register('zipCode')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Referral Code (Optional)</label>
                      <input
                        type="text"
                        placeholder="Referral Code"
                        className="veda-modal-input"
                        {...register('referralNo')}
                      />
                    </div>
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">When Do You Want To Travel?</label>
                      <input
                        type="date"
                        className="veda-modal-input"
                        {...register('travelDate')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Number Of Pax</label>
                      <input
                        type="number"
                        min="1"
                        placeholder="Number of Pax"
                        className="veda-modal-input"
                        {...register('numberOfPax')}
                      />
                    </div>
                  </div>

                  <div className="veda-modal-group" style={{ marginBottom: '20px' }}>
                    <label className="veda-modal-label">Duration Of Stay (in days)</label>
                    <input
                      type="text"
                      placeholder="Duration Of Stay"
                      className="veda-modal-input"
                      {...register('durationOfStay')}
                    />
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Do You Need Flight Also?</label>
                      <div className="veda-radio-group">
                        <label className="veda-radio-item">
                          <input type="radio" value="Yes" {...register('needFlight')} />
                          Yes
                        </label>
                        <label className="veda-radio-item">
                          <input type="radio" value="No" {...register('needFlight')} />
                          No
                        </label>
                      </div>
                    </div>

                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Have You Travelled With Us Before?</label>
                      <div className="veda-radio-group">
                        <label className="veda-radio-item">
                          <input type="radio" value="Yes" {...register('travelledBefore')} />
                          Yes
                        </label>
                        <label className="veda-radio-item">
                          <input type="radio" value="No" {...register('travelledBefore')} />
                          No
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="veda-modal-group">
                    <label className="veda-modal-label">Comments</label>
                    <textarea
                      placeholder="Comments*"
                      required
                      className="veda-modal-textarea"
                      {...register('comments')}
                    />
                  </div>

                  <button
                    type="submit"
                    className="veda-enquire-btn"
                    style={{ width: '100%', height: '42px', fontSize: '14px', background: '#dc2626' }}
                    disabled={isSubmittingEnquiry}
                  >
                    {isSubmittingEnquiry ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                        <Loader2 size={16} className="veda-spinner" />
                        Submitting...
                      </span>
                    ) : (
                      'Submit Enquiry'
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
