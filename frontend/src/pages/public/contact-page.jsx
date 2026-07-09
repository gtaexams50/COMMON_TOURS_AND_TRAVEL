import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import { leadApi } from '@/features/lead/api/lead.api';
import { Phone, Mail, MapPin, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { getErrorMessage } from '@/config/api';
import '@/styles/contact-page.css';

export function PublicContactPage() {
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const headOfficeStr = uiSettings?.headOffice || '123/A xxxxx Road Colony,\nNear xxxxx Land Mark,\nxxxxx City, 111111,\nxxxxx State, India';
  const gujaratOfficeStr = uiSettings?.gujaratOffice || 'xxxxx Plaza, Near xxxxx Circle,\nAhmedabad, Gujarat 380009';
  const gujaratMapLink = uiSettings?.gujaratMapLink || 'https://maps.google.com/?q=Ahmedabad+Gujarat';
  const mapLink = uiSettings?.mapLink || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3606.0!2d83.0!3d25.3!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e2e0!2sveda+Travels!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin';
  const phoneNumbers = uiSettings?.phoneNumbers || '+91 9936100221 | 8934011111';
  const emailAddress = uiSettings?.emailAddress || 'info@vedatravels.org';
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      message: '',
      countryCode: '+91',
      referralNo: '',
    },
  });

  const onSubmitMessage = async (data) => {
    setIsSubmitting(true);
    const payload = {
      name: data.name,
      phone: `${data.countryCode} ${data.phone}`,
      email: data.email || undefined,
      destination: 'General Enquiry',
      numberOfAdults: 1,
      numberOfChildren: 0,
      numberOfDays: 1,
      referralNo: data.referralNo || undefined,
      notes: `Contact Form Message: ${data.message}`,
    };

    try {
      await leadApi.create(payload);
      setSuccess(true);
      reset();
      toast.success('Your message has been received! We will get back to you shortly.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    reset();
    setSuccess(false);
  };

  return (
    <div className="veda-contact-page">
      {/* Hero Banner - 4 Varanasi Images */}
      <section className="veda-hero-banner">
        <div className="veda-hero-grid">
          <div className="veda-hero-img">
            <img src="/images/kashi_ghats.png" alt="Varanasi Kashi Holy Ghats" />
          </div>
          <div className="veda-hero-img">
            <img src="/images/kashmir_dal_lake.png" alt="Kashmir Dal Lake Nature" />
          </div>
          <div className="veda-hero-img">
            <img src="/images/tropical_beach.png" alt="Tropical Beach Palms Coastline" />
          </div>
          <div className="veda-hero-img">
            <img src="/images/north_india_nature.png" alt="North India Mountain Forest Trails" />
          </div>
        </div>
      </section>

      {/* Contact Split Grid Section */}
      <section className="contact-split-container">
        {/* Left half: Premium Address card */}
        <div className="contact-left-half">
          <div className="veda-office-info" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <h2 className="veda-office-title" style={{ fontSize: '20px', fontWeight: 800, color: '#166534', marginBottom: '24px', borderBottom: '2.5px solid #dcfce7', paddingBottom: '12px' }}>
                Contact Information
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '12px', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>HEAD OFFICE:</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                      {headOfficeStr}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                  <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '12px', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>GUJARAT OFFICE:</h4>
                    <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5, whiteSpace: 'pre-line' }}>
                      {gujaratOfficeStr}
                    </p>
                    <a 
                      href={gujaratMapLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      style={{ display: 'inline-flex', alignItems: 'center', fontSize: '12px', color: '#166534', fontWeight: 700, marginTop: '4px', textDecoration: 'underline' }}
                    >
                      View on Google Maps &rarr;
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '12px', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>CALL US:</h4>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '13px', color: '#166534', fontWeight: 600 }}>
                      <span>{phoneNumbers}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ background: '#f0fdf4', padding: '10px', borderRadius: '12px', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>EMAIL US:</h4>
                    <a href={`mailto:${emailAddress}`} style={{ fontSize: '13px', color: '#475569', textDecoration: 'none' }} onMouseEnter={e => e.target.style.color = '#166534'} onMouseLeave={e => e.target.style.color = '#475569'}>{emailAddress}</a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right half: Form */}
        <div className="contact-right-half">
          <div className="veda-form-container">
            <div className="veda-form-header">
              <h1 className="veda-form-title">Leave us your Info</h1>
              <p className="veda-form-subtitle">and we will get back to you.</p>
            </div>

            {success ? (
              <div className="veda-success-message">
                <CheckCircle2 size={48} color="#166534" />
                <h3>Message Sent Successfully!</h3>
                <p>Our team has received your query. We will get back to you shortly.</p>
                <button
                  type="button"
                  className="veda-btn veda-btn-submit"
                  onClick={() => setSuccess(false)}
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmitMessage)} className="veda-form">
                <div className="veda-form-row">
                  <div className="veda-form-group">
                    <label htmlFor="contactName" className="veda-label">Name</label>
                    <input
                      id="contactName"
                      type="text"
                      placeholder="Name*"
                      className="veda-input"
                      required
                      {...register('name')}
                    />
                  </div>
                  <div className="veda-form-group">
                    <label htmlFor="contactPhone" className="veda-label">Phone</label>
                    <div className="veda-phone-group">
                      <select
                        className="veda-country-code"
                        {...register('countryCode')}
                      >
                        <option value="+91">+91</option>
                        <option value="+1">+1</option>
                        <option value="+44">+44</option>
                        <option value="+61">+61</option>
                        <option value="+971">+971</option>
                      </select>
                      <input
                        id="contactPhone"
                        type="tel"
                        placeholder="Phone"
                        className="veda-input veda-phone-input"
                        required
                        {...register('phone')}
                      />
                    </div>
                  </div>
                </div>

                <div className="veda-form-row">
                  <div className="veda-form-group">
                    <label htmlFor="contactEmail" className="veda-label">Email</label>
                    <input
                      id="contactEmail"
                      type="email"
                      placeholder="Email"
                      className="veda-input"
                      {...register('email')}
                    />
                  </div>
                  <div className="veda-form-group">
                    <label htmlFor="contactComment" className="veda-label">Comment</label>
                    <input
                      id="contactComment"
                      type="text"
                      placeholder="Comment"
                      className="veda-input"
                      {...register('message')}
                    />
                  </div>
                </div>

                <div className="veda-form-row">
                  <div className="veda-form-group">
                    <label htmlFor="contactReferral" className="veda-label">Referral Code (Optional)</label>
                    <input
                      id="contactReferral"
                      type="text"
                      placeholder="Referral Code (if any)"
                      className="veda-input"
                      {...register('referralNo')}
                    />
                  </div>
                </div>

                <div className="veda-form-actions">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="veda-btn veda-btn-submit"
                    style={{ background: '#166534', color: '#fff' }}
                  >
                    {isSubmitting ? (
                      <span className="veda-btn-loading">
                        <Loader2 size={16} className="veda-spinner" />
                        Sending...
                      </span>
                    ) : (
                      'Submit'
                    )}
                  </button>
                  <button
                    type="button"
                    className="veda-btn veda-btn-reset"
                    onClick={handleReset}
                  >
                    Reset
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Full Width Google Map Section */}
      <section className="contact-full-map" style={{
        maxWidth: '1200px',
        margin: '0 auto 56px',
        padding: '0 24px'
      }}>
        <div className="veda-map-wrapper" style={{
          height: '400px',
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid #cbd5e1',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)'
        }}>
          <iframe
            title="Office Location"
            src={mapLink}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  );
}
