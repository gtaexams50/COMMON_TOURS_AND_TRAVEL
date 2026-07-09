import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/database.js';
import { Package } from '../models/package.model.js';
import { User } from '../models/user.model.js';
import { logger } from '../utils/logger.js';

dotenv.config();

const destinationPackages = [
  {
    name: 'Goa Sun-Kissed Beach Holiday',
    shortDescription: 'Relax on the beautiful sandy beaches of North & South Goa, experience exciting water sports, and explore historic Portuguese churches.',
    overview: 'A complete leisure beach getaway designed with premium resort accommodation, private airport transfers, and customized North & South Goa tour plans.',
    category: 'Beach Holidays',
    duration: { nights: 3, days: 4 },
    startingLocation: 'Goa Airport',
    endingLocation: 'Goa Airport',
    highlights: [
      'Relaxation on Calangute & Baga Beaches',
      'Historical walk through Old Goa Churches (Basilica of Bom Jesus)',
      'Scenic Mandovi River Sunset Cruise',
      'Exciting water sports adventure at Anjuna Beach'
    ],
    coverImage: '/images/hero-2.png',
    bannerImage: '/images/hero-1.png',
    gallery: ['/images/hero-2.png', '/images/hero-1.png', '/images/hero-3.png'],
    inclusions: [
      'Daily breakfast at the resort',
      'AC private Sedan for sightseeing transfers',
      'Airport pick up & drop off',
      'Mandovi River cruise entry tickets'
    ],
    exclusions: [
      'Flight tickets',
      'Water sports charges',
      'Personal lunch & dinner expenses'
    ],
    policies: {
      booking: '30% booking advance. Balance payment due on check-in.',
      cancellation: 'Cancel 7 days before departure for a 100% refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Arrival in Goa - Leisure at Calangute Beach',
        description: 'Arrive at Goa airport/railway station. Transfer to the hotel. Refresh and spend the evening relaxing on Calangute Beach.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'North Goa Sightseeing - Fort Aguada & Baga Beach',
        description: 'Visit the historic Fort Aguada, Saligao Church, Anjuna Beach view point, and Baga Beach. Experience optional water sports at Baga.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'South Goa Heritage Tour & Sunset Cruise',
        description: 'Visit Old Goa churches (Basilica of Bom Jesus, Se Cathedral), Mangueshi Temple, Dona Paula view point, and Miramar Beach. Enjoy a sunset cruise on the Mandovi River.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 4,
        title: 'Departure from Goa',
        description: 'Checkout and transfer to the airport or railway station for your onward destination.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Kerala Backwaters & Munnar Hills Delight',
    shortDescription: 'Explore Munnar tea estates, Alleppey houseboat stays, and scenic Fort Kochi backwaters.',
    overview: 'A scenic tour showcasing the rich natural beauty of Munnar hills and the quiet backwaters of Alleppey, complete with a private houseboat ride.',
    category: 'Family Tours',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Kochi',
    endingLocation: 'Kochi',
    highlights: [
      'Munnar Tea Gardens & Mattupetty Dam',
      'Alleppey Houseboat overnight cruise stay',
      'Scenic Athirappilly Waterfalls view',
      'Historic Fort Kochi Chinese Fishing Nets'
    ],
    coverImage: '/images/hero-3.png',
    bannerImage: '/images/hero-4.png',
    gallery: ['/images/hero-3.png', '/images/hero-4.png', '/images/hero-1.png'],
    inclusions: [
      'All accommodation in standard hotels and deluxe Houseboat',
      'Daily breakfast at hotels, all meals in Houseboat',
      'Private vehicle for sightseeing transfers'
    ],
    exclusions: [
      'Entrance tickets to parks',
      'Personal guide fee and personal laundry'
    ],
    policies: {
      booking: '35% advance deposit to confirm. Balance due 10 days before tour starts.',
      cancellation: 'Cancel 14 days before departure for a full refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Kochi Arrival & Drive to Munnar Hills',
        description: 'Arrive in Kochi, drive to Munnar. View Cheeyappara & Valara waterfalls along the route. Check in at hotel in Munnar.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Munnar Tea Gardens & Sightseeing',
        description: 'Visit Eravikulam National Park (Nilgiri Tahr), Mattupetty Dam, Echo Point, and the Tea Museum.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Munnar to Alleppey Houseboat Cruise',
        description: 'Checkout and drive to Alleppey (160 km). Check in at your private Deluxe Houseboat. Cruise through the backwater canals and enjoy traditional Kerala meals.',
        meals: ['Breakfast', 'Lunch', 'Dinner']
      },
      {
        dayNumber: 4,
        title: 'Alleppey to Kochi Sightseeing',
        description: 'Disembark from houseboat. Drive to Kochi. Visit Fort Kochi, Mattancherry Palace, and Jew Town.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 5,
        title: 'Departure Transfer from Kochi',
        description: 'Check out and transfer to Kochi airport/railway station.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Tirupati veda Divine Darshan Special',
    shortDescription: 'Seek divine blessings at Lord Venkateswara Temple in Tirumala, Tirupati.',
    overview: 'A well-arranged spiritual darshan tour to Tirumala Tirupati, including visits to local Padmavathi and Kalahasti temples.',
    category: 'Religious Tours',
    duration: { nights: 2, days: 3 },
    startingLocation: 'Chennai/Tirupati',
    endingLocation: 'Chennai/Tirupati',
    highlights: [
      'Lord Venkateswara Temple Darshan at Tirumala',
      'Goddess Padmavathi Temple Visit at Tiruchanur',
      'Sri Kalahasteeswara Sivan Temple Visit'
    ],
    coverImage: '/images/hero-1.png',
    bannerImage: '/images/ayodhya.png',
    gallery: ['/images/hero-1.png', '/images/ayodhya.png', '/images/hero-2.png'],
    inclusions: [
      'Hotel stays in Tirupati',
      'Daily breakfast at hotel',
      'Private Sedan vehicle for all temple transfers'
    ],
    exclusions: [
      'Special Entry Darshan ticket (₹300)',
      'Puja charges'
    ],
    policies: {
      booking: '100% advance payment required for quick darshan slots.',
      cancellation: 'Darshan tickets are non-refundable once booked.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Arrival in Tirupati - Local Temples',
        description: 'Arrive at Tirupati airport or railway station. Transfer to the hotel. Visit Padmavathi Temple at Tiruchanur and Sri Kapileswara Swamy temple.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Tirumala veda Darshan',
        description: 'Drive up to Tirumala Hills. Proceed for Special Entry Darshan of Lord Venkateswara. Return to Tirupati for overnight stay.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Sri Kalahasti Temple Visit & Departure',
        description: 'Visit Sri Kalahasti Temple (famous Rahu Ketu puja spot). Drive back to Chennai or Tirupati airport for departure.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Kashmir Paradise Valley Honeymoon Tour',
    shortDescription: 'A romantic romantic escapade covering Srinagar Dal Lake shikara ride, Gulmarg snow peaks, and Pahalgam valleys.',
    overview: 'Make sweet memories in the paradise of Kashmir. Float on Dal Lake in a wooden Shikara and visit the snow valleys of Gulmarg and Pahalgam.',
    category: 'Honeymoon Tours',
    duration: { nights: 5, days: 6 },
    startingLocation: 'Srinagar Airport',
    endingLocation: 'Srinagar Airport',
    highlights: [
      'Overnight stay in a luxury Dal Lake Houseboat',
      'Shikara ride on Dal Lake at sunset',
      'Gondola ride at Gulmarg (Asia’s highest cable car)',
      'Scenic walks through Aru and Betaab valleys in Pahalgam'
    ],
    coverImage: '/images/hero-4.png',
    bannerImage: '/images/hero-3.png',
    gallery: ['/images/hero-4.png', '/images/hero-3.png', '/images/hero-2.png'],
    inclusions: [
      '1 Night in Srinagar Houseboat, 4 Nights in luxury hotels',
      'Daily breakfast & dinner',
      'Private vehicle for sightseeing transfers'
    ],
    exclusions: [
      'Gondola ride tickets',
      'Horse riding rates at Gulmarg'
    ],
    policies: {
      booking: '30% advance deposit to confirm. Balance due 7 days before departure.',
      cancellation: 'Cancel 15 days before departure for a full refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Arrival in Srinagar - Houseboat & Shikara Ride',
        description: 'Arrive at Srinagar airport. Meet our manager and check in at your Houseboat. Enjoy a magical sunset Shikara ride on Dal Lake.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 2,
        title: 'Srinagar to Gulmarg Day Trip',
        description: 'Drive to Gulmarg (54 km). Experience the Gondola cable car ride to Apharwat Peak. Return to Srinagar hotel.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 3,
        title: 'Srinagar Mugal Gardens & local market',
        description: 'Visit the famous Mughal Gardens (Shalimar Bagh, Nishat Bagh) and historical Hazratbal Shrine.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 4,
        title: 'Srinagar to Pahalgam Valleys',
        description: 'Drive to Pahalgam (Valley of Shepherds). Enroute visit saffron fields. Overnight stay in Pahalgam hotel.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 5,
        title: 'Pahalgam Local Sightseeing',
        description: 'Explore the scenic Betaab Valley, Chandanwari, and Aru Valley via local union cabs.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 6,
        title: 'Srinagar Departure Transfer',
        description: 'Checkout and transfer back to Srinagar airport for departure.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Himachal Manali Splendors & Solang Valley',
    shortDescription: 'Enjoy the scenic beauty of Solang Valley, Rohtang Pass, Mall Road, and ancient Hadimba temple in Manali.',
    overview: 'A scenic mountain getaway to Manali, designed with a comfortable Sedan cab and local valley sightseeing.',
    category: 'Hill Stations',
    duration: { nights: 3, days: 4 },
    startingLocation: 'Chandigarh',
    endingLocation: 'Chandigarh',
    highlights: [
      'Solang Valley adventure sports and paragliding',
      'Rohtang Pass excursion trip',
      'Hadimba Temple and Club House visits in Manali',
      'Shopping at Mall Road'
    ],
    coverImage: '/images/hero-1.png',
    bannerImage: '/images/hero-2.png',
    gallery: ['/images/hero-1.png', '/images/hero-2.png', '/images/hero-3.png'],
    inclusions: [
      'Standard hotel stays in Manali',
      'Daily breakfast & dinner at hotels',
      'Private Sedan cab Chandigarh-Manali-Chandigarh'
    ],
    exclusions: [
      'Rohtang Pass green permit charges',
      'Adventure activity tickets'
    ],
    policies: {
      booking: '30% advance deposit. Remaining balance due on check-in.',
      cancellation: 'Cancel 10 days before departure for a full refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Chandigarh to Manali Scenic Drive',
        description: 'Arrive at Chandigarh. Drive to Manali (280 km) enroute Beas river view. Check in at hotel.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 2,
        title: 'Manali Local Sightseeing',
        description: 'Visit the 450-year-old Hadimba Temple, Vashisht Hot Springs, and spend the evening shopping at Mall Road.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 3,
        title: 'Solang Valley & Rohtang Pass Adventure',
        description: 'Drive to Solang Valley for paragliding and ropeway. Proceed to Rohtang Pass (subject to permission) to view snow valleys.',
        meals: ['Breakfast', 'Dinner']
      },
      {
        dayNumber: 4,
        title: 'Manali to Chandigarh Departure',
        description: 'Checkout and drive back to Chandigarh airport/railway station.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  },
  {
    name: 'Meghalaya Shillong & Cherrapunji Hills Adventure',
    shortDescription: 'View the Double Decker living root bridges, clear river waters of Dawki, and high waterfalls of Cherrapunji.',
    overview: 'Explore the wettest region in India. Visit Mawlynnong village (cleanest village in Asia) and walk the ancient living root bridges.',
    category: 'Hill Stations',
    duration: { nights: 4, days: 5 },
    startingLocation: 'Guwahati',
    endingLocation: 'Guwahati',
    highlights: [
      'Double Decker Living Root Bridge hike at Tyrna',
      'Boat ride in crystal clear Umngot River at Dawki',
      'Mawlynnong village visit (Asia’s cleanest village)',
      'Nohkalikai Falls & Mawsmai Caves at Cherrapunji'
    ],
    coverImage: '/images/hero-3.png',
    bannerImage: '/images/hero-1.png',
    gallery: ['/images/hero-3.png', '/images/hero-1.png', '/images/hero-4.png'],
    inclusions: [
      'Daily breakfast at all hotels',
      'Private SUV/Sedan vehicle Guwahati-Shillong-Guwahati',
      'Local sight-seeing entry fee support'
    ],
    exclusions: [
      'Hike guide charge',
      'Umngot River boat ride fee'
    ],
    policies: {
      booking: '35% advance deposit. Remaining due 10 days before departure.',
      cancellation: 'Cancel 14 days before departure for a full refund.'
    },
    itinerary: [
      {
        dayNumber: 1,
        title: 'Guwahati to Shillong (Scotland of the East)',
        description: 'Arrive at Guwahati. Drive to Shillong (100 km). Enroute view Umiam Lake (Barapani). Check in at Shillong hotel.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 2,
        title: 'Shillong to Cherrapunji Waterfalls',
        description: 'Drive to Cherrapunji. Visit Elephant Falls enroute. Explore Mawsmai Caves, Nohkalikai Falls, and Seven Sisters Falls.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 3,
        title: 'Living Root Bridge Hike',
        description: 'Drive to Tyrna village. Hike down the steps to view the Double Decker Living Root Bridge. Return to hotel.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 4,
        title: 'Dawki Clear Waters & Mawlynnong Village',
        description: 'Drive to Dawki (border town). Enjoy a boat ride on Umngot River. Visit Mawlynnong village and return to Shillong.',
        meals: ['Breakfast']
      },
      {
        dayNumber: 5,
        title: 'Shillong to Guwahati Departure',
        description: 'Checkout and drive back to Guwahati airport for onward journey.',
        meals: ['Breakfast']
      }
    ],
    status: 'PUBLISHED'
  }
];

const seedMorePackages = async () => {
  await connectDatabase();

  const user = await User.findOne();
  if (!user) {
    logger.error('No users found in database. Run seed:developer first.');
    process.exit(1);
  }

  logger.info(`Using User ID ${user._id} (${user.email}) as creator.`);

  for (const pkg of destinationPackages) {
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
    logger.info(`Created package: "${pkg.name}"`);
  }

  await mongoose.disconnect();
  logger.info('More packages seeded successfully.');
  process.exit(0);
};

seedMorePackages().catch(async (error) => {
  logger.error('Seed failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
