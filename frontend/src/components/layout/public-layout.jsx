import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Phone, Mail, MapPin, MessageSquare, Menu, X, ArrowUp, Briefcase, ChevronDown, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { usePackages } from '@/features/package/hooks/use-packages';
import { Button } from '@/components/ui/button';
import '@/styles/public-layout.css';

export function PublicLayout() {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [daysOpen, setDaysOpen] = useState(false);
  const [monthOpen, setMonthOpen] = useState(false);
  const [selectedDays, setSelectedDays] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [searchVal, setSearchVal] = useState('');

  const navigate = useNavigate();

  // Load published packages for live auto-suggestions
  const { data: packagesData } = usePackages({ status: 'PUBLISHED' });
  const allPackages = packagesData?.packages || [];
  // Fetch dynamic UI configuration settings
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const phoneStr = uiSettings?.phoneNumbers || '+91 9936100221 | 8934011111';
  const emailStr = uiSettings?.emailAddress || 'gm@vedatravels.org';
  const headOfficeStr = uiSettings?.headOffice || '123/A xxxxx Road Colony,\nNear xxxxx Land Mark,\nxxxxx City, 111111,\nxxxxx State, India';
  const branchOfficeStr = uiSettings?.branchOffice || 'xxxxx Agency, Sector xxxxx Block B,\nNear xxxxx Circle, xxxxx Town,\nxxxxx State 222222, India';
  // Filter suggestion list matching user search input
  const suggestions = searchVal.trim().length >= 2
    ? allPackages.filter(p => p.name.toLowerCase().includes(searchVal.toLowerCase()))
    : [];

  const dayOptions = ['1-4 Days', '5-8 Days', '9-15 Days', '16-30 Days'];
  const monthOptions = ['Jul 2026', 'Aug 2026', 'Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026'];
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = () => {
    const daysQuery = selectedDays ? selectedDays.replace(' Days', '') : '';
    const params = new URLSearchParams();
    if (searchVal.trim()) {
      params.set('search', searchVal.trim());
    }
    if (daysQuery) {
      params.set('days', daysQuery);
    }
    navigate(`/packages?${params.toString()}`);
  };

  const formattedPhone = '917559336716';
  const whatsappMsg = encodeURIComponent('Hello, I am interested in planning a customized trip package. Please connect with me.');

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'India Tours', to: '/packages' },
    {
      label: 'Top 10 Tours', to: '#',
      children: [
        { label: 'Golden Triangle Tour', to: '/packages' },
        { label: 'Amazing Kashi Tour', to: '/packages?category=Kashi' },
        { label: 'Kerala Backwaters & Munnar', to: '/packages?category=Kerala' },
        { label: 'Goa Sun-Kissed Beaches', to: '/packages?category=Goa' },
        { label: 'Kashmir Paradise Valleys', to: '/packages?category=Kashmir' },
        { label: 'Himachal Manali Splendors', to: '/packages?category=Himachal' },
        { label: 'Meghalaya Living Root Bridge', to: '/packages?category=Meghalaya' },
        { label: 'Char Dham Yatra', to: '/packages?category=CharDham' },
        { label: 'Tirupati veda Darshan', to: '/packages?category=Tirupati' },
        { label: 'Nepal Tour Special', to: '/packages?category=Nepal' },
      ],
    },
    {
      label: 'Destinations', to: '#',
      children: [
        { label: 'North India (Kashmir, Himachal, UP)', to: '/regions/north-india' },
        { label: 'South India (Kerala, Tirupati, Ooty)', to: '/regions/south-india' },
        { label: 'West India (Goa, Rajasthan, Gujarat)', to: '/regions/west-india' },
        { label: 'East India (Meghalaya, Sikkim)', to: '/regions/east-india' },
      ],
    },
    {
      label: 'Trip Styles', to: '#',
      children: [
        { label: 'Spiritual & Pilgrimage', to: '/packages?category=Religious' },
        { label: 'Honeymoon Specials', to: '/packages?category=Honeymoon' },
        { label: 'Family Holidays', to: '/packages?category=Family' },
        { label: 'Adventure & Trekking', to: '/packages?category=Adventure' },
      ],
    },
    {
      label: 'Travel Guide', to: '#',
      children: [
        { label: 'Transport & Fleet', to: '/transport' },
        { label: 'Gallery', to: '/gallery' },
      ],
    },
    {
      label: 'About Us', to: '/about',
      children: [
        { label: 'Company Info', to: '/about' },
        { label: 'Meet Our Team', to: '/about' },
        { label: 'Reach Us', to: '/contact' },
      ],
    },
    { label: 'Create My Trip', to: '/contact', isButton: true },
  ];

  return (
    <div className="bt-page-wrapper">
      {/* Unified Header: Logo (left, 2 rows tall) + Right column (search top, nav bottom) */}
      <div className="bt-header-unified">
        <div className="bt-header-inner">

          {/* Big Logo — spans both rows */}
          <Link to="/" className="bt-logo-big">
            <div className="bt-logo-icon-big">
              <svg width="48" height="60" viewBox="0 0 32 40" fill="none">
                <path d="M16 0C16 0 12 4 12 8C12 10 13 12 14 13L12 16H20L18 13C19 12 20 10 20 8C20 4 16 0 16 0Z" fill="#e6a33e" />
                <path d="M16 8C17.1 8 18 7.1 18 6C18 4.9 17.1 4 16 4C14.9 4 14 4.9 14 6C14 7.1 14.9 8 16 8Z" fill="#166534" />
                <rect x="14" y="16" width="4" height="20" rx="2" fill="#166534" />
                <circle cx="16" cy="40" r="2" fill="#e6a33e" />
              </svg>
            </div>
            <div className="bt-logo-text-block">
              <span className="bt-logo-name">VEDA</span>
              <span className="bt-logo-sub">TRAVELS</span>
            </div>
          </Link>

          {/* Right column: search bar (top) + nav (bottom) */}
          <div className="bt-header-right">

            {/* Top row: search bar pushed to right */}
            <div className="bt-top-row">
              <div className="bt-search-bar">
                <div className="bt-search-field bt-search-place">
                  <MapPin size={14} className="bt-search-icon" />
                  <input
                    type="text"
                    placeholder="Search for a place or package"
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSearchSubmit();
                    }}
                  />
                  {suggestions.length > 0 && (
                    <div className="bt-search-suggestions">
                      {suggestions.map((pkg) => (
                        <div
                          key={pkg._id}
                          className="bt-suggestion-item"
                          onClick={() => {
                            setSearchVal('');
                            navigate(`/packages/${pkg.slug}`);
                          }}
                        >
                          🔍 {pkg.name} ({pkg.duration?.nights}N/{pkg.duration?.days}D)
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bt-search-field bt-search-days bt-custom-dropdown" onClick={() => { setDaysOpen(o => !o); setMonthOpen(false); }}>
                  <ChevronDown size={13} className={`bt-dropdown-chevron${daysOpen ? ' bt-chevron-open' : ''}`} />
                  <span className={`bt-dropdown-label${selectedDays ? ' bt-dropdown-selected' : ''}`}>
                    {selectedDays || 'Number of days'}
                  </span>
                  {daysOpen && (
                    <div className="bt-dropdown-panel">
                      {dayOptions.map(opt => (
                        <div
                          key={opt}
                          className={`bt-dropdown-option${selectedDays === opt ? ' bt-option-active' : ''}`}
                          onClick={e => {
                            e.stopPropagation();
                            setSelectedDays(opt);
                            setDaysOpen(false);

                            // Immediately navigate to /packages with current search and new days range
                            const daysQuery = opt.replace(' Days', '');
                            const params = new URLSearchParams();
                            if (searchVal.trim()) {
                              params.set('search', searchVal.trim());
                            }
                            params.set('days', daysQuery);
                            navigate(`/packages?${params.toString()}`);
                          }}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="bt-search-field bt-search-month" style={{ cursor: 'default', paddingLeft: '20px' }}>
                  <span className="bt-dropdown-label" style={{ color: '#64748b' }}>
                    Any month
                  </span>
                </div>
                <button className="bt-search-btn" onClick={handleSearchSubmit}>
                  <Search size={18} />
                </button>
              </div>
            </div>

            {/* Bottom row: nav pushed to right */}
            <header className="bt-navbar-row">
              <nav className="bt-nav-desktop">
                {navItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="bt-nav-item"
                    onMouseEnter={() => item.children && setActiveDropdown(idx)}
                    onMouseLeave={() => setActiveDropdown(null)}
                  >
                    <Link to={item.to} className={`bt-nav-link ${location.pathname === item.to ? 'bt-nav-active' : ''} ${item.isButton ? 'bt-nav-cta-btn' : ''}`}>
                      {item.label}
                      {item.children && <ChevronDown size={12} className="bt-nav-chevron" />}
                    </Link>
                    {item.children && activeDropdown === idx && (
                      <div className="bt-dropdown">
                        {item.children.map((child, cIdx) => (
                          <Link key={cIdx} to={child.to} className="bt-dropdown-link">
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
              <div className="bt-nav-right">
                {user ? (
                  <div className="bt-auth-btns">
                    <Button asChild size="sm" className="gap-1.5" style={{ background: '#166534' }}>
                      <Link to={user.role === 'DEVELOPER' ? '/developer/dashboard' : '/dashboard'}>
                        <Briefcase className="h-3.5 w-3.5" />
                        CRM
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" onClick={logout}>Log Out</Button>
                  </div>
                ) : (
                  <Button asChild size="sm" variant="outline" className="bt-login-btn">
                    <Link to="/login">Agent Login</Link>
                  </Button>
                )}
                <button
                  className="bt-mobile-toggle"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>
              </div>
            </header>

          </div>{/* end bt-header-right */}
        </div>{/* end bt-header-inner */}
      </div>{/* end bt-header-unified */}


      {/* Mobile nav overlay */}
      {mobileMenuOpen && (
        <div className="bt-mobile-menu">
          {navItems.map((item, idx) => (
            <div key={idx}>
              <Link to={item.to} className="bt-mobile-link">{item.label}</Link>
              {item.children && (
                <div className="bt-mobile-submenu">
                  {item.children.map((child, cIdx) => (
                    <Link key={cIdx} to={child.to} className="bt-mobile-sublink">{child.label}</Link>
                  ))}
                </div>
              )}
            </div>
          ))}
          <div className="bt-mobile-actions">
            <Button
              variant="outline"
              className="w-full gap-2 justify-center"
              onClick={() => window.open(`tel:${formattedPhone}`)}
            >
              <Phone className="h-4 w-4" />
              Call Now
            </Button>
            <Button
              className="w-full gap-2 justify-center"
              style={{ background: '#25d366' }}
              onClick={() => window.open(`https://wa.me/${formattedPhone}?text=${whatsappMsg}`, '_blank')}
            >
              <MessageSquare className="h-4 w-4" />
              WhatsApp Us
            </Button>
          </div>
        </div>
      )}

      {/* Main content child views */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer - veda Travels Style */}
      <footer style={{ 
        background: '#166534', 
        color: '#e2e8f0', 
        fontSize: '13px', 
        borderTopLeftRadius: '32px', 
        borderTopRightRadius: '32px',
        boxShadow: '0 -4px 10px rgba(0,0,0,0.05)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '48px 24px 32px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Quick Links</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><Link to="/contact" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Contact Us</Link></li>
              <li><Link to="/packages" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Destinations</Link></li>
              <li><Link to="/deals" style={{ color: '#fef08a', textDecoration: 'none', transition: 'color 0.2s', fontWeight: 'bold' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#fef08a'}>Hot Deals 🔥</Link></li>
              <li><Link to="/packages?category=South" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>South Tour</Link></li>
              <li><Link to="/packages?category=Spiritual" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Spiritual Triangle</Link></li>
              <li><Link to="/packages?category=Nepal" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Nepal Tour</Link></li>
              <li><Link to="/transport" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Transport</Link></li>
              <li><Link to="/packages" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>All Packages</Link></li>
              <li><Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Terms of Service</Link></li>
              <li><Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Privacy Policy</Link></li>
              <li><Link to="/" style={{ color: '#e2e8f0', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>Refund Policy</Link></li>
            </ul>
          </div>

          {/* Follow Us */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Follow Us:</h4>
            <div style={{ display: 'flex', gap: '14px', marginBottom: '24px' }}>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" style={{ color: '#e2e8f0', fontSize: '22px', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" style={{ color: '#e2e8f0', fontSize: '22px', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
              </a>
            </div>
            <p style={{ color: '#cbd5e1', fontSize: '12px' }}>&copy; {new Date().getFullYear()} Veda Travels All Rights Reserved.</p>
          </div>

          {/* Contact Us */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Contact Us</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#e6a33e' }} />
                <div>
                  <p style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>HEAD OFFICE:</p>
                  <p style={{ lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>{headOfficeStr}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#e6a33e' }} />
                <div>
                  <p style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>BRANCH OFFICE:</p>
                  <p style={{ lineHeight: 1.6, margin: 0, whiteSpace: 'pre-line' }}>{branchOfficeStr}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Phone size={16} style={{ flexShrink: 0, color: '#fff' }} />
                <span>{phoneStr}</span>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <Mail size={16} style={{ flexShrink: 0, color: '#e6a33e' }} />
                <a href={`mailto:${emailStr}`} style={{ color: '#e2e8f0', textDecoration: 'none' }} onMouseEnter={e => e.target.style.color = '#e6a33e'} onMouseLeave={e => e.target.style.color = '#e2e8f0'}>{emailStr}</a>
              </div>
            </div>
          </div>

          {/* Pay Safely */}
          <div>
            <h4 style={{ color: '#fff', fontSize: '16px', fontWeight: 700, marginBottom: '20px' }}>Pay Safely With Us</h4>
            <p style={{ marginBottom: '16px', lineHeight: 1.6 }}>The payment is encrypted and transmitted securely with an SSL protocol.</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ background: '#fff', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: 700, color: '#1a1f71' }}>VISA</span>
              <span style={{ background: '#fff', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: 700, color: '#eb001b' }}>mastercard</span>
              <span style={{ background: '#fff', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: 700, color: '#006fcf' }}>AMEX</span>
              <span style={{ background: '#fff', borderRadius: '4px', padding: '6px 12px', fontSize: '11px', fontWeight: 700, color: '#e91e63' }}>JCB</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating CTA shortcuts */}
      <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 50, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            style={{
              width: '44px', height: '44px', borderRadius: '50%', border: 'none',
              background: '#166534', color: '#fff', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'background 0.2s'
            }}
          >
            <ArrowUp size={18} />
          </button>
        )}
        <button
          onClick={() => window.open(`https://wa.me/${formattedPhone}?text=${whatsappMsg}`, '_blank')}
          style={{
            width: '52px', height: '52px', borderRadius: '50%', border: 'none',
            background: '#25d366', color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'background 0.2s'
          }}
        >
          <Phone size={22} />
        </button>
      </div>
    </div>
  );
}
