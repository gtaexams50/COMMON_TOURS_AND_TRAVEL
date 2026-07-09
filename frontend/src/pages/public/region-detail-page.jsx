import { useParams, useNavigate, Link } from 'react-router-dom';
import { usePackages } from '@/features/package/hooks/use-packages';
import { MapPin, Calendar, Clock, ArrowRight, Info, Compass } from 'lucide-react';
import { getPackageFallbackImage } from '@/lib/utils';

const regionData = {
  'north-india': {
    title: 'North India',
    subtitle: 'Kashmir Valley, Himachal Hills & Sacred Varanasi',
    description: 'Explore the majestic Himalayan heights, pristine lakes, and the spiritual heartland of India. North India offers an unforgettable blend of snow-clad mountains, historic empires, and the divine Ganges River.',
    heroImage: '/images/kashmir_dal_lake.png',
    places: [
      { name: 'Kashmir Valley (Srinagar & Gulmarg)', desc: 'Famous for its houseboats, snow valleys in Gulmarg, and serene Shikara rides on Dal Lake.' },
      { name: 'Shimla & Manali Hills', desc: 'Stunning hill stations with pine-forested valleys, mall roads, and paragliding adventure spots.' },
      { name: 'Varanasi (Kashi)', desc: 'The spiritual capital of India, sacred Ganga Aarti ceremonies, and ancient Shiva temples.' },
      { name: 'Char Dham Shrines', desc: 'The holy pilgrimage sites of Badrinath, Kedarnath, Gangotri, and Yamunotri nestled in Uttarakhand.' }
    ],
    photos: [
      '/images/kashi_ghats.png',
      '/images/gulmarg_snow.png',
      '/images/north_india_nature.png',
      '/images/ayodhya.png'
    ],
    searchKeywords: ['kashmir', 'himachal', 'manali', 'varanasi', 'kashi', 'chandigarh', 'chd', 'meghalaya', 'shillong']
  },
  'south-india': {
    title: 'South India',
    subtitle: 'Kerala Backwaters, Tirupati Hill Temples & Ooty Estates',
    description: 'Bask in the tropical beauty of palm-fringed coastlines, pristine tea estates, and ancient Dravidian temple architecture representing centuries of spiritual legacy.',
    heroImage: '/images/south_india_nature.png',
    places: [
      { name: 'Kerala Backwaters & Munnar Hills', desc: 'Glide through houseboats in Alleppey, and explore mist-covered tea plantations of Munnar.' },
      { name: 'Tirupati Venkateswara Balaji', desc: 'Seek blessings at the world-renowned sacred hill shrine of Lord Venkateswara.' },
      { name: 'Ooty Hills & Botanical Gardens', desc: 'Charming colonial hill stations with botanical gardens, quiet lakes, and cool mountain air.' }
    ],
    photos: [
      '/images/tropical_beach.png',
      '/images/ooty_tea.png',
      '/images/green_bungalow.png',
      '/images/south_india_nature.png'
    ],
    searchKeywords: ['kerala', 'tirupati', 'ooty', 'south']
  },
  'west-india': {
    title: 'West India',
    subtitle: 'Goa Coastlines, Royal Rajasthan & Heritage Gujarat',
    description: 'From sandy beaches and historical Portuguese churches to the golden desert forts of Kings, West India is a vibrant canvas of colors, legacy, and celebration.',
    heroImage: '/images/west_india_nature.png',
    places: [
      { name: 'Goa Beaches & Heritage Churches', desc: 'Relax on pristine sandy beaches, try thrilling water sports, and explore old historical chapels.' },
      { name: 'Jaipur & Udaipur Royal Palaces', desc: 'Experience the regal palaces, ancient fortresses, and gorgeous lake resorts of royal Rajasthan.' },
      { name: 'Rann of Kutch Salt Desert', desc: 'Marvel at the endless white salt desert and rich cultural heritage of Gujarat.' }
    ],
    photos: [
      '/images/goa_beach_sunset.png',
      '/images/rajasthan_fort.png',
      '/images/west_india_nature.png',
      '/images/tropical_beach.png'
    ],
    searchKeywords: ['goa', 'rajasthan', 'gujarat', 'west']
  },
  'east-india': {
    title: 'East & North-East India',
    subtitle: 'Meghalaya Hills, Assam Valleys & Sikkim Monasteries',
    description: 'Immerse yourself in the unexplored paradise of living root bridges, tea gardens, high waterfalls, and Buddhist monasteries perched on scenic mountain ledges.',
    heroImage: '/images/east_india_nature.png',
    places: [
      { name: 'Shillong & Cherrapunji Hills', desc: 'The wettest place on earth, famous for double-decker living root bridges and spectacular canyon waterfalls.' },
      { name: 'Sikkim & Gangtok Valleys', desc: 'Explore high-altitude lakes, monasteries, and stunning views of Mount Kanchenjunga.' },
      { name: 'Kaziranga Elephant Sanctuary', desc: 'Home to the famous endangered one-horned rhinoceros and vast forest sanctuaries.' }
    ],
    photos: [
      '/images/green_bungalow.png',
      '/images/sikkim_monastery.png',
      '/images/east_india_nature.png',
      '/images/north_india_nature.png'
    ],
    searchKeywords: ['meghalaya', 'shillong', 'assam', 'guwahati', 'sikkim', 'east']
  }
};

export function PublicRegionDetailPage() {
  const { regionId } = useParams();
  const navigate = useNavigate();
  const region = regionData[regionId] || regionData['north-india'];

  // Fetch published packages for slider
  const { data: packagesData, isLoading } = usePackages({ status: 'PUBLISHED' });
  const allPackages = packagesData?.packages || [];

  // Filter packages that match any keyword for this region
  const filtered = allPackages.filter(pkg => {
    const nameLower = pkg.name?.toLowerCase() || '';
    const categoryLower = pkg.category?.toLowerCase() || '';
    return region.searchKeywords.some(keyword => 
      nameLower.includes(keyword) || categoryLower.includes(keyword)
    );
  });

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
      
      {/* 1. Hero Banner */}
      <section style={{ 
        position: 'relative', 
        borderRadius: '24px', 
        overflow: 'hidden', 
        height: '340px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        textAlign: 'center', 
        color: '#fff',
        marginBottom: '48px'
      }}>
        <img 
          src={region.heroImage} 
          alt={region.title} 
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.55)' }} 
        />
        <div style={{ position: 'relative', zIndex: 10, maxWidth: '800px', padding: '0 20px' }}>
          <span style={{ fontSize: '12px', fontWeight: 800, background: '#166534', color: '#fff', padding: '6px 16px', borderRadius: '99px', textTransform: 'uppercase', letterSpacing: '1px' }}>Destinations</span>
          <h1 style={{ fontSize: '42px', fontWeight: 800, margin: '16px 0 8px' }}>{region.title}</h1>
          <p style={{ fontSize: '18px', opacity: 0.95, margin: 0 }}>{region.subtitle}</p>
        </div>
      </section>

      {/* 2. Description & Highlight Places Grid */}
      <section style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '48px', marginBottom: '56px' }}>
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#166534', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
            About The Region
          </h2>
          <p style={{ fontSize: '16px', color: '#475569', lineHeight: 1.7, margin: '0 0 24px' }}>
            {region.description}
          </p>

          <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#166534', marginBottom: '16px' }}>What You Can Visit</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {region.places.map((place, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <div style={{ background: '#f0fdf4', padding: '6px', borderRadius: '50%', color: '#166534', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Info size={16} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '15px', fontWeight: 700, color: '#1e293b' }}>{place.name}</h4>
                  <p style={{ margin: 0, fontSize: '13px', color: '#64748b', lineHeight: 1.5 }}>{place.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Photos grid */}
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#166534', marginBottom: '16px', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px' }}>
            Photos
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            {region.photos.map((src, idx) => (
              <div key={idx} style={{ borderRadius: '12px', overflow: 'hidden', aspectRatio: '4/3', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.01)' }}>
                <img src={src} alt="Tour snapshot" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }} onMouseEnter={e => e.target.style.transform = 'scale(1.05)'} onMouseLeave={e => e.target.style.transform = 'none'} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Horizontal Slider / Carousel of Package Cards */}
      <section style={{ borderTop: '1px solid #e2e8f0', paddingTop: '48px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#166534', margin: 0 }}>Available Packages</h2>
            <p style={{ color: '#64748b', margin: '4px 0 0', fontSize: '14px' }}>Handcrafted package options available for {region.title}</p>
          </div>
        </div>

        {isLoading ? (
          <div style={{ display: 'flex', gap: '20px' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ flex: '0 0 280px', height: '260px', background: '#f1f5f9', borderRadius: '16px', animation: 'pulse 2s infinite' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '48px', border: '1.5px dashed #cbd5e1', borderRadius: '16px', textAlign: 'center', background: '#f8fafc' }}>
            <Compass size={32} style={{ color: '#94a3b8', margin: '0 auto 12px' }} />
            <h4 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700, color: '#475569' }}>No Direct Fixed Tours Found</h4>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px' }}>Don't worry, we can design a customized package for {region.title} just for you.</p>
            <Link to="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '14px', fontWeight: 700, color: '#fff', background: '#166534', padding: '10px 20px', borderRadius: '8px', textDecoration: 'none' }}>
              Enquire Custom Trip <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="packages-slider-scroll" style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '16px', scrollbarWidth: 'thin' }}>
            {filtered.map(pkg => (
              <div 
                key={pkg._id} 
                style={{ 
                  flex: '0 0 280px', 
                  background: '#fff', 
                  border: '1px solid #cbd5e1', 
                  borderRadius: '16px', 
                  overflow: 'hidden', 
                  boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
                  cursor: 'pointer',
                  transition: 'transform 0.25s ease, box-shadow 0.25s ease'
                }}
                onClick={() => navigate(`/packages/${pkg.slug}`)}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = '0 12px 25px rgba(0,0,0,0.08)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.02)';
                }}
              >
                <div style={{ height: '170px', overflow: 'hidden', background: '#f1f5f9', position: 'relative' }}>
                  <img src={getPackageFallbackImage(pkg)} alt={pkg.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span style={{ position: 'absolute', top: '12px', left: '12px', fontSize: '10px', fontWeight: 800, color: '#fff', background: '#166534', padding: '4px 10px', borderRadius: '99px' }}>FIXED TOUR</span>
                  {pkg.dealDiscount && (
                    <span 
                      style={{ 
                        position: 'absolute', 
                        top: '12px', 
                        right: '12px', 
                        fontSize: '10px', 
                        fontWeight: 800, 
                        color: '#fff', 
                        background: '#dc2626', 
                        padding: '4px 10px', 
                        borderRadius: '6px',
                        textTransform: 'uppercase',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      {pkg.dealDiscount}
                    </span>
                  )}
                </div>
                <div style={{ padding: '20px' }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b', minHeight: '44px', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{pkg.name}</h4>
                  <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                    <Clock size={12} style={{ color: '#166534' }} /> {pkg.duration?.nights} Nights / {pkg.duration?.days} Days
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '14px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#166534' }}>Price On Request</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#fff', background: '#166534', padding: '6px 12px', borderRadius: '99px' }}>View Detail</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
