import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Package } from '../models/package.model.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const kashiPackages = [
  {
    name: 'Amazing Kashi Tour with Ayodhya & Prayagraj',
    shortDescription: 'Explore the ancient spiritual ghats of Kashi, the holy Triveni Sangam at Prayagraj, and the grand Ram Mandir temple at Ayodhya.',
    overview: 'A deep spiritual and cultural journey traversing Kashi (Varanasi), Prayagraj (Allahabad), and Ayodhya, designed with premium double occupancy hotel stays, customized day-wise itineraries, and private transport.',
    category: 'Religious Tours',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Varanasi',
    endingLocation: 'Ayodhya',
    highlights: [
      'Ganga Aarti at Dashashwamedh Ghat',
      'Morning boat ride on the Ganges',
      'Kashi Vishwanath Temple Darshan',
      'Holy Triveni Sangam Dip at Prayagraj',
      'Ayodhya Ram Janmabhoomi Temple Visit'
    ],
    coverImage: '/images/hero-1.png',
    bannerImage: '/images/ayodhya.png',
    gallery: ['/images/hero-1.png', '/images/hero-2.png', '/images/hero-3.png', '/images/hero-4.png'],
    inclusions: [
      'Daily breakfast at all hotels',
      'Private air-conditioned Sedan/SUV vehicle',
      'Professional driver allowances, toll, and parking',
      'Clean and verified standard double occupancy hotel rooms'
    ],
    exclusions: [
      'Monument entrance tickets and local guide charges',
      'Meals not specified under inclusions',
      'Personal laundry, driver tips, and shopping'
    ],
    policies: {
      booking: 'Pay 30% advance payment to confirm vehicle and hotel bookings. Balance due 7 days before departure.',
      cancellation: 'Cancel 15 days before departure for a full refund (less booking token fee).',
      refund: 'All refunds processed within 7 working days.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Arrivals at Varanasi - Dashashwamedh Ganga Aarti',
        description: 'Arrive at Varanasi airport or railway station. Our tour manager will meet you and transfer you to the hotel. Check in, refresh, and head to the ghats for the magical evening Ganga Aarti at Dashashwamedh Ghat.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Morning Ganges Boat Ride - Kashi Vishwanath & Sarnath',
        description: 'Wake up early for a mystical sunrise boat ride on the Ganges. Visit the sacred Kashi Vishwanath Temple, Annapurna Temple, and Vishalakshi Temple. In the afternoon, visit Sarnath, the cradle of Buddhism.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Varanasi to Prayagraj (Triveni Sangam Dip) - Drive to Ayodhya',
        description: 'Check out and drive to Prayagraj (120 km). Visit Triveni Sangam (confluence of Ganges, Yamuna, and Saraswati) for a holy dip. Visit Anand Bhawan and Bade Hanuman Temple, then drive to Ayodhya (170 km) for overnight stay.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 4,
        title: 'Ayodhya Sightseeing - Ram Mandir & Hanuman Garhi',
        description: 'Spend the day exploring Ayodhya. Visit the newly constructed grand Ram Janmabhoomi Temple, Hanuman Garhi, Kanak Bhawan, and take a peaceful walk along the Saryu river ghats. Evening aarti at Saryu river.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 5,
        title: 'Ayodhya to Varanasi/Lucknow Departure Transfers',
        description: 'Check out after breakfast. Transfer to Lucknow airport or Varanasi airport/railway station for your onward journey with divine memories.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Kashi Special Tour (Weekend Spiritual Escapade)',
    shortDescription: 'Experience Kashi Vishwanath Temple, evening Ganga Aarti, and Sarnath ruins in a compact weekend getaway.',
    overview: 'Ideal for weekend pilgrims looking to experience the spiritual highlight stops of Varanasi, Ganga Aarti, and Sarnath ruins comfortably with a private cab.',
    category: 'Religious Tours',
    duration: { nights: 2, days: 3 },
    startingLocation: 'Varanasi',
    endingLocation: 'Varanasi',
    highlights: [
      'Ganga Aarti at Dashashwamedh Ghat',
      'Kashi Vishwanath Temple Darshan',
      'Morning boat ride on the Ganges',
      'Sarnath Stupas and Buddhist archaeological ruins'
    ],
    coverImage: '/images/hero-2.png',
    bannerImage: '/images/hero-3.png',
    gallery: ['/images/hero-2.png', '/images/hero-3.png', '/images/hero-4.png'],
    inclusions: [
      'Daily breakfast at hotel',
      'Private air-conditioned vehicle for local sightseeing',
      'Sarnath excursion trip'
    ],
    exclusions: [
      'Air/Train fare',
      'Personal expenses, tips, and shopping'
    ],
    policies: {
      booking: 'Booking requires 50% advance deposit. Remaining balance is due on arrival.',
      cancellation: 'Non-refundable if cancelled less than 3 days prior to departure.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Arrival at Varanasi - Evening Ganga Aarti',
        description: 'Upon arrival in Varanasi, meet our driver and transfer to your hotel. Visit the evening Ganga Aarti via boat ride for the best view.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Kashi Vishwanath Darshan & Sarnath Excursion',
        description: 'Early morning temple visits including Kashi Vishwanath, Annapurna, and BHU Birla temple. Afternoon drive to Sarnath to view Dhamek Stupa and Sarnath Museum.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Morning Ghat Walk & Departure Transfer',
        description: 'Enjoy a peaceful early morning walk on the ghats. Check out and transfer to airport or railway station.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Spiritual Triangle (Kashi, Prayagraj & Gaya)',
    shortDescription: 'Perform holy rituals and seek blessings across Kashi, Triveni Sangam, Bodhgaya, and Gaya Pind Daan spots.',
    overview: 'A complete pilgrimage itinerary covering Kashi Vishwanath, Triveni Sangam dip, Bodhgaya, and Pind Daan rituals at Gaya, managed with premium hotels and transport logs.',
    category: 'Religious Tours',
    duration: { nights: 5, days: 6 },
    startingLocation: 'Varanasi',
    endingLocation: 'Gaya',
    highlights: [
      'Kashi Vishwanath Temple Darshan',
      'Pind Daan Ritual spots at Gaya and Varanasi',
      'Triveni Sangam dip at Prayagraj',
      'Maha Bodhi Temple visits at Bodhgaya'
    ],
    coverImage: '/images/hero-4.png',
    bannerImage: '/images/hero-1.png',
    gallery: ['/images/hero-4.png', '/images/hero-1.png', '/images/hero-2.png'],
    inclusions: [
      'Daily breakfast at all hotels',
      'Private AC Cab for the entire circuit',
      'Pind Daan puja materials support info'
    ],
    exclusions: [
      'Puja dakshina (priest fee)',
      'Meals not specified under inclusions'
    ],
    policies: {
      booking: '30% deposit to confirm. Balance due 7 days before departure.',
      cancellation: 'Cancel 10 days before departure for a full refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Varanasi Arrival - Evening Ganga Aarti',
        description: 'Arrive at Varanasi. Refresh and attend the holy Ganga Aarti at Dashashwamedh Ghat.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Kashi Vishwanath Darshan & Local Temples',
        description: 'Visit Kashi Vishwanath Temple, Sankat Mochan Temple, Durga Temple, and Sarnath.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Varanasi - Prayagraj Sightseeing - Varanasi',
        description: 'Day trip to Prayagraj. Take a holy dip at Triveni Sangam. Visit Bade Hanuman Temple, Anand Bhawan, and drive back to Varanasi.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 4,
        title: 'Varanasi to Bodhgaya Drive',
        description: 'Checkout and drive to Bodhgaya. Visit Maha Bodhi Temple (UNESCO World Heritage Site) and Bodhi tree where Lord Buddha attained enlightenment.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 5,
        title: 'Gaya Pind Daan Rituals & Sightseeing',
        description: 'Morning drive to Gaya (15 km) to perform Pind Daan rituals at Vishnupad Temple and Phalgu River. Visit Mangla Gauri Temple and return to Bodhgaya.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 6,
        title: 'Gaya/Varanasi Departure Transfer',
        description: 'After breakfast checkout and transfer to Gaya railway station or Patna airport for onward destination.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  }
];

const seedKashiPackages = async () => {
  await connectDatabase();

  // Find a developer or admin user
  const user = await User.findOne();
  if (!user) {
    logger.error('No users found in database to assign package createdBy. Please seed:developer first.');
    process.exit(1);
  }

  logger.info(`Using User ID ${user._id} (${user.email}) as creator.`);

  for (const pkg of kashiPackages) {
    const slug = pkg.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    // Check if package already exists
    const existing = await Package.findOne({ slug });
    if (existing) {
      logger.info(`Package "${pkg.name}" already exists. Skipping.`);
      continue;
    }

    await Package.create({
      ...pkg,
      slug,
      createdBy: user._id
    });
    logger.info(`Created package: "${pkg.name}"`);
  }

  await mongoose.disconnect();
  logger.info('Database seeding completed successfully.');
  process.exit(0);
};

seedKashiPackages().catch(async (error) => {
  logger.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
