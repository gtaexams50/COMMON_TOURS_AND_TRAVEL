import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Trash2, 
  Loader2, 
  Save, 
  FileText, 
  DollarSign, 
  Building, 
  Car, 
  Image as ImageIcon, 
  List, 
  ShieldCheck, 
  Compass, 
  GripVertical,
  ChevronRight,
  ArrowRightLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageUploader } from './image-uploader';

const PACKAGE_CATEGORIES = [
  'Religious Tours',
  'Family Tours',
  'Honeymoon Tours',
  'Adventure Tours',
  'Hill Stations',
  'Beach Holidays',
  'Wildlife Tours',
  'Custom Tours',
];

const TABS = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'pricing', label: 'Pricing Settings', icon: DollarSign },
  { id: 'itinerary', label: 'Itinerary Days', icon: Compass },
  { id: 'gallery', label: 'Gallery Uploads', icon: ImageIcon },
  { id: 'inclusions', label: 'Inclusions & Exclusions', icon: List },
  { id: 'policies', label: 'Policies & T&C', icon: ShieldCheck },
];

export function CreatePackageWizard({ initialData, onSave, isSaving }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeDayIdx, setActiveDayIdx] = useState(0);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: initialData || {
      name: '',
      shortDescription: '',
      overview: '',
      category: 'Family Tours',
      duration: { nights: 1, days: 2 },
      startingLocation: '',
      endingLocation: '',
      highlights: [''],
      coverImage: '',
      bannerImage: '',
      gallery: [],
      route: [{ destinationName: '', nights: 1 }],
      itinerary: [
        { 
          dayNumber: 1, 
          title: 'Arrival & Welcome', 
          description: 'Airport pickup and hotel transfer.', 
          meals: ['Breakfast'],
          destination: '',
          hotel: '',
          image: '',
          mapLink: '',
          activities: []
        }
      ],
      price: 0,
      hotels: [],
      vehicles: [],
      inclusions: ['Hotels', 'Breakfast', 'Transfers'],
      exclusions: ['Flights', 'Lunch', 'GST'],
      faqs: [],
      policies: {
        booking: '30% advance deposit required to confirm the booking.',
        cancellation: 'No cancellations allowed within 7 days of departure.',
        refund: 'Refunds processed within 5 to 7 working bank business days.',
        terms: 'Rates subject to change based on seasonality.',
        notes: '',
      },
      status: 'DRAFT',
      isTopPackage: false,
      dealDiscount: '',
    },
  });

  // Watch fields
  const highlights = watch('highlights') || [''];
  const route = watch('route') || [];
  const itinerary = watch('itinerary') || [];
  const inclusions = watch('inclusions') || [];
  const exclusions = watch('exclusions') || [];
  const hotels = watch('hotels') || [];
  const vehicles = watch('vehicles') || [];

  // highlights list handlers
  const handleAddHighlight = () => setValue('highlights', [...highlights, '']);
  const handleRemoveHighlight = (idx) => setValue('highlights', highlights.filter((_, i) => i !== idx));

  // route stops handlers
  const handleAddRouteStop = () => setValue('route', [...route, { destinationName: '', nights: 1 }]);
  const handleRemoveRouteStop = (idx) => setValue('route', route.filter((_, i) => i !== idx));

  // inclusions / exclusions handlers
  const handleAddInclusion = () => setValue('inclusions', [...inclusions, '']);
  const handleRemoveInclusion = (idx) => setValue('inclusions', inclusions.filter((_, i) => i !== idx));
  const handleAddExclusion = () => setValue('exclusions', [...exclusions, '']);
  const handleRemoveExclusion = (idx) => setValue('exclusions', exclusions.filter((_, i) => i !== idx));



  // Days list handlers
  const handleAddDay = () => {
    const nextDayNum = itinerary.length + 1;
    setValue('itinerary', [
      ...itinerary,
      {
        dayNumber: nextDayNum,
        title: `Day ${nextDayNum} Schedule`,
        description: '',
        meals: ['Breakfast'],
        destination: '',
        hotel: '',
        image: '',
        mapLink: '',
        activities: []
      }
    ]);
    setActiveDayIdx(itinerary.length);
  };

  const handleRemoveDay = (idx) => {
    if (itinerary.length <= 1) return;
    const filtered = itinerary.filter((_, i) => i !== idx);
    const updated = filtered.map((day, i) => ({ ...day, dayNumber: i + 1 }));
    setValue('itinerary', updated);
    setActiveDayIdx(Math.max(0, idx - 1));
  };

  // Day native drag-and-drop
  const handleDragStartDay = (e, index) => {
    e.dataTransfer.setData('dayIndex', index.toString());
  };

  const handleDropDay = (e, targetIndex) => {
    const sourceIndex = Number(e.dataTransfer.getData('dayIndex'));
    if (sourceIndex === targetIndex) return;

    const list = [...itinerary];
    const [removed] = list.splice(sourceIndex, 1);
    list.splice(targetIndex, 0, removed);
    
    const updated = list.map((day, idx) => ({ ...day, dayNumber: idx + 1 }));
    setValue('itinerary', updated);
    setActiveDayIdx(targetIndex);
  };

  // Sub-activities handlers
  const handleAddActivity = (dayIdx) => {
    const updated = [...itinerary];
    const dayObj = { ...updated[dayIdx] };
    const activities = [...(dayObj.activities || [])];
    activities.push({
      type: 'Sightseeing',
      title: '',
      time: '',
      description: '',
      image: ''
    });
    dayObj.activities = activities;
    updated[dayIdx] = dayObj;
    setValue('itinerary', updated);
  };

  const handleRemoveActivity = (dayIdx, actIdx) => {
    const updated = [...itinerary];
    const dayObj = { ...updated[dayIdx] };
    dayObj.activities = (dayObj.activities || []).filter((_, i) => i !== actIdx);
    updated[dayIdx] = dayObj;
    setValue('itinerary', updated);
  };

  // Activity drag-and-drop
  const handleDragStartActivity = (e, dayIdx, actIdx) => {
    e.dataTransfer.setData('dayIdx', dayIdx.toString());
    e.dataTransfer.setData('actIdx', actIdx.toString());
  };

  const handleDropActivity = (e, dayIdx, targetActIdx) => {
    const sourceDayIdx = Number(e.dataTransfer.getData('dayIdx'));
    const sourceActIdx = Number(e.dataTransfer.getData('actIdx'));
    if (sourceDayIdx !== dayIdx) return;
    if (sourceActIdx === targetActIdx) return;

    const dayObj = itinerary[dayIdx];
    const activities = [...(dayObj.activities || [])];
    const [removed] = activities.splice(sourceActIdx, 1);
    activities.splice(targetActIdx, 0, removed);

    const updated = [...itinerary];
    updated[dayIdx] = { ...dayObj, activities };
    setValue('itinerary', updated);
  };

  // Meals checkbox helper
  const handleMealCheckboxChange = (dayIdx, mealName, checked) => {
    const updated = [...itinerary];
    const dayObj = { ...updated[dayIdx] };
    let currentMeals = [...(dayObj.meals || [])];
    if (checked) {
      if (!currentMeals.includes(mealName)) currentMeals.push(mealName);
    } else {
      currentMeals = currentMeals.filter(m => m !== mealName);
    }
    dayObj.meals = currentMeals;
    updated[dayIdx] = dayObj;
    setValue('itinerary', updated);
  };

  const handleSave = (data) => {
    const payload = {
      ...data,
      price: Number(data.price) || 0,
      highlights: highlights.filter(Boolean),
      inclusions: inclusions.filter(Boolean),
      exclusions: exclusions.filter(Boolean),
      route: (data.route || []).filter((r) => r.destinationName && r.destinationName.trim() !== ''),
      faqs: [],
    };
    onSave(payload);
  };

  return (
    <div className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[620px]">
      
      {/* 1. Left Sidebar Navigation */}
      <aside className="w-full md:w-[220px] bg-slate-50 border-r border-slate-100 p-4 flex flex-col justify-between border-b md:border-b-0">
        <div className="space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-3 px-2">Builder Steps</p>
          <nav className="space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-150 ${
                    isActive 
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-200/60 hidden md:block">
          <div className="space-y-1 px-2">
            <Label className="text-[9px] uppercase font-bold text-slate-400">Package Status</Label>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant={watch('status') === 'PUBLISHED' ? 'success' : 'outline'}
                className="cursor-pointer text-[10px] rounded-full"
                onClick={() => setValue('status', watch('status') === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED')}
              >
                {watch('status')}
              </Badge>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Right Content pane */}
      <div className="flex-1 p-6 flex flex-col justify-between space-y-8 bg-white min-w-0">
        <form onSubmit={handleSubmit(handleSave)} className="flex-1 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-800">Basic Information</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Input title summary and route parameters.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="name">Package Name *</Label>
                    <Input id="name" placeholder="e.g. Magical Kerala Premium Escape" required {...register('name')} />
                  </div>

                  <div className="space-y-1.5">
                    <Label>Theme Category *</Label>
                    <Select
                      value={watch('category')}
                      onValueChange={(v) => setValue('category', v)}
                    >
                      <SelectTrigger className="bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PACKAGE_CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2 grid-cols-2">
                    <div className="space-y-1">
                      <Label>Nights Count</Label>
                      <Input type="number" min={0} {...register('duration.nights')} />
                    </div>
                    <div className="space-y-1">
                      <Label>Days Count</Label>
                      <Input type="number" min={1} {...register('duration.days')} />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="startingLoc">Starting Station *</Label>
                    <Input id="startingLoc" placeholder="e.g. Kochi" required {...register('startingLocation')} />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="endingLoc">Ending Station *</Label>
                    <Input id="endingLoc" placeholder="e.g. Trivandrum" required {...register('endingLocation')} />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="shortDesc">Short description (For list view)</Label>
                    <Input id="shortDesc" placeholder="e.g. 5 Nights family tour package covering houseboat..." {...register('shortDescription')} />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="overview">Tour Overview narrative</Label>
                    <Textarea id="overview" placeholder="Detailed tour welcome pitch..." {...register('overview')} className="min-h-[100px]" />
                  </div>
                </div>

                {/* Highlights dynamic tags */}
                <div className="space-y-3 pt-3 border-t">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold text-xs text-slate-700">Tour Highlights & Key features</Label>
                    <Button type="button" variant="outline" size="sm" onClick={handleAddHighlight} className="h-7 text-xs gap-1">
                      <Plus className="h-3 w-3" /> Add Highlight
                    </Button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {highlights.map((hl, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          placeholder="e.g. Houseboat Stay / Sunset boat cruise"
                          value={hl}
                          onChange={(e) => {
                            const updated = [...highlights];
                            updated[idx] = e.target.value;
                            setValue('highlights', updated);
                          }}
                        />
                        <Button type="button" variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-rose-500" onClick={() => handleRemoveHighlight(idx)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PRICING TAB */}
            {activeTab === 'pricing' && (
              <motion.div
                key="pricing"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-800">Pricing Settings</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Manage rates, discounts, and promotional placement tags.</p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="price">Base Package Price (₹) *</Label>
                    <Input id="price" type="number" min={0} placeholder="e.g. 24999" required {...register('price')} />
                    <p className="text-[10px] text-muted-foreground">Standard pricing shown to customers on detail catalogs.</p>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="dealDiscount">Deal Discount Badge capsule (Optional)</Label>
                    <Input id="dealDiscount" placeholder="e.g. 15% OFF, Hot Deal" {...register('dealDiscount')} />
                    <p className="text-[10px] text-rose-500 font-medium">Adding a discount badge dynamically marks this card with a red promo pill badge.</p>
                  </div>

                  <div className="flex items-start gap-3 border rounded-xl p-4 bg-slate-50/50 sm:col-span-2">
                    <input
                      type="checkbox"
                      id="isTopPackage"
                      checked={watch('isTopPackage') || false}
                      onChange={(e) => setValue('isTopPackage', e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <div className="grid gap-1 leading-none">
                      <Label htmlFor="isTopPackage" className="cursor-pointer font-bold text-slate-700">
                        Feature inside Homepage Hot Deals Carousel
                      </Label>
                      <p className="text-xs text-slate-400">
                        Check this box to highlight this package inside the primary dynamic front sliders.
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ITINERARY TAB WITH SIDEBAR COMPACT LIST */}
            {activeTab === 'itinerary' && (
              <motion.div
                key="itinerary"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-800">Itinerary Planner</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Drag-and-drop days to sort. Paste map links and list sub-activities.</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-6 border rounded-xl overflow-hidden min-h-[450px]">
                  
                  {/* Days list sidebar column */}
                  <div className="w-full lg:w-[180px] bg-slate-50/70 border-r p-3 space-y-2 flex flex-col justify-between shrink-0">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-2">Itinerary Days</p>
                      
                      <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                        {itinerary.map((day, idx) => (
                          <div
                            key={idx}
                            draggable
                            onDragStart={(e) => handleDragStartDay(e, idx)}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => handleDropDay(e, idx)}
                            onClick={() => setActiveDayIdx(idx)}
                            className={`flex items-center justify-between p-2 rounded-lg border text-xs font-semibold cursor-pointer transition-all duration-150 ${
                              activeDayIdx === idx
                                ? 'bg-white border-emerald-500 text-emerald-800 shadow-sm'
                                : 'bg-white/60 border-slate-100 text-slate-600 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="cursor-grab text-slate-400 active:cursor-grabbing">
                                <GripVertical className="h-3.5 w-3.5" />
                              </span>
                              <span className="truncate">Day {day.dayNumber}: {day.title || 'Untitled'}</span>
                            </div>
                            {itinerary.length > 1 && (
                              <button
                                type="button"
                                className="text-slate-400 hover:text-rose-600 p-0.5 rounded transition-colors"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveDay(idx);
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={handleAddDay} className="h-8 text-xs gap-1 border-dashed mt-3">
                      <Plus className="h-3.5 w-3.5" /> Add Day
                    </Button>
                  </div>

                  {/* Day Content Editor */}
                  <div className="flex-1 p-5 space-y-5 bg-white">
                    {itinerary[activeDayIdx] ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between pb-2 border-b">
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                            Editing Day {itinerary[activeDayIdx].dayNumber}
                          </span>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Day Title *</Label>
                            <Input
                              placeholder="e.g. Arrival at Kochi and Transfer to Munnar"
                              required
                              {...register(`itinerary.${activeDayIdx}.title`)}
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Destination Stop (📍 Place)</Label>
                            <Input
                              placeholder="e.g. Munnar"
                              {...register(`itinerary.${activeDayIdx}.destination`)}
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Hotel / Accommodation Name</Label>
                            <Input
                              placeholder="e.g. Hotel ABC / Houseboat Deluxe"
                              {...register(`itinerary.${activeDayIdx}.hotel`)}
                            />
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Day Description narrative *</Label>
                            <Textarea
                              placeholder="What will the customer do on this day?..."
                              required
                              {...register(`itinerary.${activeDayIdx}.description`)}
                              className="min-h-[80px]"
                            />
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs">Meals Included</Label>
                            <div className="flex gap-4 mt-1">
                              {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                                <label key={meal} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer font-semibold">
                                  <input
                                    type="checkbox"
                                    checked={(itinerary[activeDayIdx].meals || []).includes(meal)}
                                    onChange={(e) => handleMealCheckboxChange(activeDayIdx, meal, e.target.checked)}
                                    className="h-3.5 w-3.5 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                  />
                                  {meal}
                                </label>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1 sm:col-span-2">
                            <Label className="text-xs font-semibold">Google Maps Link</Label>
                            <Input
                              placeholder="Paste Google Maps Shared Link..."
                              {...register(`itinerary.${activeDayIdx}.mapLink`)}
                            />
                          </div>
                        </div>

                        {/* Activities nested builder inside Day Card */}
                        <div className="space-y-3 pt-4 border-t mt-4">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-bold text-slate-800">Day Sub-Activities / Schedule</Label>
                            <Button type="button" variant="outline" size="sm" onClick={() => handleAddActivity(activeDayIdx)} className="h-7 text-xs gap-1">
                              <Plus className="h-3 w-3" /> Add Activity
                            </Button>
                          </div>

                          {(itinerary[activeDayIdx].activities || []).length === 0 ? (
                            <p className="text-[11px] text-slate-400 italic">No specific sub-activities registered for this day stop. Click Add Activity to outline timeline details.</p>
                          ) : (
                            <div className="space-y-3">
                              {(itinerary[activeDayIdx].activities || []).map((act, actIdx) => (
                                <div
                                  key={actIdx}
                                  draggable
                                  onDragStart={(e) => handleDragStartActivity(e, activeDayIdx, actIdx)}
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={(e) => handleDropActivity(e, activeDayIdx, actIdx)}
                                  className="border rounded-xl p-3.5 bg-slate-50/50 space-y-3 relative flex gap-3 items-start group"
                                >
                                  <span className="cursor-grab text-slate-400 active:cursor-grabbing mt-1.5 shrink-0">
                                    <GripVertical className="h-3.5 w-3.5" />
                                  </span>

                                  <div className="flex-1 grid gap-3 sm:grid-cols-3">
                                    <div className="space-y-1">
                                      <Label className="text-[10px]">Activity Type</Label>
                                      <Select
                                        value={act.type}
                                        onValueChange={(val) => {
                                          setValue(`itinerary.${activeDayIdx}.activities.${actIdx}.type`, val);
                                        }}
                                      >
                                        <SelectTrigger className="bg-white h-8 text-[11px]"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="Sightseeing">Sightseeing</SelectItem>
                                          <SelectItem value="Transfer">Transfer</SelectItem>
                                          <SelectItem value="Meal">Meal</SelectItem>
                                          <SelectItem value="Adventure">Adventure</SelectItem>
                                          <SelectItem value="Free Time">Free Time</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <div className="space-y-1">
                                      <Label className="text-[10px]">Schedule Time (Optional)</Label>
                                      <Input
                                        placeholder="e.g. 10:00 AM"
                                        {...register(`itinerary.${activeDayIdx}.activities.${actIdx}.time`)}
                                        className="bg-white h-8 text-[11px]"
                                      />
                                    </div>

                                    <div className="space-y-1">
                                      <Label className="text-[10px]">Activity Title *</Label>
                                      <Input
                                        placeholder="e.g. Tea Museum Tour"
                                        required
                                        {...register(`itinerary.${activeDayIdx}.activities.${actIdx}.title`)}
                                        className="bg-white h-8 text-[11px]"
                                      />
                                    </div>

                                    <div className="space-y-1 sm:col-span-3">
                                      <Label className="text-[10px]">Activity Description</Label>
                                      <Input
                                        placeholder="e.g. Guided visit to Munnar tea leaf gardens..."
                                        {...register(`itinerary.${activeDayIdx}.activities.${actIdx}.description`)}
                                        className="bg-white h-8 text-[11px]"
                                      />
                                    </div>

                                    <div className="space-y-1 sm:col-span-3">
                                      <Label className="text-[10px]">Activity Photo (Optional)</Label>
                                      <ImageUploader
                                        label="Activity Image"
                                        value={act.image || ''}
                                        onChange={(url) => {
                                          setValue(`itinerary.${activeDayIdx}.activities.${actIdx}.image`, url);
                                        }}
                                      />
                                    </div>
                                  </div>

                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-rose-500 hover:text-rose-700 h-7 w-7 mt-1 shrink-0"
                                    onClick={() => handleRemoveActivity(activeDayIdx, actIdx)}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">No Day stop active. Add a day to plan itinerary schedules.</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}



            {/* GALLERY UPLOADS */}
            {activeTab === 'gallery' && (
              <motion.div
                key="gallery"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-800">Gallery Uploads</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Add high resolution photos to capture travelers attention.</p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <ImageUploader
                    label="Cover Image (Card display)*"
                    value={watch('coverImage')}
                    onChange={(url) => setValue('coverImage', url)}
                  />

                  <ImageUploader
                    label="Banner Detail Page Image"
                    value={watch('bannerImage')}
                    onChange={(url) => setValue('bannerImage', url)}
                  />
                </div>
              </motion.div>
            )}

            {/* INCLUSIONS & EXCLUSIONS */}
            {activeTab === 'inclusions' && (
              <motion.div
                key="inclusions"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="grid gap-6 sm:grid-cols-2"
              >
                {/* Inclusions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold text-emerald-700">Inclusions List</Label>
                    <Button type="button" variant="outline" size="sm" onClick={handleAddInclusion} className="h-7 text-xs gap-1">
                      <Plus className="h-3 w-3" /> Add Inclusion
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {inclusions.map((inc, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          placeholder="e.g. 3-Star Hotels room"
                          value={inc}
                          onChange={(e) => {
                            const updated = [...inclusions];
                            updated[idx] = e.target.value;
                            setValue('inclusions', updated);
                          }}
                        />
                        <Button type="button" variant="ghost" size="icon" className="text-rose-500 shrink-0 h-9 w-9" onClick={() => handleRemoveInclusion(idx)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Exclusions */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-semibold text-rose-700">Exclusions List</Label>
                    <Button type="button" variant="outline" size="sm" onClick={handleAddExclusion} className="h-7 text-xs gap-1">
                      <Plus className="h-3 w-3" /> Add Exclusion
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {exclusions.map((ex, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <Input
                          placeholder="e.g. Flights / Tips / Personal Expenses"
                          value={ex}
                          onChange={(e) => {
                            const updated = [...exclusions];
                            updated[idx] = e.target.value;
                            setValue('exclusions', updated);
                          }}
                        />
                        <Button type="button" variant="ghost" size="icon" className="text-rose-500 shrink-0 h-9 w-9" onClick={() => handleRemoveExclusion(idx)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}


            {/* POLICIES TAB */}
            {activeTab === 'policies' && (
              <motion.div
                key="policies"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-base font-bold text-slate-800">Policies & Terms</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">Input legal terms, booking disclaimers, and refund policies.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="bookingPol">Booking Policy</Label>
                    <Textarea id="bookingPol" placeholder="Advance deposit rules..." {...register('policies.booking')} className="min-h-[90px]" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cancelPol">Cancellation Policy</Label>
                    <Textarea id="cancelPol" placeholder="Cancellation deductions timelines..." {...register('policies.cancellation')} className="min-h-[90px]" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="refundPol">Refund Policy</Label>
                    <Textarea id="refundPol" placeholder="Bank process times..." {...register('policies.refund')} className="min-h-[90px]" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="termsPol">Terms & Conditions</Label>
                    <Textarea id="termsPol" placeholder="Disclaimer clauses..." {...register('policies.terms')} className="min-h-[90px]" />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="notesPol">Special Notes / Inclusions Summary</Label>
                    <Textarea id="notesPol" placeholder="Extra pointers..." {...register('policies.notes')} className="min-h-[70px]" />
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </form>

        {/* 3. Sticky bottom action footer */}
        <div className="border-t pt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider hidden sm:inline">Active Tab:</span>
            <Badge variant="secondary" className="capitalize text-[10px] py-0.5 px-2.5 rounded-full">
              {activeTab.replace('_', ' ')}
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={() => {
                // Find index of current tab and navigate prev
                const idx = TABS.findIndex(t => t.id === activeTab);
                if (idx > 0) setActiveTab(TABS[idx - 1].id);
              }}
              className="gap-1 h-9 text-xs rounded-full px-4"
            >
              Previous
            </Button>

            {activeTab !== TABS[TABS.length - 1].id ? (
              <Button
                type="button"
                onClick={() => {
                  const idx = TABS.findIndex(t => t.id === activeTab);
                  if (idx < TABS.length - 1) setActiveTab(TABS[idx + 1].id);
                }}
                className="gap-1 h-9 text-xs rounded-full px-4 bg-slate-800 text-white hover:bg-slate-900"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : null}

            <Button
              type="button"
              disabled={isSaving}
              onClick={handleSubmit(handleSave)}
              className="gap-1.5 h-9 text-xs bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-5 shadow-sm"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save Package Template
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
