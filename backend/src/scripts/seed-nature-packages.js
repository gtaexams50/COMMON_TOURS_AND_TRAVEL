import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Package } from '../models/package.model.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const naturePackages = [
  {
    name: 'Kashmir Scenic Valleys & Dal Lake Retreat',
    shortDescription: 'Explore high-altitude Dal Lake Shikara ride, beautiful snow-capped peaks, and Mughal garden architectures.',
    overview: 'A scenic package tailored with traditional Kashmiri houseboat stays, private airport transfers, and local guidance for Pahalgam and Gulmarg valleys.',
    category: 'Honeymoon Tours',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Srinagar Airport',
    endingLocation: 'Srinagar Airport',
    highlights: [
      'Overnight stay in traditional luxury Dal Lake houseboat',
      'Shikara ride on Dal Lake at sunset',
      'Excursion ride through Betaab Valley in Pahalgam'
    ],
    coverImage: '/images/kashmir_dal_lake.png',
    bannerImage: '/images/kashmir_dal_lake.png',
    gallery: ['/images/kashmir_dal_lake.png', '/images/north_india_nature.png'],
    inclusions: ['Luxury Houseboat accommodations', 'Daily breakfast & dinner', 'Private AC vehicle transfers'],
    exclusions: ['Gondola ride tickets', 'Personal guides fee'],
    policies: {
      booking: '30% booking advance required to confirm reservation.',
      cancellation: 'Cancel up to 10 days before tour start for 100% refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Arrival in Srinagar & Sunset Shikara', description: 'Arrive at Srinagar, check in at your Houseboat, enjoy a Shikara ride.', meals: ['Dinner'] },
      { dayNumber: 2, title: 'Pahalgam Valley tour', description: 'Drive to Pahalgam. Visit Betab Valley and local pine valleys.', meals: ['Breakfast', 'Dinner'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Sacred Kashi Ghats & Ganga Aarti Experience',
    shortDescription: 'Immerse in the spiritual chants, morning boat ride, and old Kashi Vishwanath temple prayers.',
    overview: 'A deep spiritual pilgrimage designed to take you close to the holy rituals and centuries-old ghats of Varanasi.',
    category: 'Religious Tours',
    duration: { nights: 2, days: 3 },
    startingLocation: 'Varanasi',
    endingLocation: 'Varanasi',
    highlights: [
      'Ganga Aarti ceremony view from private boat',
      'Sarnath Buddhist pilgrimage walk',
      'Subah-e-Banaras morning rituals experience'
    ],
    coverImage: '/images/kashi_ghats.png',
    bannerImage: '/images/kashi_sunset.png',
    gallery: ['/images/kashi_ghats.png', '/images/varanasi_ghats.png'],
    inclusions: ['Standard hotel stay near ghats', 'Daily breakfast', 'Boat rides and local guide support'],
    exclusions: ['Temple puja fees', 'Personal expenditures'],
    policies: {
      booking: '50% booking advance needed.',
      cancellation: 'Non-refundable if cancelled within 3 days of arrival.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Arrival in Varanasi & Evening Aarti', description: 'Meet our guide. Evening boat ride to witness Ganga Aarti.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'North India Hills & Forest Wildlife Tour',
    shortDescription: 'Witness deep Himalayan forests, pine-shaded mountain roads, and rich wildlife sanctuaries.',
    overview: 'A comprehensive nature and adventure package combining hill stations and wildlife safari excursions in Uttarakhand and Himachal.',
    category: 'Wildlife Tours',
    duration: { nights: 5, days: 6 },
    startingLocation: 'Chandigarh',
    endingLocation: 'Dehradun',
    highlights: [
      'Forest nature walk in Shimla hills',
      'Wildlife safari in Jim Corbett National Park',
      'Scenic sunsets overlooking Garhwal Himalayas'
    ],
    coverImage: '/images/north_india_nature.png',
    bannerImage: '/images/north_india_nature.png',
    gallery: ['/images/north_india_nature.png', '/images/green_bungalow.png'],
    inclusions: ['Hotel and jungle resort stays', 'Daily breakfast & dinner', 'Jungle safari entry permissions'],
    exclusions: ['Extra camera tickets', 'Lunches'],
    policies: {
      booking: '35% booking advance to confirm.',
      cancellation: 'Cancel 14 days before start for a full refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Arrival & Forest Drive', description: 'Arrive at Chandigarh, scenic road trip to Shimla.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Tropical Kerala Backwaters & Beaches',
    shortDescription: 'Glide through palm-fringed canals in Alleppey and relax on Kovalam beach sands.',
    overview: 'Experience the green paradise of Kerala. Stay in a private backwater houseboat and explore spice hills.',
    category: 'Beach Holidays',
    duration: { nights: 3, days: 4 },
    startingLocation: 'Kochi Airport',
    endingLocation: 'Trivandrum',
    highlights: [
      'Private luxury houseboat cruise in Alleppey backwaters',
      'Walk through Munnar spice plantations',
      'Golden sand sunset at Kovalam beach'
    ],
    coverImage: '/images/tropical_beach.png',
    bannerImage: '/images/tropical_beach.png',
    gallery: ['/images/tropical_beach.png', '/images/south_india_nature.png'],
    inclusions: ['Houseboat & premium resort rooms', 'All meals inside houseboat', 'Private transfers'],
    exclusions: ['Entrance fee at monuments', 'Personal flight rates'],
    policies: {
      booking: '30% booking advance required.',
      cancellation: 'Full refund if cancelled 7 days in advance.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Kochi to Munnar tea hills', description: 'Meet driver, travel to tea gardens in Munnar.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'South India Tea Hills & Ancient Temples',
    shortDescription: 'Bask in Ooty tea hills and seek darshan at Tirupati hill shrines.',
    overview: 'A premium combination of cool hill stations and powerful spiritual temples across South India.',
    category: 'Religious Tours',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Bengaluru',
    endingLocation: 'Chennai',
    highlights: [
      'Walk inside sprawling Ooty tea gardens',
      'Special darshan access at Tirumala Tirupati temple',
      'Tour of historical Palace of Mysore'
    ],
    coverImage: '/images/south_india_nature.png',
    bannerImage: '/images/south_india_nature.png',
    gallery: ['/images/south_india_nature.png', '/images/tropical_beach.png'],
    inclusions: ['Premium accommodation', 'Daily buffet breakfast', 'Temple darshan coordination'],
    exclusions: ['Special entry tickets', 'Lunch costs'],
    policies: {
      booking: '40% advance required.',
      cancellation: 'Non-refundable slots for Tirupati entry once booked.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Mysore palace sightseeing', description: 'Drive to Mysore, view lightings at palace.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'West India Deserts & Royal Heritage Tour',
    shortDescription: 'Explore the majestic sand dunes of Jaisalmer, palaces of Udaipur, and forts of Jaipur.',
    overview: 'A royal desert trail through Rajasthan, designed with premium heritage hotel stays and camel safaris.',
    category: 'Family Tours',
    duration: { nights: 5, days: 6 },
    startingLocation: 'Jaipur',
    endingLocation: 'Udaipur',
    highlights: [
      'Desert camp stay with folk music in Jaisalmer',
      'Boating in Lake Pichola overlooking Udaipur Palace',
      'Guided walk of Amber Fort in Jaipur'
    ],
    coverImage: '/images/west_india_nature.png',
    bannerImage: '/images/rajasthan_fort.png',
    gallery: ['/images/west_india_nature.png', '/images/rajasthan_fort.png'],
    inclusions: ['Heritage hotel stay & desert camps', 'Daily breakfast & dinner', 'Camel safari tickets'],
    exclusions: ['Local guides팁', 'Activity ticket costs'],
    policies: {
      booking: '30% advance deposit.',
      cancellation: 'Cancel 15 days in advance for 100% refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Jaipur heritage sightseeing', description: 'Check in, visit Hawa Mahal and Jantar Mandir.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'East India Hills & Living Root Bridges Tour',
    shortDescription: 'Walk the spectacular double-decker living root bridges and explore clean hills of Shillong.',
    overview: 'An adventure in Meghalaya, the land of clouds. Hike deep canyons, waterfalls, and clear rivers.',
    category: 'Adventure Tours',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Guwahati Airport',
    endingLocation: 'Guwahati Airport',
    highlights: [
      'Trek to ancient Double Decker Living Root Bridge',
      'Clear waters boat ride on Dawki River',
      'Caves exploration in Cherrapunji'
    ],
    coverImage: '/images/east_india_nature.png',
    bannerImage: '/images/east_india_nature.png',
    gallery: ['/images/east_india_nature.png', '/images/green_bungalow.png'],
    inclusions: ['Standard tourist hotels', 'Daily breakfast', 'Guided trek escort'],
    exclusions: ['Porter service fees', 'Private camera tickets'],
    policies: {
      booking: '30% booking advance.',
      cancellation: 'Cancel 10 days before tour start for 100% refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Guwahati to Shillong drive', description: 'Pickup, travel to Shillong, view Umiam lake.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Green Tea Estates & Eco Bungalow Stay',
    shortDescription: 'Relax inside colonial eco-bungalows surrounded by lush organic tea gardens.',
    overview: 'An eco-tourism experience in the green fields of Assam and Shillong. Best for nature lovers and families.',
    category: 'Family Tours',
    duration: { nights: 3, days: 4 },
    startingLocation: 'Guwahati',
    endingLocation: 'Guwahati',
    highlights: [
      'Eco-lodge stay in organic tea garden estate',
      'Guided tea plucking and tasting workshop',
      'Nature hikes to nearby local tribal villages'
    ],
    coverImage: '/images/green_bungalow.png',
    bannerImage: '/images/green_bungalow.png',
    gallery: ['/images/green_bungalow.png', '/images/east_india_nature.png'],
    inclusions: ['Colonial bungalow stay', 'All organic organic meals', 'Airport pickup & drop'],
    exclusions: ['Personal laundry', 'Extra vehicle rentals'],
    policies: {
      booking: '35% advance deposit to confirm.',
      cancellation: 'Cancel 14 days in advance for full refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Bungalow Check-in & tea tasting', description: 'Arrive, welcome tea, relaxation inside gardens.', meals: ['Dinner'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Holy Ayodhya & Ram Mandir Divine Darshan',
    shortDescription: 'Seek blessings at the newly constructed Grand Ram Mandir and holy Sarayu River.',
    overview: 'A divine spiritual package highlighting the epic birthplace of Lord Ram, sacred pujas, and temple walks.',
    category: 'Religious Tours',
    duration: { nights: 2, days: 3 },
    startingLocation: 'Lucknow/Ayodhya',
    endingLocation: 'Lucknow/Ayodhya',
    highlights: [
      'Special darshan at Shri Ram Janmabhoomi Mandir',
      'Sarayu River ghat evening Aarti view',
      'Hanuman Garhi & Kanak Bhawan temples tour'
    ],
    coverImage: '/images/ayodhya.png',
    bannerImage: '/images/ayodhya.png',
    gallery: ['/images/ayodhya.png', '/images/varanasi_ghats.png'],
    inclusions: ['Clean hotel stays', 'Daily breakfast & dinner', 'Temple transfers'],
    exclusions: ['Special puja coupons', 'Personal tips'],
    policies: {
      booking: '40% advance booking deposit.',
      cancellation: 'Non-refundable darshan slot booking charges.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Ayodhya Arrival & Sarayu Aarti', description: 'Arrive, hotel transfer, view evening Sarayu Aarti.', meals: ['Dinner'] }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Varanasi Heritage Ghats & Sarnath Excursion',
    shortDescription: 'Walk the ancient streets of Varanasi, view the Ganga ghats, and walk historical Sarnath ruins.',
    overview: 'A heritage trail highlighting the historical temples, handloom weaving houses, and Buddhist relics in Sarnath.',
    category: 'Religious Tours',
    duration: { nights: 3, days: 4 },
    startingLocation: 'Varanasi Airport',
    endingLocation: 'Varanasi Airport',
    highlights: [
      'Guided historical walking tour through narrow lanes',
      'Sarnath Dhamekh Stupa Buddhist walk',
      'Witness Banarasi Silk weaving craft session'
    ],
    coverImage: '/images/varanasi_ghats.png',
    bannerImage: '/images/varanasi_ghats.png',
    gallery: ['/images/varanasi_ghats.png', '/images/kashi_ghats.png'],
    inclusions: ['Comfort hotel rooms', 'Daily breakfast', 'Guided historical walking tours'],
    exclusions: ['Monument entry tickets', 'Dinner costs'],
    policies: {
      booking: '30% advance booking deposit.',
      cancellation: 'Cancel 7 days in advance for 100% refund.'
    },
    itinerary: [
      { dayNumber: 1, title: 'Arrival & Ganga boat ride', description: 'Arrive, check in, evening sunset boat tour.', meals: ['Breakfast'] }
    ],
    status: 'PUBLISHED'
  }
];

const seedNaturePackages = async () => {
  await connectDatabase();

  const user = await User.findOne();
  if (!user) {
    logger.error('No users found in database. Run seed:developer first.');
    process.exit(1);
  }

  logger.info(`Using User ID ${user._id} (${user.email}) as creator.`);

  for (const pkg of naturePackages) {
    const slug = pkg.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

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
    logger.info(`Created nature package: "${pkg.name}"`);
  }

  await mongoose.disconnect();
  logger.info('Nature packages seeded successfully.');
  process.exit(0);
};

seedNaturePackages().catch(async (error) => {
  logger.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
