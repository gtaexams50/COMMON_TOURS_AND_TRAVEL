import { UiSetting } from '../models/ui-setting.model.js';
import { logger } from '../utils/logger.js';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';

const uploadBufferToCloudinary = (fileBuffer, folder = 'fleet') => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured) {
      return reject(new Error('Cloudinary credentials are not set in environment variables.'));
    }
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      }
    );
    uploadStream.end(fileBuffer);
  });
};

// Default static values to initialize the DB if settings don't exist
const DEFAULT_UI_SETTINGS = {
  key: 'user-ui',
  value: {
    headOffice: '123/A xxxxx Road Colony,\nNear xxxxx Land Mark,\nxxxxx City, 111111,\nxxxxx State, India',
    branchOffice: 'xxxxx Agency, Sector xxxxx Block B,\nNear xxxxx Circle, xxxxx Town,\nxxxxx State 222222, India',
    gujaratOffice: 'xxxxx Plaza, Near xxxxx Circle,\nAhmedabad, Gujarat 380009',
    gujaratMapLink: 'https://maps.google.com/?q=Ahmedabad+Gujarat',
    mapLink: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3606.0!2d83.0!3d25.3!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x398e2e0!2sveda+Travels!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
    phoneNumbers: '+91 9936100221 | 8934011111',
    emailAddress: 'gm@vedatravels.org',
    teamMembers: [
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
    ],
    transportFleet: [
      {
        title: '26 seaters Tempo Traveller',
        description: 'Experience comfortable group travel with Veda Travels\' 26-seater Tempo Traveller. Ideal for family trips, corporate outings, or group tours, it offers spacious seating, air-conditioning, and a smooth ride for a memorable journey.',
        features: [
          'Comfortable 2×2 Pushback Seats',
          'Dual-Zone AC Climate Control',
          'LED Ambient Night Lights',
          'Spacious Luggage Boot Space'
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
    ],
    galleryImages: [
      '/images/kashi_ghats.png',
      '/images/kashmir_dal_lake.png',
      '/images/north_india_nature.png',
      '/images/green_bungalow.png',
      '/images/tropical_beach.png',
      '/images/rajasthan_fort.png',
      '/images/east_india_nature.png',
      '/images/south_india_nature.png'
    ],
    regions: [
      {
        name: 'North India',
        discount: '64',
        destinations: [
          'Kashmir Paradise',
          'Himachal Pradesh',
          'Char Dham Yatra',
          'Varanasi (Kashi)',
          'Leh Ladakh',
          'Manali Hills',
          'Rishikesh',
          'Ayodhya Temple',
          'Prayagraj Pind Daan',
          'Delhi Heritage',
          'Agra Taj Mahal',
          'Shimla Escape',
          'Haridwar',
          'Dehradun',
          'Nainital Lake',
          'Kedarnath Temple',
          'Badrinath Dham',
          'Gangotri & Yamunotri',
          'Dalhousie Hills',
          'Dharamshala',
          'Spiti Valley',
          'Mussoorie',
          'Auli Skiing',
          'Jim Corbett Park',
          'Mathura & Vrindavan',
          'Amritsar Golden Temple',
          'Gulmarg Valley'
        ]
      },
      {
        name: 'South India',
        discount: '62',
        destinations: [
          'Kerala Backwaters',
          'Tirupati veda',
          'Ooty Hills',
          'Coorg Coffee Valleys',
          'Mysore Palaces',
          'Kanyakumari Sunset',
          'Rameshwaram',
          'Madurai Meenakshi',
          'Hampi Ruins',
          'Pondicherry Beaches',
          'Bengaluru City'
        ]
      },
      {
        name: 'East & North-East',
        discount: '50',
        destinations: [
          'Meghalaya Root Bridges',
          'Shillong Hills',
          'Sikkim Valleys',
          'Darjeeling Tea Gardens',
          'Gangtok Scenic',
          'Kaziranga Wildlife',
          'Puri Jagannath Temple',
          'Kolkata Culture',
          'Sundarbans Mangroves'
        ]
      },
      {
        name: 'West India',
        discount: '71',
        destinations: [
          'Goa Beaches',
          'Jaisalmer Desert Safari',
          'Jaipur Pink City',
          'Udaipur Lake Palaces',
          'Rann of Kutch',
          'Mumbai City Life',
          'Ajanta & Ellora',
          'Lonavala Hill Station'
        ]
      }
    ],
    topTours: [
      'Golden Triangle Tour',
      'Amazing Kashi Tour',
      'Kerala Backwaters & Munnar',
      'Goa Sun-Kissed Beaches',
      'Kashmir Paradise Valleys',
      'Himachal Manali Splendors',
      'Meghalaya Living Root Bridge',
      'Char Dham Yatra',
      'Tirupati veda Darshan',
      'Nepal Tour Special'
    ]
  }
};

export const getUiSettings = async (req, res) => {
  try {
    let settings = await UiSetting.findOne({ key: 'user-ui' });
    if (!settings) {
      logger.info('UI settings not found. Auto-seeding default settings...');
      settings = await UiSetting.create(DEFAULT_UI_SETTINGS);
    } else if (!settings.value.topTours || settings.value.topTours.length === 0) {
      logger.info('Auto-migrating topTours list to existing UI settings...');
      settings.value.topTours = DEFAULT_UI_SETTINGS.value.topTours;
      settings.markModified('value');
      await settings.save();
    }
    return res.status(200).json({
      success: true,
      data: settings.value,
    });
  } catch (error) {
    logger.error('Error fetching UI settings:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch UI settings',
      error: error.message,
    });
  }
};

export const updateUiSettings = async (req, res) => {
  try {
    const updatedValue = req.body;
    if (updatedValue.topTours && updatedValue.topTours.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'You can configure at most 10 places in the Top Tours list.',
      });
    }
    let settings = await UiSetting.findOne({ key: 'user-ui' });
    if (!settings) {
      settings = new UiSetting({ key: 'user-ui', value: updatedValue });
    } else {
      settings.value = { ...settings.value, ...updatedValue };
      // Force Mongoose to recognize changes in mixed fields
      settings.markModified('value');
    }

    await settings.save();
    
    return res.status(200).json({
      success: true,
      message: 'UI settings updated successfully',
      data: settings.value,
    });
  } catch (error) {
    logger.error('Error updating UI settings:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update UI settings',
      error: error.message,
    });
  }
};

export const uploadFleetImage = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload an image file' });
  }

  try {
    const url = await uploadBufferToCloudinary(req.file.buffer);
    return res.status(200).json({
      success: true,
      message: 'Image uploaded successfully to Cloudinary',
      data: { url },
    });
  } catch (error) {
    logger.error('Error uploading image to Cloudinary:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to upload to Cloudinary: ${error.message}`,
    });
  }
};

export const deleteFleetImage = async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ success: false, message: 'Image URL is required' });
  }

  try {
    // Check if it's a Cloudinary URL or local static URL
    if (url.startsWith('/images/')) {
      logger.info(`Requested deletion of static asset path: ${url} (skipped actual delete from disk)`);
      return res.status(200).json({
        success: true,
        message: 'Static image path reference removed',
      });
    }

    const parts = url.split('/upload/');
    if (parts.length < 2) {
      return res.status(400).json({ success: false, message: 'Invalid Cloudinary URL format' });
    }
    const pathParts = parts[1].split('/');
    let startIdx = 0;
    if (pathParts[0].startsWith('v') && /^\d+$/.test(pathParts[0].substring(1))) {
      startIdx = 1;
    }
    const fileWithExt = pathParts.slice(startIdx).join('/');
    const publicId = fileWithExt.substring(0, fileWithExt.lastIndexOf('.'));

    if (isCloudinaryConfigured) {
      await cloudinary.uploader.destroy(publicId);
      logger.info(`Deleted image ${publicId} from Cloudinary`);
    }

    return res.status(200).json({
      success: true,
      message: 'Image deleted successfully from Cloudinary',
    });
  } catch (error) {
    logger.error('Error deleting image from Cloudinary:', error);
    return res.status(500).json({
      success: false,
      message: `Failed to delete from Cloudinary: ${error.message}`,
    });
  }
};
