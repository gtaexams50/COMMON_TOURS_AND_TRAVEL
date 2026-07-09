import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/config/api';
import { usePackages } from '@/features/package/hooks/use-packages';
import { leadApi } from '@/features/lead/api/lead.api';
import { getPackageFallbackImage } from '@/lib/utils';
import { toast } from 'sonner';
import '@/styles/home-page.css';
import {
  Calendar,
  MapPin,
  Search,
  Users,
  Compass,
  Star,
  Zap,
  Heart,
  ArrowLeft,
  CheckCircle2,
  Hotel,
  Utensils,
  Car,
  Percent,
  Sparkles
} from 'lucide-react';

const filters = ["Top Tours", "Goa Tours", "Kerala Tours", "Tirupati Tours", "Kashmir Tours", "Himachal Tours", "Meghalaya Tours"];

const staticDeals = [
  {
    discount: "-10% OFF",
    image: "/deals/peru.png",
    title: "Goa Sandy Beaches & Heritage Tour",
    operator: "veda Explorers",
    days: "8 days",
    rating: 4.8,
    reviews: 1243,
    oldPrice: "₹18,500",
    price: "₹16,650",
    location: "Goa"
  },
  {
    discount: "-45% OFF",
    image: "/deals/egypt.png",
    title: "Kashmir Paradise & Srinagar Valley Tour",
    operator: "Nile Journeys India",
    days: "10 days",
    rating: 4.7,
    reviews: 986,
    oldPrice: "₹25,000",
    price: "₹13,750",
    location: "Kashmir"
  },
  {
    discount: "-30% OFF",
    image: "/deals/greece.png",
    title: "Kerala Backwaters & Houseboat Cruise",
    operator: "Aegean India Travel",
    days: "9 days",
    rating: 4.9,
    reviews: 2104,
    oldPrice: "₹22,000",
    price: "₹15,400",
    location: "Kerala"
  },
  {
    discount: "-10% OFF",
    image: "/deals/rainforest.png",
    title: "Meghalaya Living Root Bridges Trek",
    operator: "Green Trails NorthEast",
    days: "7 days",
    rating: 4.6,
    reviews: 542,
    oldPrice: "₹15,000",
    price: "₹13,500",
    location: "Meghalaya"
  },
  {
    discount: "-18% OFF",
    image: "/deals/portugal.png",
    title: "Himachal Shimla & Manali Hills Escape",
    operator: "Himalaya Discoveries",
    days: "11 days",
    rating: 4.8,
    reviews: 731,
    oldPrice: "₹28,000",
    price: "₹22,960",
    location: "Himachal"
  },
  {
    discount: "-35% OFF",
    image: "/deals/italy.png",
    title: "Tirupati veda Sacred Darshan Tour",
    operator: "Bella Tirupati Tours",
    days: "6 days",
    rating: 4.9,
    reviews: 1687,
    oldPrice: "₹12,500",
    price: "₹8,125",
    location: "Tirupati"
  }
];

const travelers = [
  {
    label: "Families",
    icon: Users,
    title: "Create memories that last a lifetime",
    description: "From wildlife encounters to cultural discoveries, our family-friendly itineraries are designed to spark curiosity and joy in travellers of every age. Safe, well-paced, and full of wonder.",
    cta: "Find family tours",
    image: "/travelers/families.png",
    alt: "Family sitting on a cliff looking out at the ocean",
    imageOnLeft: true
  },
  {
    label: "Solo",
    icon: Compass,
    title: "Your adventure, your rules",
    description: "Go solo without going alone. Join a small group, make genuine connections, and explore the world completely on your own terms. No compromise, just freedom.",
    cta: "Find solo tours",
    image: "/travelers/solo.png",
    alt: "Solo hiker with a backpack walking through a green valley",
    imageOnLeft: true
  },
  {
    label: "Seniors",
    icon: Star,
    title: "Travel at your own pace",
    description: "Comfortable coaches, knowledgeable guides, and carefully chosen hotels - our senior-friendly tours are built for those who want to see the world without the stress. Unhurried, enriching, and deeply rewarding.",
    cta: "Find senior tours",
    image: "/travelers/seniors.png",
    alt: "Senior couple looking up at a modern green building",
    imageOnLeft: true
  },
  {
    label: "Young Adults",
    icon: Zap,
    title: "Live it up - the world is yours",
    description: "Epic group adventures packed with energy, new faces, and unforgettable nights. From backpacking through Southeast Asia to partying in South America - find your crew and go.",
    cta: "Find young adult tours",
    image: "/travelers/young-adults.png",
    alt: "Group of young friends hiking in the mountains",
    imageOnLeft: false
  },
  {
    label: "Couples",
    icon: Heart,
    title: "Reignite the spark - together",
    description: "From romantic European getaways to thrilling adventures built for two, our couples tours put shared experiences first. Explore the world and grow closer with every step.",
    cta: "Find couples tours",
    image: "/travelers/couples.png",
    alt: "Couple looking at a phone together on a dirt road",
    imageOnLeft: false
  }
];

const regionImages = {
  "North India": "/regions/europe.png",
  "South India": "/regions/africa.png",
  "East & North-East": "/regions/latin-america.png",
  "West India": "/regions/asia.png"
};

const regions = [
  {
    name: "North India",
    discount: "64",
    destinations: [
      "Kashmir Paradise", "Himachal Pradesh", "Char Dham Yatra", "Varanasi (Kashi)",
      "Leh Ladakh", "Manali Hills", "Rishikesh", "Ayodhya Temple", "Prayagraj Pind Daan",
      "Delhi Heritage", "Agra Taj Mahal", "Shimla Escape", "Haridwar", "Dehradun",
      "Nainital Lake", "Kedarnath Temple", "Badrinath Dham", "Gangotri & Yamunotri",
      "Dalhousie Hills", "Dharamshala", "Spiti Valley", "Mussoorie", "Auli Skiing",
      "Jim Corbett Park", "Mathura & Vrindavan", "Amritsar Golden Temple", "Gulmarg Valley"
    ]
  },
  {
    name: "South India",
    discount: "62",
    destinations: [
      "Kerala Backwaters", "Tirupati veda", "Ooty Hills", "Coorg Coffee Valleys",
      "Mysore Palaces", "Kanyakumari Sunset", "Rameshwaram", "Madurai Meenakshi",
      "Hampi Ruins", "Pondicherry Beaches", "Bengaluru City"
    ]
  },
  {
    name: "West India",
    discount: "71",
    destinations: [
      "Goa Beaches", "Rajasthan Royal", "Udaipur Lakes", "Jaipur Forts",
      "Mumbai Heritage", "Gujarat Special", "Rann of Kutch", "Dwarka Temple",
      "Somnath Darshan"
    ]
  },
  {
    name: "East & North-East",
    discount: "50",
    destinations: [
      "Meghalaya Root Bridges", "Shillong Hills", "Sikkim Valleys",
      "Darjeeling Tea Gardens", "Gangtok Scenic", "Kaziranga Wildlife",
      "Puri Jagannath Temple", "Kolkata Culture", "Sundarbans Mangroves"
    ]
  }
];

export function PublicHomePage() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState("Top Tours");
  const [whereTo, setWhereTo] = useState("");
  const [selectedDealForEnquiry, setSelectedDealForEnquiry] = useState(null);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [isSubmittingEnquiry, setIsSubmittingEnquiry] = useState(false);

  const scrollRef = useRef(null);
  const wrapperRef = useRef(null);

  // Fetch dynamic packages from database
  const { data: packagesData } = usePackages({ status: 'PUBLISHED' });
  const dbPackages = packagesData?.packages || [];

  // Fetch dynamic UI configuration settings
  const { data: uiSettings } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  const displayRegions = uiSettings?.regions || regions;

  const dealsAvailable = dbPackages.some(pkg => pkg.dealDiscount && pkg.dealDiscount.trim() !== '');
  const [showDealsPopup, setShowDealsPopup] = useState(false);

  useEffect(() => {
    if (dealsAvailable) {
      const hasSeen = sessionStorage.getItem('seenDealsPopup');
      if (!hasSeen) {
        const timer = setTimeout(() => {
          setShowDealsPopup(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }
  }, [dealsAvailable]);

  // Filter deals based on active tab
  const getFilteredDeals = () => {
    if (dbPackages.length > 0) {
      if (activeFilter === "Top Tours") {
        let topPkgs = dbPackages.filter(p => p.isTopPackage);
        if (topPkgs.length === 0) {
          topPkgs = dbPackages.slice(0, 8);
        }
        return topPkgs.map(pkg => ({
          _id: pkg._id,
          title: pkg.name,
          slug: pkg.slug,
          image: getPackageFallbackImage(pkg),
          operator: pkg.category || "Veda Tours",
          days: `${pkg.duration?.days || 5} Days`,
          nights: `${pkg.duration?.nights || 4} Nights`,
          rating: 4.8,
          reviews: 730,
          location: pkg.startingLocation || "",
          inclusions: pkg.inclusions || ['Hotel', 'Meals', 'Transfers'],
          dealDiscount: pkg.dealDiscount || '',
          isFallback: false
        }));
      }
      const filterKeyword = activeFilter.replace(" Tours", "").toLowerCase();
      return dbPackages
        .filter(pkg => {
          const nameLower = pkg.name?.toLowerCase() || '';
          const catLower = pkg.category?.toLowerCase() || '';
          const startLower = pkg.startingLocation?.toLowerCase() || '';
          return nameLower.includes(filterKeyword) ||
            catLower.includes(filterKeyword) ||
            startLower.includes(filterKeyword);
        })
        .map(pkg => ({
          _id: pkg._id,
          title: pkg.name,
          slug: pkg.slug,
          image: getPackageFallbackImage(pkg),
          operator: pkg.category || "Veda Tours",
          days: `${pkg.duration?.days || 5} Days`,
          nights: `${pkg.duration?.nights || 4} Nights`,
          rating: 4.8,
          reviews: 730,
          location: pkg.startingLocation || "",
          inclusions: pkg.inclusions || ['Hotel', 'Meals', 'Transfers'],
          dealDiscount: pkg.dealDiscount || '',
          isFallback: false
        }));
    }

    // Fallback static deals if database is empty
    if (activeFilter === "Top Tours") {
      return staticDeals.map(d => ({ ...d, isFallback: true }));
    }
    const locationKeyword = activeFilter.replace(" Tours", "");
    return staticDeals
      .filter(d => d.location === locationKeyword)
      .map(d => ({ ...d, isFallback: true }));
  };

  const activeDeals = getFilteredDeals();

  // Smooth continuous scroll for marquee cards with pause-on-hover / pause-on-touch
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const container = scrollRef.current;
    if (!wrapper || !container || activeDeals.length < 4) return;

    let isPaused = false;
    let animationFrameId;

    const scroll = () => {
      if (!isPaused) {
        container.scrollLeft += 0.8; // Speed of auto-scrolling
        // Loop seamlessly when half of the scrollWidth is reached (since items are duplicated)
        if (container.scrollLeft >= container.scrollWidth / 2) {
          container.scrollLeft = 0;
        }
      }
      animationFrameId = requestAnimationFrame(scroll);
    };

    const handleMouseEnter = () => { isPaused = true; };
    const handleMouseLeave = () => { isPaused = false; };
    const handleTouchStart = () => { isPaused = true; };
    const handleTouchEnd = () => { isPaused = false; };

    wrapper.addEventListener('mouseenter', handleMouseEnter);
    wrapper.addEventListener('mouseleave', handleMouseLeave);
    wrapper.addEventListener('touchstart', handleTouchStart, { passive: true });
    wrapper.addEventListener('touchend', handleTouchEnd, { passive: true });

    animationFrameId = requestAnimationFrame(scroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (wrapper) {
        wrapper.removeEventListener('mouseenter', handleMouseEnter);
        wrapper.removeEventListener('mouseleave', handleMouseLeave);
        wrapper.removeEventListener('touchstart', handleTouchStart);
        wrapper.removeEventListener('touchend', handleTouchEnd);
      }
    };
  }, [activeDeals]);

  // Reset scroll position to 0 when filter tab changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = 0;
    }
  }, [activeFilter]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = [
    '/images/tropical_beach.png',
    '/images/kashmir_dal_lake.png',
    '/images/kashi_ghats.png',
    '/images/green_bungalow.png',
    '/images/north_india_nature.png'
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      countryCode: '+91',
      phone: '',
      email: '',
      zipCode: '',
      travelDate: '',
      numberOfPax: '2',
      durationOfStay: '',
      needFlight: 'No',
      travelledBefore: 'No',
      comments: '',
      referralNo: '',
    }
  });



  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (whereTo.trim()) {
      navigate(`/packages?search=${encodeURIComponent(whereTo.trim())}`);
    } else {
      navigate('/packages');
    }
  };

  const handleCardClick = (deal) => {
    if (deal.isFallback || !deal.slug) {
      navigate(`/packages?category=${deal.location || 'All'}`);
    } else {
      navigate(`/packages/${deal.slug}`);
    }
  };

  const handleOpenEnquiry = (deal) => {
    setSelectedDealForEnquiry(deal);
  };

  const handleCloseEnquiry = () => {
    setSelectedDealForEnquiry(null);
    setEnquirySuccess(false);
    reset();
  };

  const onSubmitEnquiry = async (formData) => {
    setIsSubmittingEnquiry(true);
    const payload = {
      name: formData.name,
      phone: `${formData.countryCode} ${formData.phone}`,
      email: formData.email || undefined,
      destination: selectedDealForEnquiry.title || selectedDealForEnquiry.name,
      numberOfAdults: Number(formData.numberOfPax),
      numberOfChildren: 0,
      numberOfDays: Number(formData.durationOfStay) || 7,
      referralNo: formData.referralNo || undefined,
      notes: `Interested in Tour: ${selectedDealForEnquiry.title || selectedDealForEnquiry.name}
Travel Date: ${formData.travelDate}
Zip Code: ${formData.zipCode}
Duration: ${formData.durationOfStay} days
Need Flight: ${formData.needFlight}
Travelled with us before: ${formData.travelledBefore}
Comments: ${formData.comments}`,
    };

    try {
      await leadApi.create(payload);
      setEnquirySuccess(true);
      toast.success('Your enquiry has been successfully received!');
    } catch (err) {
      toast.error('Failed to submit enquiry. Please try again.');
    } finally {
      setIsSubmittingEnquiry(false);
    }
  };

  return (
    <div className="pb-16 bg-background">
      {/* 1. Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pt-10">
        <div className="relative overflow-hidden rounded-3xl px-6 pb-16 pt-14 text-center min-h-[460px] flex flex-col items-center justify-center">
          {/* Background Slideshow */}
          {slides.map((slide, idx) => (
            <div
              key={slide}
              className={`absolute inset-0 transition-opacity duration-1000 ${currentSlide === idx ? 'opacity-100' : 'opacity-0'}`}
              style={{
                backgroundImage: `url(${slide})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center 35%',
              }}
            />
          ))}
          <div className="absolute inset-0 bg-black/35" /> {/* Dark overlay */}

          {/* Content overlay */}
          <div className="relative z-10 flex flex-col items-center w-full">
            <span className="inline-block rounded-full bg-white/90 px-5 py-2 text-sm font-semibold text-gray-900 shadow-sm">
              🌟 Trusted by many Happy Travellers
            </span>

            <h1 className="mt-8 text-center leading-tight drop-shadow-sm">
              <span className="block text-xl md:text-2xl font-medium text-white tracking-widest uppercase mb-2">
                Creating Unforgettable Journeys
              </span>
              <span className="block text-6xl md:text-8xl font-extrabold text-white tracking-tight">
                Veda Tours
              </span>
            </h1>

            <p className="mt-6 text-lg text-white/90 md:text-xl drop-shadow-sm text-center">
              Handcrafted pilgrimage &amp; leisure journeys across India — just for you.{" "}
              {dealsAvailable ? (
                <Link to="/deals" className="font-bold text-yellow-300 hover:text-yellow-400 hover:underline">
                  HOT DEALS 🔥
                </Link>
              ) : (
                <Link to="/packages" className="font-bold text-white hover:underline">
                  Explore trips →
                </Link>
              )}
            </p>

            <form onSubmit={handleSearchSubmit} className="mx-auto mt-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-background p-2 shadow-lg md:flex-row md:items-center md:rounded-full">
              <div className="flex flex-1 items-center gap-3 px-5 py-3 md:border-r md:border-border">
                <MapPin className="h-5 w-5 text-foreground/50" />
                <input
                  type="text"
                  placeholder="Where to?"
                  className="w-full bg-transparent text-base text-foreground placeholder:text-foreground/50 focus:outline-none"
                  value={whereTo}
                  onChange={(e) => setWhereTo(e.target.value)}
                />
              </div>
              <div className="flex flex-1 items-center gap-3 px-5 py-3 cursor-default select-none">
                <Calendar className="h-5 w-5 text-foreground/50" />
                <span className="text-base text-foreground/50">Any month</span>
              </div>
              <button type="submit" className="flex items-center justify-center gap-2 rounded-full bg-[#166534] px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-[#14532d] w-full md:w-auto">
                <Search className="h-5 w-5" />
                Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Deals Section */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto">
          {filters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors ${activeFilter === filter
                ? "border-[#2b2b2b] bg-[#2b2b2b] text-white"
                : "border-border bg-background text-foreground/80 hover:border-foreground/30"
                }`}
            >
              {filter}
            </button>
          ))}
          <Link
            to="/packages"
            className="rounded-full bg-[#dcfce7] px-4 py-2 text-sm font-bold whitespace-nowrap text-[#166534] transition-colors hover:bg-[#bbf7d0]"
          >
            View all tours
          </Link>
        </div>

        {activeDeals.length === 0 ? (
          <div className="text-center py-16 text-foreground/50 border border-dashed rounded-2xl mt-10">
            No active tours found for this destination tab.
          </div>
        ) : activeDeals.length < 4 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {activeDeals.map((deal, idx) => (
              <article
                key={`${deal.title}-${idx}`}
                onClick={() => handleCardClick(deal)}
                className="group overflow-hidden rounded-2xl border border-border bg-card cursor-pointer transition-transform duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={deal.image}
                    alt={deal.title}
                    className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-[#166534] px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider">
                    {deal.nights || `${parseInt(deal.days) - 1 || 4} Nights`} / {deal.days || `${parseInt(deal.days) || 5} Days`}
                  </span>
                  {deal.dealDiscount && (
                    <span className="absolute right-12 top-3 rounded bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider shadow-sm z-10">
                      {deal.dealDiscount}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground/70 transition-colors hover:text-[#d81f4a]"
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-[#f5a623] text-[#f5a623]" />
                    <span className="font-semibold text-foreground">{deal.rating || '4.8'}</span>
                    <span className="text-foreground/50">({(deal.reviews || 730).toLocaleString()})</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-base font-bold text-foreground text-balance" style={{ minHeight: '44px' }}>
                    {deal.title}
                  </h3>

                  {deal.location && (
                    <p className="mt-1 text-xs text-foreground/60 flex items-center gap-1 font-semibold">
                      <MapPin size={12} className="text-[#166534]" /> Destination: {deal.location}
                    </p>
                  )}

                  {/* Inclusions */}
                  {(() => {
                    const inclusions = deal.inclusions || ['Hotel', 'Meals', 'Transfers'];
                    const inclusionsStr = inclusions.join(' ').toLowerCase();
                    const hasHotel = inclusionsStr.includes('hotel') || inclusionsStr.includes('stay') || inclusionsStr.includes('accommodation') || inclusionsStr.includes('resort');
                    const hasMeals = inclusionsStr.includes('meal') || inclusionsStr.includes('breakfast') || inclusionsStr.includes('dinner') || inclusionsStr.includes('lunch') || inclusionsStr.includes('food');
                    const hasTransfers = inclusionsStr.includes('transfer') || inclusionsStr.includes('cab') || inclusionsStr.includes('taxi') || inclusionsStr.includes('transport') || inclusionsStr.includes('car') || inclusionsStr.includes('vehicle');

                    return (
                      <div className="flex gap-1.5 mt-3 flex-wrap">
                        {hasHotel && (
                          <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                            <Hotel size={10} className="text-[#166534]" /> Hotel
                          </span>
                        )}
                        {hasMeals && (
                          <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                            <Utensils size={10} className="text-[#166534]" /> Meals
                          </span>
                        )}
                        {hasTransfers && (
                          <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                            <Car size={10} className="text-[#166534]" /> Transfers
                          </span>
                        )}
                      </div>
                    );
                  })()}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-bold" style={{ color: '#166534' }}>Price on Request</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEnquiry(deal);
                      }}
                      className="rounded px-3 py-1.5 text-xs font-bold text-white transition-colors"
                      style={{ background: '#166534' }}
                    >
                      Enquire Now
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div ref={wrapperRef} className="relative w-full group/marquee">
            {/* Left invisible click target (desktop only) */}
            <div
              className="hidden md:block absolute left-0 top-0 bottom-0 w-28 z-20 cursor-w-resize bg-gradient-to-r from-background/30 to-transparent transition-opacity duration-300 opacity-0 group-hover/marquee:opacity-100"
              onClick={() => {
                if (scrollRef.current) {
                  scrollRef.current.scrollBy({ left: -320, behavior: 'smooth' });
                }
              }}
            />

            <div ref={scrollRef} className="marquee-container mt-10">
              <div className="marquee-content">
                {/* Group 1 */}
                <div className="marquee-group">
                  {activeDeals.map((deal, idx) => (
                    <article
                      key={`${deal.title}-${idx}`}
                      onClick={() => handleCardClick(deal)}
                      className="marquee-card group overflow-hidden rounded-2xl border border-border bg-card cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={deal.image}
                          alt={deal.title}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-md bg-[#166534] px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider">
                          {deal.nights || `${parseInt(deal.days) - 1 || 4} Nights`} / {deal.days || `${parseInt(deal.days) || 5} Days`}
                        </span>
                        {deal.dealDiscount && (
                          <span className="absolute right-12 top-3 rounded bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider shadow-sm z-10">
                            {deal.dealDiscount}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground/70 transition-colors hover:text-[#d81f4a]"
                        >
                          <Heart className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-[#f5a623] text-[#f5a623]" />
                          <span className="font-semibold text-foreground">{deal.rating || '4.8'}</span>
                          <span className="text-foreground/50">({(deal.reviews || 730).toLocaleString()})</span>
                        </div>
                        <h3 className="mt-2 line-clamp-2 text-base font-bold text-foreground text-balance" style={{ minHeight: '44px' }}>
                          {deal.title}
                        </h3>

                        {deal.location && (
                          <p className="mt-1 text-xs text-foreground/60 flex items-center gap-1 font-semibold">
                            <MapPin size={12} className="text-[#166534]" /> Destination: {deal.location}
                          </p>
                        )}

                        {/* Inclusions */}
                        {(() => {
                          const inclusions = deal.inclusions || ['Hotel', 'Meals', 'Transfers'];
                          const inclusionsStr = inclusions.join(' ').toLowerCase();
                          const hasHotel = inclusionsStr.includes('hotel') || inclusionsStr.includes('stay') || inclusionsStr.includes('accommodation') || inclusionsStr.includes('resort');
                          const hasMeals = inclusionsStr.includes('meal') || inclusionsStr.includes('breakfast') || inclusionsStr.includes('dinner') || inclusionsStr.includes('lunch') || inclusionsStr.includes('food');
                          const hasTransfers = inclusionsStr.includes('transfer') || inclusionsStr.includes('cab') || inclusionsStr.includes('taxi') || inclusionsStr.includes('transport') || inclusionsStr.includes('car') || inclusionsStr.includes('vehicle');

                          return (
                            <div className="flex gap-1.5 mt-3 flex-wrap">
                              {hasHotel && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Hotel size={10} className="text-[#166534]" /> Hotel
                                </span>
                              )}
                              {hasMeals && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Utensils size={10} className="text-[#166534]" /> Meals
                                </span>
                              )}
                              {hasTransfers && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Car size={10} className="text-[#166534]" /> Transfers
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-sm font-bold" style={{ color: '#166534' }}>Price on Request</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEnquiry(deal);
                            }}
                            className="rounded px-3 py-1.5 text-xs font-bold text-white transition-colors"
                            style={{ background: '#166534' }}
                          >
                            Enquire Now
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Group 2 (Duplicated for seamless infinite loop) */}
                <div className="marquee-group">
                  {activeDeals.map((deal, idx) => (
                    <article
                      key={`${deal.title}-dup-${idx}`}
                      onClick={() => handleCardClick(deal)}
                      className="marquee-card group overflow-hidden rounded-2xl border border-border bg-card cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={deal.image}
                          alt={deal.title}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-md bg-[#166534] px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider">
                          {deal.nights || `${parseInt(deal.days) - 1 || 4} Nights`} / {deal.days || `${parseInt(deal.days) || 5} Days`}
                        </span>
                        {deal.dealDiscount && (
                          <span className="absolute right-12 top-3 rounded bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white uppercase tracking-wider shadow-sm z-10">
                            {deal.dealDiscount}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-background/90 text-foreground/70 transition-colors hover:text-[#d81f4a]"
                        >
                          <Heart className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-1 text-sm">
                          <Star className="h-4 w-4 fill-[#f5a623] text-[#f5a623]" />
                          <span className="font-semibold text-foreground">{deal.rating || '4.8'}</span>
                          <span className="text-foreground/50">({(deal.reviews || 730).toLocaleString()})</span>
                        </div>
                        <h3 className="mt-2 line-clamp-2 text-base font-bold text-foreground text-balance" style={{ minHeight: '44px' }}>
                          {deal.title}
                        </h3>

                        {deal.location && (
                          <p className="mt-1 text-xs text-foreground/60 flex items-center gap-1 font-semibold">
                            <MapPin size={12} className="text-[#166534]" /> Destination: {deal.location}
                          </p>
                        )}

                        {/* Inclusions */}
                        {(() => {
                          const inclusions = deal.inclusions || ['Hotel', 'Meals', 'Transfers'];
                          const inclusionsStr = inclusions.join(' ').toLowerCase();
                          const hasHotel = inclusionsStr.includes('hotel') || inclusionsStr.includes('stay') || inclusionsStr.includes('accommodation') || inclusionsStr.includes('resort');
                          const hasMeals = inclusionsStr.includes('meal') || inclusionsStr.includes('breakfast') || inclusionsStr.includes('dinner') || inclusionsStr.includes('lunch') || inclusionsStr.includes('food');
                          const hasTransfers = inclusionsStr.includes('transfer') || inclusionsStr.includes('cab') || inclusionsStr.includes('taxi') || inclusionsStr.includes('transport') || inclusionsStr.includes('car') || inclusionsStr.includes('vehicle');

                          return (
                            <div className="flex gap-1.5 mt-3 flex-wrap">
                              {hasHotel && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Hotel size={10} className="text-[#166534]" /> Hotel
                                </span>
                              )}
                              {hasMeals && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Utensils size={10} className="text-[#166534]" /> Meals
                                </span>
                              )}
                              {hasTransfers && (
                                <span className="inline-flex items-center gap-1 bg-[#f0fdf4] border border-[#dcfce7] rounded px-2 py-0.5 text-[10px] text-[#166534] font-bold">
                                  <Car size={10} className="text-[#166534]" /> Transfers
                                </span>
                              )}
                            </div>
                          );
                        })()}

                        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                          <span className="text-sm font-bold" style={{ color: '#166534' }}>Price on Request</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEnquiry(deal);
                            }}
                            className="rounded px-3 py-1.5 text-xs font-bold text-white transition-colors"
                            style={{ background: '#166534' }}
                          >
                            Enquire Now
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>

            {/* Right invisible click target (desktop only) */}
            <div
              className="hidden md:block absolute right-0 top-0 bottom-0 w-28 z-20 cursor-e-resize bg-gradient-to-l from-background/30 to-transparent transition-opacity duration-300 opacity-0 group-hover/marquee:opacity-100"
              onClick={() => {
                if (scrollRef.current) {
                  scrollRef.current.scrollBy({ left: 320, behavior: 'smooth' });
                }
              }}
            />
          </div>
        )}
      </section>

      {/* 3. Tours & Cruises Section */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 md:px-10">
        <h2 className="mb-10 text-4xl font-bold tracking-tight text-foreground text-balance">
          Book the Best Tours &amp; River Cruises
        </h2>
        <div className="grid grid-cols-1 gap-x-12 lg:grid-cols-2">
          {/* Left column (North India & West India) */}
          <div>
            {displayRegions.filter(r => r.name === "North India" || r.name === "West India").map((region) => (
              <div key={region.name} className="mb-10 break-inside-avoid">
                <div className="relative flex items-center overflow-hidden rounded-2xl px-6 py-6 min-h-[90px]">
                  <img
                    src={regionImages[region.name] || region.image}
                    alt={region.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/25" />
                  <h3 className="relative z-10 text-3xl font-bold text-white">{region.name}</h3>
                  <div className="relative z-10 ml-auto flex items-center gap-3">
                    <button className="rounded-full border border-white/80 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20">
                      All Adventures
                    </button>
                    {region.discount && (
                      <button className="rounded-full bg-[#d81f4a] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">
                        {`Deals up to ${region.discount}% Off`}
                      </button>
                    )}
                  </div>
                </div>
                <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 px-2 sm:grid-cols-3">
                  {region.destinations.map((destination) => (
                    <li key={destination}>
                      <Link to={`/packages?search=${encodeURIComponent(destination)}`} className="text-base text-foreground/90 transition hover:text-[#166534] hover:underline">
                        {destination}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Right column (South India & East/North-East) */}
          <div>
            {displayRegions.filter(r => r.name !== "North India" && r.name !== "West India").map((region) => (
              <div key={region.name} className="mb-10 break-inside-avoid">
                <div className="relative flex items-center overflow-hidden rounded-2xl px-6 py-6 min-h-[90px]">
                  <img
                    src={regionImages[region.name] || region.image}
                    alt={region.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/25" />
                  <h3 className="relative z-10 text-3xl font-bold text-white">{region.name}</h3>
                  <div className="relative z-10 ml-auto flex items-center gap-3">
                    <button className="rounded-full border border-white/80 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20">
                      All Adventures
                    </button>
                    {region.discount && (
                      <button className="rounded-full bg-[#d81f4a] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95">
                        {`Deals up to ${region.discount}% Off`}
                      </button>
                    )}
                  </div>
                </div>
                <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 px-2 sm:grid-cols-3">
                  {region.destinations.map((destination) => (
                    <li key={destination}>
                      <Link to={`/packages?search=${encodeURIComponent(destination)}`} className="text-base text-foreground/90 transition hover:text-[#166534] hover:underline">
                        {destination}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Travelers Section */}
      <section className="mx-auto max-w-[1400px] px-6 py-16 md:px-10 border-t border-border">
        <h2 className="text-4xl font-bold tracking-tight text-foreground text-balance">
          The Best Tours and Adventures For Everyone
        </h2>
        <p className="mt-4 text-lg text-muted-foreground text-pretty">
          Whether you're travelling solo, as a couple, with family, or in a group - we have the perfect trip waiting.
        </p>
        <div className="mt-14 flex flex-col gap-16">
          {travelers.map((traveler) => {
            const Icon = traveler.icon;
            return (
              <div key={traveler.label} className="flex flex-col gap-8 lg:flex-row lg:gap-16">
                {traveler.imageOnLeft ? (
                  <>
                    <div className="w-full lg:w-1/2">
                      <div className="relative aspect-[4/3] w-full max-w-xl overflow-hidden rounded-2xl">
                        <img
                          src={traveler.image}
                          alt={traveler.alt}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    </div>
                    <div className="flex w-full flex-col justify-center lg:w-1/2">
                      <div className="flex items-center gap-2 text-[#166534]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        <span className="text-lg font-bold">{traveler.label}</span>
                      </div>
                      <h3 className="mt-4 text-3xl font-bold tracking-tight text-foreground text-balance">{traveler.title}</h3>
                      <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">{traveler.description}</p>
                      <div className="mt-8">
                        <Link
                          to="/packages"
                          className="inline-block rounded-full bg-[#f0fdf4] px-7 py-3.5 text-base font-bold text-[#166534] transition-colors hover:bg-[#dcfce7]"
                        >
                          {traveler.cta}
                        </Link>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex w-full flex-col justify-center lg:w-1/2">
                      <div className="flex items-center gap-2 text-[#166534]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        <span className="text-lg font-bold">{traveler.label}</span>
                      </div>
                      <h3 className="mt-4 text-3xl font-bold tracking-tight text-foreground text-balance">{traveler.title}</h3>
                      <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">{traveler.description}</p>
                      <div className="mt-8">
                        <Link
                          to="/packages"
                          className="inline-block rounded-full bg-[#f0fdf4] px-7 py-3.5 text-base font-bold text-[#166534] transition-colors hover:bg-[#dcfce7]"
                        >
                          {traveler.cta}
                        </Link>
                      </div>
                    </div>
                    <div className="w-full lg:w-1/2">
                      <div className="relative aspect-[4/3] w-full max-w-xl overflow-hidden rounded-2xl">
                        <img
                          src={traveler.image}
                          alt={traveler.alt}
                          className="object-cover w-full h-full"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Enquiry Modal Popup */}
      {selectedDealForEnquiry && (
        <div className="veda-modal-overlay">
          <div className="veda-modal-container">
            {/* Header */}
            <div className="veda-modal-header">
              <div className="veda-modal-header-left">
                <h2 className="veda-modal-title">Enquire This Trip</h2>
                <p className="veda-modal-subtitle">
                  {selectedDealForEnquiry.title || selectedDealForEnquiry.name}
                  <span>
                    {selectedDealForEnquiry.days || `${selectedDealForEnquiry.duration?.nights}N / ${selectedDealForEnquiry.duration?.days}D`}
                  </span>
                </p>
              </div>
              <button className="veda-back-btn" onClick={handleCloseEnquiry}>
                <span className="veda-back-icon">
                  <ArrowLeft size={14} />
                </span>
                Back
              </button>
            </div>

            {/* Form Body */}
            <div className="veda-modal-body">
              {enquirySuccess ? (
                <div style={{ textAlign: 'center', padding: '36px' }}>
                  <CheckCircle2 size={48} color="#4caf50" style={{ margin: '0 auto 16px' }} />
                  <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '8px' }}>Enquiry Submitted!</h3>
                  <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>
                    Thank you for your interest. Our travel expert will call you shortly to plan your itinerary.
                  </p>
                  <button className="veda-enquire-btn" style={{ width: 'auto' }} onClick={handleCloseEnquiry}>
                    Close
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmitEnquiry)} className="veda-modal-form">
                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Name</label>
                      <input
                        type="text"
                        placeholder="Name*"
                        required
                        className="veda-modal-input"
                        {...register('name')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Phone</label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <select className="veda-country-code" style={{ height: '40px' }} {...register('countryCode')}>
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                          <option value="+971">+971</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="Phone"
                          required
                          className="veda-modal-input"
                          {...register('phone')}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Email</label>
                      <input
                        type="email"
                        placeholder="Email*"
                        required
                        className="veda-modal-input"
                        {...register('email')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Zip Code</label>
                      <input
                        type="text"
                        placeholder="Zip Code"
                        className="veda-modal-input"
                        {...register('zipCode')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Referral Code (Optional)</label>
                      <input
                        type="text"
                        placeholder="Referral Code"
                        className="veda-modal-input"
                        {...register('referralNo')}
                      />
                    </div>
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">When Do You Want To Travel?</label>
                      <input
                        type="date"
                        className="veda-modal-input"
                        {...register('travelDate')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Number Of Pax</label>
                      <input
                        type="number"
                        placeholder="2"
                        className="veda-modal-input"
                        {...register('numberOfPax')}
                      />
                    </div>
                  </div>

                  <div className="veda-modal-row">
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Duration of Stay (Days)</label>
                      <input
                        type="text"
                        placeholder="e.g. 7"
                        className="veda-modal-input"
                        {...register('durationOfStay')}
                      />
                    </div>
                    <div className="veda-modal-group">
                      <label className="veda-modal-label">Flight Required?</label>
                      <div className="veda-radio-group">
                        <label className="veda-radio-label">
                          <input type="radio" value="Yes" {...register('needFlight')} />
                          Yes
                        </label>
                        <label className="veda-radio-label">
                          <input type="radio" value="No" {...register('needFlight')} />
                          No
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="veda-modal-group">
                    <label className="veda-modal-label">Have You Travelled with veda Travels Before?</label>
                    <div className="veda-radio-group">
                      <label className="veda-radio-label">
                        <input type="radio" value="Yes" {...register('travelledBefore')} />
                        Yes
                      </label>
                      <label className="veda-radio-label">
                        <input type="radio" value="No" {...register('travelledBefore')} />
                        No
                      </label>
                    </div>
                  </div>

                  <div className="veda-modal-group">
                    <label className="veda-modal-label">Add Your Requirements / Customize Trip</label>
                    <textarea
                      placeholder="Special wishes (hotels, SUV cab, guide...)*"
                      required
                      className="veda-modal-textarea"
                      {...register('comments')}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingEnquiry}
                    className="veda-enquire-btn"
                  >
                    {isSubmittingEnquiry ? 'Submitting...' : 'Submit Enquiry'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {showDealsPopup && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '16px'
        }}>
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '400px',
              background: 'linear-gradient(135deg, #166534 0%, #14532d 50%, #166534 100%)',
              borderRadius: '24px',
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(22, 101, 52, 0.4)',
              border: '2px solid #e6a33e',
              padding: '32px',
              textAlign: 'center',
              fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
            }}
          >
            {/* Sparkles decoration */}
            <div style={{ position: 'absolute', top: '16px', left: '24px', color: '#e6a33e', opacity: 0.4 }}>
              <Sparkles size={24} />
            </div>
            <div style={{ position: 'absolute', bottom: '24px', right: '32px', color: '#e6a33e', opacity: 0.4 }}>
              <Sparkles size={20} />
            </div>

            {/* Close Button */}
            <button
              onClick={() => {
                setShowDealsPopup(false);
                sessionStorage.setItem('seenDealsPopup', 'true');
              }}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                color: 'rgba(255, 255, 255, 0.7)',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                fontSize: '20px',
                fontWeight: 'bold',
                lineHeight: 1
              }}
            >
              &times;
            </button>

            {/* Premium Icon Circle */}
            <div
              style={{
                width: '72px',
                height: '72px',
                background: 'linear-gradient(135deg, #e6a33e 0%, #c27d1d 100%)',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 8px 16px rgba(194, 125, 29, 0.3)',
                border: '2px solid #fef08a'
              }}
            >
              <Percent size={32} style={{ color: '#fff', strokeWidth: 2.5 }} />
            </div>

            {/* Label Badge */}
            <span style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#fff',
              fontSize: '10px',
              fontWeight: 800,
              padding: '4px 12px',
              borderRadius: '99px',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '16px'
            }}>
              Limited Special Offer 🎉
            </span>

            {/* Title */}
            <h2 style={{
              fontSize: '28px',
              fontWeight: 800,
              color: '#fff',
              margin: '0 0 12px 0',
              lineHeight: 1.2,
              letterSpacing: '-0.5px'
            }}>
              Exclusive Travel Deals <br /> Are Now Live!
            </h2>

            {/* Description */}
            <p style={{
              fontSize: '14px',
              color: 'rgba(255, 255, 255, 0.85)',
              lineHeight: 1.6,
              margin: '0 auto 28px',
              maxWidth: '320px'
            }}>
              Save big on our highly recommended pilgrimage tours, scenic weekend getaways, and customized retreats.
            </p>

            {/* Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link
                to="/deals"
                onClick={() => {
                  setShowDealsPopup(false);
                  sessionStorage.setItem('seenDealsPopup', 'true');
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: 'linear-gradient(135deg, #e6a33e 0%, #c27d1d 100%)',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  padding: '14px 28px',
                  borderRadius: '99px',
                  boxShadow: '0 4px 10px rgba(194,125,29,0.3)',
                  textDecoration: 'none'
                }}
              >
                Show All Deals <Sparkles size={14} />
              </Link>

              <button
                onClick={() => {
                  setShowDealsPopup(false);
                  sessionStorage.setItem('seenDealsPopup', 'true');
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'rgba(255, 255, 255, 0.7)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                No thanks, keep exploring
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
