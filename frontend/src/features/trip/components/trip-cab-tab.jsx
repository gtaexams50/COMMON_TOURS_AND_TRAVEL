import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateTripCab } from '../hooks/use-trips';
import { Car, Save, Loader2, IndianRupee } from 'lucide-react';

export function TripCabTab({ trip }) {
  const updateCab = useUpdateTripCab();

  const [cab, setCab] = useState({
    providerName: trip.cab?.providerName || '',
    cabType: trip.cab?.cabType || '',
    startDate: trip.cab?.startDate ? new Date(trip.cab.startDate).toISOString().split('T')[0] : '',
    endDate: trip.cab?.endDate ? new Date(trip.cab.endDate).toISOString().split('T')[0] : '',
    driverName: trip.cab?.driverName || '',
    driverPhone: trip.cab?.driverPhone || '',
    vehicleNumber: trip.cab?.vehicleNumber || '',
    costPrice: trip.cab?.costPrice || 0,
    sellingPrice: trip.cab?.sellingPrice || 0,
    notes: trip.cab?.notes || '',
  });

  const handleInputChange = (field, value) => {
    setCab((prev) => ({
      ...prev,
      [field]: field === 'costPrice' || field === 'sellingPrice' ? Number(value) : value,
    }));
  };

  const handleSaveCab = () => {
    updateCab.mutate({
      id: trip._id,
      cab,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Car className="h-4 w-4 text-muted-foreground" />
              Cab Vendor & Driver Logistics
            </CardTitle>
            <CardDescription>Configure transport providers, vehicle details, costings, and driver info.</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={handleSaveCab}
            disabled={updateCab.isPending}
            className="gap-1.5"
          >
            {updateCab.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Cab
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="provider">Provider Name</Label>
              <Input
                id="provider"
                placeholder="e.g. Ola Fleet / Local Vendor"
                value={cab.providerName}
                onChange={(e) => handleInputChange('providerName', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cabType">Vehicle / Cab Type</Label>
              <Input
                id="cabType"
                placeholder="e.g. Ertiga (SUV) / Innova"
                value={cab.cabType}
                onChange={(e) => handleInputChange('cabType', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="driverName">Driver Name</Label>
              <Input
                id="driverName"
                placeholder="Driver full name"
                value={cab.driverName}
                onChange={(e) => handleInputChange('driverName', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="driverPhone">Driver Phone</Label>
              <Input
                id="driverPhone"
                placeholder="Driver phone number"
                value={cab.driverPhone}
                onChange={(e) => handleInputChange('driverPhone', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="vehicleNumber">Vehicle Number</Label>
              <Input
                id="vehicleNumber"
                placeholder="e.g. MH-12-PQ-9999"
                value={cab.vehicleNumber}
                onChange={(e) => handleInputChange('vehicleNumber', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cabStartDate">Service Start Date</Label>
              <Input
                id="cabStartDate"
                type="date"
                value={cab.startDate}
                onChange={(e) => handleInputChange('startDate', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cabEndDate">Service End Date</Label>
              <Input
                id="cabEndDate"
                type="date"
                value={cab.endDate}
                onChange={(e) => handleInputChange('endDate', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cabCost" className="flex items-center gap-0.5">
                Cost Price (₹)
              </Label>
              <Input
                id="cabCost"
                type="number"
                min={0}
                value={cab.costPrice}
                onChange={(e) => handleInputChange('costPrice', e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cabPrice" className="flex items-center gap-0.5">
                Selling Price (₹)
              </Label>
              <Input
                id="cabPrice"
                type="number"
                min={0}
                value={cab.sellingPrice}
                onChange={(e) => handleInputChange('sellingPrice', e.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 md:col-span-3">
              <Label htmlFor="cabNotes">Cab Service Instructions</Label>
              <Textarea
                id="cabNotes"
                placeholder="e.g. Highway tolls excluded, parking charges to be paid directly..."
                value={cab.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="min-h-[80px] resize-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
