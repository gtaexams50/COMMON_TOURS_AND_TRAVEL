import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import '@/styles/transport-page.css';

const fallbackFleet = [
  {
    title: '26 seaters Tempo Traveller',
    description: "Experience comfortable group travel with Veda Travels' 26-seater Tempo Traveller. Ideal for family trips, corporate outings, or group tours, it offers spacious seating, air-conditioning, and a smooth ride for a memorable journey.",
    features: [
      'Comfortable 2×2 Pushback Seats',
      'Dual-Zone AC Climate Control',
      'Ample Luggage Boot Space',
      'Advanced LCD TV & Stereo System'
    ],
    images: ['/images/tempo_interior.png', '/images/tempo_exterior.png']
  },
  {
    title: '17 seaters Luxury Tempo Traveller',
    description: 'For medium-sized tourist groups or combined pilgrim families, our 17-seater Tempo Traveller offers supreme comfort, high roofs for easy movement, and full climate cooling. Perfect for regional tours like Varanasi to Ayodhya, Prayagraj, and Bodhgaya.',
    features: [
      'Luxury 1×1 and 2×1 Reclining Seats',
      'Charging Ports for Mobile Devices',
      'Professional Driver with Tour Experience',
      'LED Ambient Night Lights'
    ],
    images: ['/images/tempo_exterior.png', '/images/tempo_interior.png']
  },
  {
    title: 'Premium SUV & MUV (Toyota Innova Crysta / Fortuner)',
    description: 'Travel with class in our top-of-the-line SUV fleet. Ideal for VIP pick-ups, business meetings, luxury family getaways, and private city tours. Equipped with premium suspension, safety airbags, and luxurious leather interiors.',
    features: [
      'Comfortable Seating (6 to 7 Pax)',
      'Premium Leather Captain Seats',
      'Top Safety Airbags and ABS System',
      'Wi-Fi and Bluetooth Entertainment'
    ],
    images: ['/images/sedan.png', '/images/suv.png']
  }
];

export function PublicTransportPage() {
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const displayFleet = uiSettings?.transportFleet || fallbackFleet;

  return (
    <div className="veda-transport-page">
      {/* Breadcrumbs */}
      <div className="veda-transport-breadcrumbs">
        <Link to="/">Home</Link> &nbsp;/&nbsp; <span>Tempo Traveller in our company</span>
      </div>

      <h1 className="veda-transport-title-main">Tempo Traveller & Fleet in our company</h1>

      {/* Dynamic Vehicles List */}
      {displayFleet.map((fleet, fIdx) => (
        <section key={fIdx} className="veda-vehicle-section">
          <h2 className="veda-vehicle-title">{fleet.title}</h2>
          <p className="veda-vehicle-desc">{fleet.description}</p>
          <div className="veda-vehicle-grid-imgs">
            {fleet.images?.map((img, iIdx) => (
              <div key={iIdx} className="veda-vehicle-img-box">
                <img src={img} alt={`${fleet.title} View ${iIdx + 1}`} />
              </div>
            ))}
          </div>
          <div className="veda-vehicle-features">
            {fleet.features?.map((feat, ftIdx) => (
              <div key={ftIdx} className="veda-feature-item">
                <div className="veda-feature-icon-dot" />
                {feat}
              </div>
            ))}
          </div>
        </section>
      ))}

      {/* Book now CTA */}
      <section className="veda-fleet-cta">
        <h3>Need to book group transport or cab services?</h3>
        <p>Contact our support desk to get customized transport logs, driver allowances, and exact km rates.</p>
        <button
          className="veda-fleet-cta-btn"
          onClick={() => window.location.href = '/contact'}
        >
          Enquire Now
        </button>
      </section>
    </div>
  );
}
