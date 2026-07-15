import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/config/api';
import { PageShell } from '@/components/common/page-header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, Plus, X, Trash2, ShieldCheck, MapPin, Users, Car, Image as ImageIcon, Navigation, Compass } from 'lucide-react';
import { toast } from 'sonner';
import { usePackages } from '@/features/package/hooks/use-packages';

export function AdminUserUiPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('contacts');

  // Fetch current user UI configuration
  const { data: settingsData, isLoading } = useQuery({
    queryKey: ['user-ui-settings'],
    queryFn: async () => {
      const response = await api.get('/ui-settings');
      return response.data.data;
    }
  });

  // Mutation to update UI configuration
  const updateSettingsMutation = useMutation({
    mutationFn: async (updatedData) => {
      const response = await api.post('/ui-settings', updatedData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-ui-settings'] });
      toast.success('Website USER UI settings updated successfully!');
    },
    onError: (error) => {
      toast.error(`Update failed: ${getErrorMessage(error)}`);
    }
  });

  // State management for form edits
  const [formData, setFormData] = useState(null);
  const [newPlace, setNewPlace] = useState({ 0: '', 1: '', 2: '', 3: '' }); // Indexed by region index
  const [newGalleryImage, setNewGalleryImage] = useState('');
  const [isUploading, setIsUploading] = useState({});
  const [newTourName, setNewTourName] = useState('');

  // Fetch package list to populate dropdown
  const { data: packagesData } = usePackages({ limit: 100 });
  const allPackages = packagesData?.packages || [];

  // Synchronize dynamic state on fetch complete
  React.useEffect(() => {
    if (settingsData) {
      const cloned = JSON.parse(JSON.stringify(settingsData));
      if (!cloned.topTours) {
        cloned.topTours = [];
      }
      setFormData(cloned);
    }
  }, [settingsData]);

  if (isLoading || !formData) {
    return (
      <PageShell>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </PageShell>
    );
  }

  const handleSave = () => {
    const dataToSave = {
      ...formData,
      topTours: formData.topTours || []
    };
    updateSettingsMutation.mutate(dataToSave);
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const adjustHeight = (el) => {
    if (el) {
      el.style.height = 'auto';
      el.style.height = (el.scrollHeight + 2) + 'px';
    }
  };

  // Team members handlers
  const handleTeamMemberChange = (index, field, value) => {
    const updatedTeam = [...formData.teamMembers];
    updatedTeam[index] = { ...updatedTeam[index], [field]: value };
    setFormData((prev) => ({ ...prev, teamMembers: updatedTeam }));
  };

  const addTeamMember = () => {
    const newMember = {
      name: 'New Member',
      role: 'Staff',
      subrole: 'Assistance',
      initials: 'NM',
      color: '#e0eafc',
      textColor: '#1a56db',
      phone: '+91 XXXXX XXXXX',
      email: 'new@vedatravels.org'
    };
    setFormData((prev) => ({
      ...prev,
      teamMembers: [...prev.teamMembers, newMember]
    }));
  };

  const removeTeamMember = (index) => {
    const updatedTeam = formData.teamMembers.filter((_, idx) => idx !== index);
    setFormData((prev) => ({ ...prev, teamMembers: updatedTeam }));
  };

  // Fleet handlers
  const handleFleetChange = (index, field, value) => {
    const updatedFleet = [...formData.transportFleet];
    updatedFleet[index] = { ...updatedFleet[index], [field]: value };
    setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));
  };

  const handleFleetFeatureChange = (fleetIndex, featureIndex, value) => {
    const updatedFleet = [...formData.transportFleet];
    updatedFleet[fleetIndex].features[featureIndex] = value;
    setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));
  };

  const addFleetFeature = (fleetIndex) => {
    const updatedFleet = [...formData.transportFleet];
    updatedFleet[fleetIndex].features.push('New Feature');
    setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));
  };

  const removeFleetFeature = (fleetIndex, featureIndex) => {
    const updatedFleet = [...formData.transportFleet];
    updatedFleet[fleetIndex].features = updatedFleet[fleetIndex].features.filter((_, idx) => idx !== featureIndex);
    setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));
  };

  // Region destinations/places handlers
  const handleRegionDiscountChange = (index, value) => {
    const updatedRegions = [...formData.regions];
    updatedRegions[index].discount = value;
    setFormData((prev) => ({ ...prev, regions: updatedRegions }));
  };

  const removePlace = (regionIndex, placeIndex) => {
    const updatedRegions = [...formData.regions];
    updatedRegions[regionIndex].destinations = updatedRegions[regionIndex].destinations.filter((_, idx) => idx !== placeIndex);
    setFormData((prev) => ({ ...prev, regions: updatedRegions }));
  };

  const addPlace = (regionIndex) => {
    const placeVal = newPlace[regionIndex]?.trim();
    if (!placeVal) return;

    const updatedRegions = [...formData.regions];
    updatedRegions[regionIndex].destinations.push(placeVal);
    setFormData((prev) => ({ ...prev, regions: updatedRegions }));
    setNewPlace((prev) => ({ ...prev, [regionIndex]: '' }));
  };

  // Gallery handlers
  const addGalleryImage = () => {
    const imgVal = newGalleryImage.trim();
    if (!imgVal) return;
    setFormData((prev) => ({
      ...prev,
      galleryImages: [...prev.galleryImages, imgVal]
    }));
    setNewGalleryImage('');
  };

  const removeGalleryImage = (index) => {
    const updatedGallery = formData.galleryImages.filter((_, idx) => idx !== index);
    setFormData((prev) => ({ ...prev, galleryImages: updatedGallery }));
  };

  // Top Tours handlers
  const addTourName = () => {
    const val = newTourName.trim();
    if (!val) return;
    const current = formData.topTours || [];
    if (current.length >= 10) {
      toast.error('You can add only and atmax 10 places in this list.');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      topTours: [...current, val]
    }));
    setNewTourName('');
  };

  const removeTour = (index) => {
    const current = formData.topTours || [];
    const updated = current.filter((_, idx) => idx !== index);
    setFormData((prev) => ({
      ...prev,
      topTours: updated
    }));
  };

  const moveTour = (index, direction) => {
    const current = [...(formData.topTours || [])];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= current.length) return;
    const temp = current[index];
    current[index] = current[targetIndex];
    current[targetIndex] = temp;
    setFormData((prev) => ({
      ...prev,
      topTours: current
    }));
  };

  // Fleet image upload handlers
  const handleFleetImageUpload = async (fIdx, file) => {
    if (!file) return;
    setIsUploading((prev) => ({ ...prev, [fIdx]: true }));
    const loadingToast = toast.loading('Uploading vehicle image to Cloudinary...');

    const formDataObj = new FormData();
    formDataObj.append('image', file);

    try {
      const response = await api.post('/ui-settings/upload', formDataObj, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const uploadedUrl = response.data.data.url;

      // Update state
      const updatedFleet = [...formData.transportFleet];
      updatedFleet[fIdx].images = [...(updatedFleet[fIdx].images || []), uploadedUrl];
      setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));

      toast.success('Vehicle image uploaded successfully!', { id: loadingToast });
    } catch (error) {
      toast.error(`Upload failed: ${error.response?.data?.message || error.message}`, { id: loadingToast });
    } finally {
      setIsUploading((prev) => ({ ...prev, [fIdx]: false }));
    }
  };

  const handleFleetImageDelete = async (fIdx, imgUrl) => {
    const deletingToast = toast.loading('Removing vehicle image...');
    try {
      await api.post('/ui-settings/delete-image', { url: imgUrl });

      const updatedFleet = [...formData.transportFleet];
      updatedFleet[fIdx].images = updatedFleet[fIdx].images.filter((img) => img !== imgUrl);
      setFormData((prev) => ({ ...prev, transportFleet: updatedFleet }));

      toast.success('Vehicle image removed successfully!', { id: deletingToast });
    } catch (error) {
      toast.error(`Removal failed: ${error.response?.data?.message || error.message}`, { id: deletingToast });
    }
  };

  return (
    <PageShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-5">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#166534]">USER UI CMS Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Dynamically customize contact details, maps, destinations, team members, fleet, and public website configurations.
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={updateSettingsMutation.isPending}
            className="bg-[#166534] hover:bg-[#14532d] text-white flex gap-2 font-bold px-5 py-2.5 rounded-xl self-start md:self-center"
          >
            {updateSettingsMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save All Changes
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid grid-cols-2 md:grid-cols-6 gap-2 h-auto bg-slate-100 p-2 rounded-2xl border mb-6">
            <TabsTrigger value="contacts" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <MapPin size={16} /> Contacts
            </TabsTrigger>
            <TabsTrigger value="regions" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <Navigation size={16} /> Regions
            </TabsTrigger>
            <TabsTrigger value="toptours" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <Compass size={16} /> Top Tours
            </TabsTrigger>
            <TabsTrigger value="team" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <Users size={16} /> Meet Team
            </TabsTrigger>
            <TabsTrigger value="fleet" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <Car size={16} /> Fleet
            </TabsTrigger>
            <TabsTrigger value="gallery" className="rounded-xl flex gap-1.5 py-2.5 font-semibold text-sm">
              <ImageIcon size={16} /> Gallery
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: CONTACTS & OFFICES */}
          <TabsContent value="contacts">
            <Card className="border shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-[#166534]">Office Contact Details & Maps</CardTitle>
                <CardDescription>Configure head office, branch office coordinates, contact numbers, emails and maps.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumbers" className="font-bold">Contact Phone Numbers (Header/Footer)</Label>
                    <Input
                      id="phoneNumbers"
                      value={formData.phoneNumbers}
                      onChange={(e) => handleFieldChange('phoneNumbers', e.target.value)}
                      className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emailAddress" className="font-bold">Support Email Address</Label>
                    <Input
                      id="emailAddress"
                      value={formData.emailAddress}
                      onChange={(e) => handleFieldChange('emailAddress', e.target.value)}
                      className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="headOffice" className="font-bold">Varanasi Head Office Address</Label>
                  <Textarea
                    ref={adjustHeight}
                    id="headOffice"
                    value={formData.headOffice}
                    onChange={(e) => {
                      handleFieldChange('headOffice', e.target.value);
                      adjustHeight(e.target);
                    }}
                    className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534] overflow-hidden resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="branchOffice" className="font-bold">Varanasi Branch Office Address</Label>
                  <Textarea
                    ref={adjustHeight}
                    id="branchOffice"
                    value={formData.branchOffice}
                    onChange={(e) => {
                      handleFieldChange('branchOffice', e.target.value);
                      adjustHeight(e.target);
                    }}
                    className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534] overflow-hidden resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gujaratOffice" className="font-bold">Gujarat Office Address</Label>
                  <Textarea
                    ref={adjustHeight}
                    id="gujaratOffice"
                    value={formData.gujaratOffice}
                    onChange={(e) => {
                      handleFieldChange('gujaratOffice', e.target.value);
                      adjustHeight(e.target);
                    }}
                    className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534] overflow-hidden resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="gujaratMapLink" className="font-bold">Gujarat Office Maps Search Link</Label>
                    <Input
                      id="gujaratMapLink"
                      value={formData.gujaratMapLink}
                      onChange={(e) => handleFieldChange('gujaratMapLink', e.target.value)}
                      className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mapLink" className="font-bold">Google Maps Embed URL (iframe src)</Label>
                    <Input
                      id="mapLink"
                      value={formData.mapLink}
                      onChange={(e) => handleFieldChange('mapLink', e.target.value)}
                      className="rounded-xl border-slate-300 focus:border-[#166534] focus:ring-1 focus:ring-[#166534]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 2: REGIONS & PLACES */}
          <TabsContent value="regions">
            <div className="space-y-6">
              {formData.regions.map((region, rIdx) => (
                <Card key={region.name} className="border shadow-md rounded-2xl">
                  <CardHeader className="bg-slate-50 border-b rounded-t-2xl py-4 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-md font-bold text-[#166534]">{region.name}</CardTitle>
                      <CardDescription>Manage deals and destination places list for {region.name}.</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`disc-${rIdx}`} className="text-xs font-bold text-slate-600 whitespace-nowrap">Deals up to (%):</Label>
                      <Input
                        id={`disc-${rIdx}`}
                        type="text"
                        value={region.discount || ''}
                        onChange={(e) => handleRegionDiscountChange(rIdx, e.target.value)}
                        placeholder="e.g. 64 (Empty to hide capsule)"
                        className="w-32 rounded-xl text-center font-semibold text-xs py-1"
                      />
                    </div>
                  </CardHeader>
                  <CardContent className="pt-5 space-y-4">
                    <div>
                      <Label className="font-bold block mb-2 text-slate-700">Places Listed ({region.destinations.length}):</Label>
                      <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-xl border min-h-[60px]">
                        {region.destinations.map((dest, dIdx) => (
                          <span
                            key={`${dest}-${dIdx}`}
                            className="inline-flex items-center gap-1 bg-[#166534]/10 border border-[#166534]/20 text-[#166534] text-xs font-bold px-3 py-1 rounded-full"
                          >
                            {dest}
                            <button
                              type="button"
                              onClick={() => removePlace(rIdx, dIdx)}
                              className="text-[#166534] hover:text-red-600"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2 items-center">
                      <Input
                        value={newPlace[rIdx] || ''}
                        onChange={(e) => setNewPlace((prev) => ({ ...prev, [rIdx]: e.target.value }))}
                        placeholder="Add new destination/place name..."
                        className="rounded-xl border-slate-300"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addPlace(rIdx);
                          }
                        }}
                      />
                      <Button
                        type="button"
                        onClick={() => addPlace(rIdx)}
                        className="bg-[#166534] hover:bg-[#14532d] text-white rounded-xl font-bold flex gap-1 px-4"
                      >
                        <Plus size={16} /> Add
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 3: MEET OUR TEAM */}
          <TabsContent value="team">
            <Card className="border shadow-md rounded-2xl">
              <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                <div>
                  <CardTitle className="text-lg font-bold text-[#166534]">Team Members</CardTitle>
                  <CardDescription>Customize the team cards shown on the About Us page.</CardDescription>
                </div>
                <Button
                  onClick={addTeamMember}
                  className="bg-[#166534] hover:bg-[#14532d] text-white flex gap-1 font-bold rounded-xl"
                >
                  <Plus size={16} /> Add Member
                </Button>
              </CardHeader>
              <CardContent className="pt-5 space-y-6">
                {formData.teamMembers.map((member, idx) => (
                  <div key={idx} className="p-4 border rounded-2xl bg-slate-50 relative space-y-4">
                    <button
                      type="button"
                      onClick={() => removeTeamMember(idx)}
                      className="absolute right-4 top-4 text-red-600 hover:text-red-800"
                    >
                      <Trash2 size={18} />
                    </button>
                    <h3 className="font-bold text-slate-800">Team Member #{idx + 1}</h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Full Name</Label>
                        <Input
                          value={member.name}
                          onChange={(e) => handleTeamMemberChange(idx, 'name', e.target.value)}
                          className="rounded-xl border-slate-300"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Role Title</Label>
                        <Input
                          value={member.role}
                          onChange={(e) => handleTeamMemberChange(idx, 'role', e.target.value)}
                          className="rounded-xl border-slate-300"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Sub-Role / Expertise</Label>
                        <Input
                          value={member.subrole}
                          onChange={(e) => handleTeamMemberChange(idx, 'subrole', e.target.value)}
                          className="rounded-xl border-slate-300"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Initials (2 letters)</Label>
                        <Input
                          value={member.initials}
                          onChange={(e) => handleTeamMemberChange(idx, 'initials', e.target.value)}
                          className="rounded-xl border-slate-300 text-center uppercase"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Card Background Color</Label>
                        <Input
                          value={member.color}
                          onChange={(e) => handleTeamMemberChange(idx, 'color', e.target.value)}
                          placeholder="e.g. #f0fdf4"
                          className="rounded-xl border-slate-300 font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Initials Text Color</Label>
                        <Input
                          value={member.textColor}
                          onChange={(e) => handleTeamMemberChange(idx, 'textColor', e.target.value)}
                          placeholder="e.g. #166534"
                          className="rounded-xl border-slate-300 font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold">Direct Phone Number</Label>
                        <Input
                          value={member.phone}
                          onChange={(e) => handleTeamMemberChange(idx, 'phone', e.target.value)}
                          className="rounded-xl border-slate-300"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold">Direct Email Address</Label>
                      <Input
                        value={member.email}
                        onChange={(e) => handleTeamMemberChange(idx, 'email', e.target.value)}
                        className="rounded-xl border-slate-300"
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: TRANSPORT & FLEET */}
          <TabsContent value="fleet">
            <div className="space-y-6">
              {formData.transportFleet.map((fleet, fIdx) => (
                <Card key={fIdx} className="border shadow-md rounded-2xl">
                  <CardHeader>
                    <CardTitle className="text-md font-bold text-[#166534]">Fleet Category: {fleet.title}</CardTitle>
                    <CardDescription>Edit descriptions and bullets displayed on Transport page.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label className="font-bold">Description Text</Label>
                      <Textarea
                        rows={3}
                        value={fleet.description}
                        onChange={(e) => handleFleetChange(fIdx, 'description', e.target.value)}
                        className="rounded-xl border-slate-300"
                      />
                    </div>

                    <div>
                      <Label className="font-bold block mb-2">Bullet Highlights:</Label>
                      <div className="space-y-2">
                        {fleet.features.map((feature, featIdx) => (
                          <div key={featIdx} className="flex gap-2 items-center">
                            <Input
                              value={feature}
                              onChange={(e) => handleFleetFeatureChange(fIdx, featIdx, e.target.value)}
                              className="rounded-xl border-slate-300"
                            />
                            <button
                              type="button"
                              onClick={() => removeFleetFeature(fIdx, featIdx)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <X size={18} />
                            </button>
                          </div>
                        ))}
                      </div>
                      <Button
                        type="button"
                        onClick={() => addFleetFeature(fIdx)}
                        variant="outline"
                        className="mt-3 gap-1 rounded-xl text-xs"
                      >
                        <Plus size={14} /> Add Highlight Bullet
                      </Button>
                    </div>

                    {/* Fleet Vehicle Images section */}
                    <div className="space-y-3 pt-4 border-t">
                      <Label className="font-bold block">Vehicle Images ({fleet.images?.length || 0})</Label>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {fleet.images?.map((imgUrl, imgIdx) => (
                          <div key={imgIdx} className="relative group border rounded-xl overflow-hidden bg-slate-100 aspect-video shadow-xs">
                            <img
                              src={imgUrl}
                              alt={`${fleet.title} ${imgIdx}`}
                              className="object-cover w-full h-full"
                              onError={(e) => { e.target.src = '/deals/egypt.png'; }}
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <button
                                type="button"
                                onClick={() => handleFleetImageDelete(fIdx, imgUrl)}
                                className="bg-red-600 hover:bg-red-700 text-white rounded-lg p-1.5 font-bold"
                                title="Delete image"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                        
                        {/* Image upload zone */}
                        <div className="border border-dashed border-slate-300 hover:border-[#166534] rounded-xl flex flex-col justify-center items-center p-4 bg-white hover:bg-slate-50/50 transition-colors aspect-video relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleFleetImageUpload(fIdx, file);
                              }
                            }}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            disabled={isUploading[fIdx]}
                          />
                          {isUploading[fIdx] ? (
                            <Loader2 className="h-6 w-6 animate-spin text-[#166534]" />
                          ) : (
                            <>
                              <ImageIcon className="h-5 w-5 text-slate-400" />
                              <span className="text-[10px] text-slate-500 font-semibold mt-1">Upload Image</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 5: GALLERY IMAGES */}
          <TabsContent value="gallery">
            <Card className="border shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-[#166534]">Gallery Images Management</CardTitle>
                <CardDescription>Configure the dynamic list of nature photo paths displayed in the public gallery.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex gap-2 items-center">
                  <Input
                    value={newGalleryImage}
                    onChange={(e) => setNewGalleryImage(e.target.value)}
                    placeholder="Enter image asset path (e.g. /images/gulmarg_snow.png)..."
                    className="rounded-xl border-slate-300"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addGalleryImage();
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={addGalleryImage}
                    className="bg-[#166534] hover:bg-[#14532d] text-white rounded-xl font-bold flex gap-1 px-4"
                  >
                    <Plus size={16} /> Add Image
                  </Button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  {formData.galleryImages.map((img, idx) => (
                    <div key={idx} className="relative group border rounded-2xl overflow-hidden bg-slate-50 aspect-video shadow-sm">
                      <img
                        src={img}
                        alt={`Gallery ${idx}`}
                        className="object-cover w-full h-full"
                        onError={(e) => { e.target.src = '/deals/egypt.png'; }}
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(idx)}
                          className="bg-red-600 hover:bg-red-800 text-white rounded-xl p-2 font-bold"
                          title="Delete image path"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <span className="absolute bottom-1 left-2 text-[10px] bg-black/70 text-white px-2 py-0.5 rounded font-mono truncate max-w-[90%]">
                        {img.split('/').pop()}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 6: TOP TOURS */}
          <TabsContent value="toptours">
            <Card className="border shadow-md rounded-2xl">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-[#166534]">Top Tours Config</CardTitle>
                <CardDescription>Configure package names appearing under the "Top 10 Tours" navigation menu.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-3 items-end bg-slate-50 p-4 rounded-xl border">
                  <div className="flex-1 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Choose from Existing Packages</Label>
                    <select
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#166534] focus:outline-none"
                      onChange={(e) => {
                        if (e.target.value) {
                          setNewTourName(e.target.value);
                          e.target.value = '';
                        }
                      }}
                    >
                      <option value="">-- Select a package --</option>
                      {allPackages.map((pkg) => (
                        <option key={pkg._id} value={pkg.name}>
                          {pkg.name} ({pkg.category})
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex-1 space-y-1.5">
                    <Label className="text-xs font-bold text-slate-700">Or Type Custom Name</Label>
                    <Input
                      value={newTourName}
                      onChange={(e) => setNewTourName(e.target.value)}
                      placeholder="e.g. Golden Triangle Tour"
                      className="rounded-xl border-slate-300"
                    />
                  </div>

                  <Button
                    type="button"
                    onClick={addTourName}
                    className="bg-[#166534] hover:bg-[#14532d] text-white rounded-xl font-bold flex gap-1 px-4 h-10 shrink-0"
                  >
                    <Plus size={16} /> Add Tour
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label className="font-bold text-slate-700">Dropdown List ({ (formData.topTours || []).length })</Label>
                  { (formData.topTours || []).length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">No tours configured. Add some above.</p>
                  ) : (
                    <div className="border rounded-2xl divide-y divide-slate-100 bg-white overflow-hidden shadow-xs">
                      { (formData.topTours || []).map((tourName, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3.5 hover:bg-slate-50/50 transition-colors">
                          <span className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-600">
                              {idx + 1}
                            </span>
                            {tourName}
                          </span>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => moveTour(idx, -1)}
                              disabled={idx === 0}
                              className="h-8 w-8 text-slate-500 hover:text-slate-700 font-bold"
                            >
                              ↑
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => moveTour(idx, 1)}
                              disabled={idx === (formData.topTours || []).length - 1}
                              className="h-8 w-8 text-slate-500 hover:text-slate-700 font-bold"
                            >
                              ↓
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              onClick={() => removeTour(idx)}
                              className="h-8 w-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageShell>
  );
}
