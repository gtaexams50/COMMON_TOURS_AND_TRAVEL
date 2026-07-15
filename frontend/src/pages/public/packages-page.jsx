import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { usePackages } from '@/features/package/hooks/use-packages';
import { leadApi } from '@/features/lead/api/lead.api';
import { Search, Compass, MapPin, Loader2, ArrowLeft, CheckCircle2, Hotel, Utensils, Car } from 'lucide-react';
import { toast } from 'sonner';
import { getPackageFallbackImage } from '@/lib/utils';
import '@/styles/packages-page.css';

const categoriesList = [
  { value: 'All Themes', label: 'All Themes' },
  { value: 'Religious Tours', label: 'Religious Tours' },
  { value: 'Family Tours', label: 'Family Tours' },
  { value: 'Honeymoon Tours', label: 'Honeymoon Packages' },
  { value: 'Adventure Tours', label: 'Adventure Tours' },
  { value: 'Char Dham Tour Package', label: 'Char Dham Tour Package' },
  { value: 'Pind Daan Tour Packages', label: 'Pind Daan Tour Packages' },
  { value: 'Varanasi', label: 'Varanasi Tour' },
  { value: 'Kumbh', label: 'Kumbh Packages' },
];

const packageTypes = [
  { value: 'Group Tour', label: 'Group Tour' },
  { value: 'Fixed Tour', label: 'Fixed Tour' },
  { value: 'Open Tour', label: 'Open Tour' },
];

const locationsList = [
  { value: 'Varanasi', label: 'Varanasi' },
  { value: 'Rishikesh', label: 'Rishikesh' },
  { value: 'Haridwar', label: 'Haridwar' },
  { value: 'Rajasthan', label: 'Rajasthan' },
  { value: 'Uttarakhand', label: 'Uttarakhand' },
  { value: 'Nepal', label: 'Nepal' },
];

export function PublicPackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParam = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category') || 'All Themes';
  const daysParam = searchParams.get('days') || '';

  const [search, setSearch] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [sortBy, setSortBy] = useState('price-asc');

  // Lead modal state
  const [selectedPkgForEnquiry, setSelectedPkgForEnquiry] = useState(null);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);
  const [inlineSuccess, setInlineSuccess] = useState(false);

  // Reset success state when a new search query is submitted
  useEffect(() => {
    setInlineSuccess(false);
  }, [searchParam]);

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

  // Pre-fill duration of stay in the inline form if days range is selected
  useEffect(() => {
    if (daysParam) {
      const parts = daysParam.split('-');
      const defaultDays = parts.length > 1 ? parts[1] : parts[0] || '';
      reset(prev => ({
        ...prev,
        durationOfStay: defaultDays,
      }));
    }
  }, [daysParam, reset]);

  // Sync URL search parameters back to search & selectedCategory state when changed
  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  const getBackendCategory = (cat) => {
    if (!cat || cat === 'All Themes') return undefined;
    const lower = cat.toLowerCase();
    if (
      lower.includes('religious') ||
      lower.includes('varanasi') ||
      lower.includes('kashi') ||
      lower.includes('pind') ||
      lower.includes('char') ||
      lower.includes('dham') ||
      lower.includes('temple') ||
      lower.includes('buddhism') ||
      lower.includes('shirdi')
    ) {
      return 'Religious Tours';
    }
    if (lower.includes('honeymoon')) return 'Honeymoon Tours';
    if (lower.includes('family')) return 'Family Tours';
    if (lower.includes('adventure')) return 'Adventure Tours';
    if (lower.includes('hill') || lower.includes('station')) return 'Hill Stations';
    if (lower.includes('beach')) return 'Beach Holidays';
    if (lower.includes('wildlife')) return 'Wildlife Tours';
    if (lower.includes('custom')) return 'Custom Tours';
    return cat;
  };

  const getQueryParams = () => {
    let category = undefined;
    let search = searchParam || undefined;

    if (categoryParam && categoryParam !== 'All Themes') {
      const lower = categoryParam.toLowerCase();
      if (lower === 'goa') {
        category = 'Beach Holidays';
        search = 'Goa';
      } else if (lower === 'kerala') {
        category = 'Family Tours';
        search = 'Kerala';
      } else if (lower === 'tirupati') {
        category = 'Religious Tours';
        search = 'Tirupati';
      } else if (lower === 'kashmir') {
        category = 'Honeymoon Tours';
        search = 'Kashmir';
      } else if (lower === 'himachal') {
        category = 'Hill Stations';
        search = 'Himachal';
      } else if (lower === 'meghalaya') {
        category = 'Hill Stations';
        search = 'Meghalaya';
      } else {
        category = getBackendCategory(categoryParam);
      }
    }

    return { category, search };
  };

  const queryParams = getQueryParams();

  const { data, isLoading } = usePackages({
    search: queryParams.search,
    category: queryParams.category,
  });

  const rawPackages = data?.packages || [];

  // Filter package templates on client side based on extra sidebar filters
  const filteredPackages = rawPackages.filter((pkg) => {
    // Duration days filter
    if (daysParam) {
      const [minDays, maxDays] = daysParam.split('-').map(Number);
      const pkgDays = Number(pkg.duration?.days) || 0;
      if (pkgDays < minDays || pkgDays > maxDays) {
        return false;
      }
    }

    // Package type filter (simulated using metadata / name / duration)
    if (selectedTypes.length > 0) {
      // For demo / simulation purposes, we match category or name keywords
      const isMatch = selectedTypes.some(type =>
        pkg.category?.toLowerCase().includes(type.toLowerCase()) ||
        pkg.name?.toLowerCase().includes(type.toLowerCase()) ||
        type === 'Fixed Tour' // Show fixed packages by default
      );
      if (!isMatch) return false;
    }

    // Location filter
    if (selectedLocations.length > 0) {
      const locationMatch = selectedLocations.some(loc =>
        pkg.startingLocation?.toLowerCase().includes(loc.toLowerCase()) ||
        pkg.endingLocation?.toLowerCase().includes(loc.toLowerCase()) ||
        pkg.name?.toLowerCase().includes(loc.toLowerCase())
      );
      if (!locationMatch) return false;
    }

    return true;
  });

  const handleApplySearch = (e) => {
    e.preventDefault();
    const newParams = {};
    if (search.trim()) newParams.search = search.trim();
    if (selectedCategory && selectedCategory !== 'All Themes') newParams.category = selectedCategory;
    setSearchParams(newParams);
  };

  const handleCategoryCheckboxChange = (catVal) => {
    const nextCat = selectedCategory === catVal ? 'All Themes' : catVal;
    setSelectedCategory(nextCat);
    const newParams = {};
    if (search.trim()) newParams.search = search.trim();
    if (nextCat !== 'All Themes') newParams.category = nextCat;
    setSearchParams(newParams);
  };

  const handleTypeChange = (typeVal) => {
    if (selectedTypes.includes(typeVal)) {
      setSelectedTypes(selectedTypes.filter(t => t !== typeVal));
    } else {
      setSelectedTypes([...selectedTypes, typeVal]);
    }
  };

  const handleLocationChange = (locVal) => {
    if (selectedLocations.includes(locVal)) {
      setSelectedLocations(selectedLocations.filter(l => l !== locVal));
    } else {
      setSelectedLocations([...selectedLocations, locVal]);
    }
  };

  const onSubmitEnquiry = async (data) => {
    setIsSubmittingEnquiry(true);
    const payload = {
      name: data.name,
      phone: `${data.countryCode} ${data.phone}`,
      email: data.email || undefined,
      destination: selectedPkgForEnquiry.startingLocation + ' to ' + selectedPkgForEnquiry.endingLocation,
      numberOfAdults: Number(data.numberOfPax),
      numberOfChildren: 0,
      numberOfDays: Number(data.durationOfStay) || selectedPkgForEnquiry.duration?.days || 2,
      referralNo: data.referralNo || undefined,
      notes: `Interested in Package: ${selectedPkgForEnquiry.name}
Travel Date: ${data.travelDate}
Zip Code: ${data.zipCode}
Duration: ${data.durationOfStay} days
Need Flight: ${data.needFlight}
Travelled with us before: ${data.travelledBefore}
Comments: ${data.comments}`,
    };

    try {
      await leadApi.create(payload);
      setEnquirySuccess(true);
      reset();
      toast.success('Your enquiry has been successfully received!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  const onSubmitInlineEnquiry = async (formData) => {
    setIsSubmittingEnquiry(true);
    const payload = {
      name: formData.name,
      phone: `${formData.countryCode} ${formData.phone}`,
      email: formData.email || undefined,
      destination: searchParam || 'Customized Trip',
      numberOfAdults: Number(formData.numberOfPax),
      numberOfChildren: 0,
      numberOfDays: Number(formData.durationOfStay) || 7,
      referralNo: formData.referralNo || undefined,
      notes: `Interested in customized trip search for: ${searchParam || 'Customized Trip'}
Travel Date: formData.travelDate
Zip Code: formData.zipCode
Duration: formData.durationOfStay days
Need Flight: formData.needFlight
Travelled with us before: formData.travelledBefore
Comments: formData.comments`,
    };

    try {
      await leadApi.create(payload);
      setInlineSuccess(true);
      reset();
      toast.success('Your customized trip enquiry has been successfully received!');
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
    <div className="veda-packages-container">
      {/* Sidebar Filters */}
      <aside className="veda-sidebar">
        <div className="veda-sidebar-header">
          <h2 className="veda-sidebar-title">Filter</h2>
        </div>

        {/* Search Input in Sidebar */}
        <div className="veda-filter-section">
          <label className="veda-filter-label">Search</label>
          <form onSubmit={handleApplySearch} style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              className="veda-modal-input"
              placeholder="Where to go..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ height: '36px' }}
            />
            <button type="submit" className="veda-enquire-btn" style={{ width: 'auto', padding: '0 12px', height: '36px' }}>
              Go
            </button>
          </form>
        </div>

        {/* Package Type Section */}
        <div className="veda-filter-section">
          <span className="veda-filter-label">Package Type</span>
          <div className="veda-checkbox-group">
            {packageTypes.map(t => (
              <label key={t.value} className="veda-checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedTypes.includes(t.value)}
                  onChange={() => handleTypeChange(t.value)}
                />
                {t.label}
              </label>
            ))}
          </div>
        </div>

        {/* Categories Section */}
        <div className="veda-filter-section">
          <span className="veda-filter-label">Categories</span>
          <div className="veda-checkbox-group">
            {categoriesList.filter(c => c.value !== 'All Themes').map(c => (
              <label key={c.value} className="veda-checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedCategory === c.value}
                  onChange={() => handleCategoryCheckboxChange(c.value)}
                />
                {c.label}
              </label>
            ))}
          </div>
        </div>

        {/* Location Wise Section */}
        <div className="veda-filter-section">
          <span className="veda-filter-label">Location Wise</span>
          <div className="veda-checkbox-group">
            {locationsList.map(l => (
              <label key={l.value} className="veda-checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedLocations.includes(l.value)}
                  onChange={() => handleLocationChange(l.value)}
                />
                {l.label}
              </label>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="veda-results-area">
        <div className="veda-results-header">
          <h1 className="veda-results-title" style={{ margin: 0 }}>
            {searchParam ? searchParam : (selectedCategory === 'All Themes' ? 'All Packages' : selectedCategory)}
          </h1>
          <p className="veda-results-count" style={{ margin: 0 }}>
            Showing {filteredPackages.length} Packages For You
          </p>
        </div>

        {/* Results grid */}
        {isLoading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} style={{ height: '160px', background: '#f1f5f9', borderRadius: '8px', animation: 'pulse 2s infinite' }} />
            ))}
          </div>
        ) : filteredPackages.length === 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '680px', margin: '0 auto' }}>
            {/* Enquiry Header Banner */}
            <div style={{ padding: '24px', border: '1px dashed #166534', borderRadius: '12px', background: '#f0fdf4', textAlign: 'center' }}>
              <Compass size={36} style={{ margin: '0 auto 12px', color: '#166534' }} />
              <p style={{ fontWeight: 700, fontSize: '18px', color: '#1e293b', marginBottom: '6px' }}>
                {daysParam
                  ? `Selected ${daysParam} days trip doesn't exist`
                  : `Enquiry Trip for "${searchParam || 'Customized Trip'}"`
                }
              </p>
              <p style={{ fontSize: '14px', color: '#475569' }}>
                {daysParam
                  ? "Don't worry we will make customized for You connect us"
                  : "We will make customized trip for you. Provide details we will connect with you."
                }
              </p>
            </div>

            {/* Embedded inline form */}
            <div style={{ padding: '28px', border: '1px solid #e2e8f0', borderRadius: '16px', background: '#fff', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
              {inlineSuccess ? (
                <div style={{ textAlign: 'center', padding: '24px' }}>
                  <CheckCircle2 size={48} color="#166534" style={{ margin: '0 auto 16px' }} />
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: '#1e293b' }}>Enquiry Submitted!</h3>
                  <p style={{ fontSize: '14px', color: '#64748b' }}>
                    Thank you. Our travel expert will call you shortly to share your customized itinerary.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmitInlineEnquiry)} className="veda-modal-form" style={{ margin: 0, padding: 0 }}>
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

                  <button
                    type="submit"
                    className="veda-enquire-btn"
                    style={{ width: '100%', height: '42px', fontSize: '14px', background: '#166534' }}
                    disabled={isSubmittingEnquiry}
                  >
                    {isSubmittingEnquiry ? 'Submitting...' : 'Submit customized trip enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {filteredPackages.map((pkg) => (
              <article key={pkg._id} className="veda-package-list-card">
                {/* Image */}
                <div className="veda-card-img-wrapper" style={{ position: 'relative' }}>
                  <img
                    src={getPackageFallbackImage(pkg)}
                    alt={pkg.name}
                  />
                  <span className="veda-fixed-badge">FIXED PACKAGE</span>
                  {pkg.dealDiscount && (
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
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                        zIndex: 10
                      }}
                    >
                      {pkg.dealDiscount}
                    </span>
                  )}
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
                  <div className="veda-price-box">
                    Price On Request
                  </div>
                  <button
                    className="veda-enquire-btn"
                    onClick={() => setSelectedPkgForEnquiry(pkg)}
                  >
                    Enquire Now
                  </button>
                </div>
              </article>
            ))}
            {/* Custom banner at the bottom of list */}
            <div style={{
              marginTop: '16px',
              padding: '24px',
              border: '1.5px dashed #166534',
              borderRadius: '16px',
              background: '#f0fdf4',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '16px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)'
            }}>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '16px', color: '#1e293b', marginBottom: '4px' }}>
                  Not found your destination trip?
                </h4>
                <p style={{ fontSize: '13px', color: '#475569' }}>
                  We will make for You. Provide details, we will connect with you.
                </p>
              </div>
              <Link
                to="/contact"
                className="veda-enquire-btn"
                style={{ width: 'auto', padding: '10px 24px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', background: '#166534' }}
              >
                Enquiry here
              </Link>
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
                <h2 className="veda-modal-title">Enquire This Trip</h2>
                <p className="veda-modal-subtitle">
                  {selectedPkgForEnquiry.name}
                  <span>
                    {selectedPkgForEnquiry.duration?.nights}N / {selectedPkgForEnquiry.duration?.days}D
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
                    Thank you for your interest. Our travel expert will call you shortly to plan your itinerary.
                  </p>
                  <button className="veda-enquire-btn" style={{ width: 'auto' }} onClick={handleCloseEnquiry}>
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

                  <div className="veda-modal-group">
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
                    disabled={isSubmittingEnquiry}
                    className="veda-modal-submit-btn"
                  >
                    {isSubmittingEnquiry ? (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Loader2 size={16} className="veda-spinner" />
                        Submitting...
                      </span>
                    ) : (
                      'Submit'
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
