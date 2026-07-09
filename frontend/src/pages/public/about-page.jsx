import { Compass, Users, Star, Target, Shield, Heart, Phone, Mail } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import '@/styles/about-page.css';

const teamMembers = [
  {
    name: 'Rajesh Veda',
    role: 'Founder & MD',
    subrole: 'Vision & Strategy',
    initials: 'RV',
    color: '#e0eafc',
    textColor: '#1a56db',
    phone: '+91 9936100221',
    email: 'rajesh@vedatravels.org'
  },
  {
    name: 'Meera Nair',
    role: 'Operations Head',
    subrole: 'Pilgrimage Logistics',
    initials: 'MN',
    color: '#f0fdf4',
    textColor: '#166534',
    phone: '+91 8934011111',
    email: 'meera@vedatravels.org'
  },
  {
    name: 'Amit Sharma',
    role: 'Lead Consultant',
    subrole: 'Customized Itineraries',
    initials: 'AS',
    color: '#fff7ed',
    textColor: '#ea580c',
    phone: '+91 9876543210',
    email: 'amit@vedatravels.org'
  },
  {
    name: 'Priya Patel',
    role: 'Customer Care',
    subrole: 'Travel Relations Manager',
    initials: 'PP',
    color: '#fdf2f8',
    textColor: '#db2777',
    phone: '+91 9988776655',
    email: 'priya@vedatravels.org'
  }
];

export function PublicAboutPage() {
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const displayTeam = uiSettings?.teamMembers || teamMembers;
  return (
    <div className="about-container">
      {/* 1. Hero Banner */}
      <section className="about-hero">
        <img
          src="/images/tropical_beach.png"
          alt="Veda Travels Hero"
          className="about-hero-bg"
        />
        <div className="about-hero-content">
          <h1 className="about-hero-title">Creating Unforgettable Journeys</h1>
          <p className="about-hero-subtitle">
            Welcome to Veda Travels. We connect travellers to their spiritual roots and leisure destinations across India.
          </p>
        </div>
      </section>

      {/* 2. Company Info Section */}
      <section className="about-section about-grid" id="info">
        <div className="about-text-content">
          <h2>Our Story</h2>
          <p>
            Established with a vision to redefine pilgrimage and leisure tourism, Veda Travels has been a trusted companion for over a decade. We specialize in curating experiences that blend spiritual devotion with comfort and safety.
          </p>
          <p>
            From the sacred temples of Varanasi and the majestic valleys of Kashmir to the serene backwaters of Kerala, our mission is to offer handcrafted itineraries that match the unique aspirations of every traveller. We handle all logistics, flights, guides, and accommodation.
          </p>
        </div>
        <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', height: '320px', boxShadow: '0 10px 30px rgba(0,0,0,0.06)' }}>
          <img
            src="/images/kashi_ghats.png"
            alt="Varanasi Ghats"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>
      </section>

      {/* 3. Core Values */}
      <section className="about-section">
        <div className="team-header">
          <h2>Why Choose veda Travels?</h2>
          <p>Our core values guide every itinerary we design and every service we offer.</p>
        </div>
        <div className="values-grid">
          <div className="value-card">
            <div className="value-icon">
              <Compass size={24} />
            </div>
            <h3>Custom Itineraries</h3>
            <p>We tailor every trip around your duration, budget, and travel interests for a completely personalized plan.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <Shield size={24} />
            </div>
            <h3>Trust & Safety</h3>
            <p>Enjoy complete peace of mind with vetted guides, premium vehicles, and dedicated 24/7 support.</p>
          </div>
          <div className="value-card">
            <div className="value-icon">
              <Star size={24} />
            </div>
            <h3>Quality Standards</h3>
            <p>We partner with premier hotels and operators to provide luxury experiences at unbeatable rates.</p>
          </div>
        </div>
      </section>

      {/* 4. Meet Our Team Section */}
      <section className="about-section" id="team">
        <div className="team-header">
          <h2>Meet Our Team</h2>
          <p>Our experienced professionals work tirelessly to design your dream vacations.</p>
        </div>

        <div className="team-grid">
          {displayTeam.map((member, idx) => (
            <div key={idx} className="team-card">
              {/* Circular Avatar */}
              <div className="team-avatar-wrapper">
                <div
                  className="team-avatar"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '28px',
                    fontWeight: 800,
                    background: member.color,
                    color: member.textColor
                  }}
                >
                  {member.initials}
                </div>
              </div>

              {/* Role badge */}
              <span className="team-role-badge">{member.role}</span>

              {/* Name */}
              <h3 className="team-name">{member.name}</h3>

              {/* Secondary role */}
              <p className="team-subrole" style={{ marginBottom: '12px' }}>{member.subrole}</p>

              {/* Phone & Email contacts */}
              <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #f1f5f9', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', color: '#64748b' }}>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Phone size={12} style={{ color: '#166534' }} /> {member.phone}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                  <Mail size={12} style={{ color: '#166534' }} />
                  <a href={`mailto:${member.email}`} style={{ color: '#64748b', textDecoration: 'none' }} onMouseEnter={e => e.target.style.color = '#166534'} onMouseLeave={e => e.target.style.color = '#64748b'}>
                    {member.email}
                  </a>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
