import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import '@/styles/gallery-page.css';

const fallbackGallery = [
  '/images/kashi_ghats.png',
  '/images/kashmir_dal_lake.png',
  '/images/tropical_beach.png',
  '/images/green_bungalow.png',
  '/images/north_india_nature.png',
  '/images/sikkim_monastery_1783500554281.png'
];

export function PublicGalleryPage() {
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const displayGallery = uiSettings?.galleryImages || fallbackGallery;

  return (
    <div className="gallery-container">
      {/* Page Header */}
      <div className="gallery-header">
        <h1>Travel Gallery</h1>
        <p>
          Explore gorgeous captures from our popular pilgrim trails and scenic leisure destinations. Let these unforgettable highlights inspire your next journey with Veda Travels.
        </p>
      </div>

      {/* Gallery Grid */}
      <div className="gallery-grid">
        {displayGallery.map((img, idx) => {
          const title = img.split('/').pop().replace(/\.[^/.]+$/, "").replace(/_|-/g, " ");
          return (
            <div key={idx} className="gallery-card">
              {/* Image section */}
              <div className="gallery-img-wrapper">
                <img
                  src={img}
                  alt={title}
                  className="gallery-image"
                  onError={(e) => { e.target.src = '/deals/egypt.png'; }}
                />
                <span className="gallery-tag">Veda Snapshot</span>
              </div>

              {/* Content section */}
              <div className="gallery-info">
                <h3 className="gallery-title" style={{ textTransform: 'capitalize' }}>{title}</h3>
                <p className="gallery-desc">Capturing the pristine beauty and rich heritage of our popular travel regions.</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
