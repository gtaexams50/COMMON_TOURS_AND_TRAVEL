import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useUpdateTripHotels } from '../hooks/use-trips';
import { Hotel, Save, Loader2, IndianRupee, ArrowRight } from 'lucide-react';

export function TripHotelsTab({ trip }) {
  const updateHotels = useUpdateTripHotels();
  const stops = trip.route || [];

  // Local state initialized with existing bookings, mapping by stop index/name
  const [hotels, setHotels] = useState(
    stops.map((stop) => {
      const existing = trip.hotels?.find((h) => h.destinationName === stop.destinationName) || {};
      return {
        destinationName: stop.destinationName,
        hotelName: existing.hotelName || '',
        roomType: existing.roomType || '',
        roomCount: existing.roomCount || 1,
        costPrice: existing.costPrice || 0,
        sellingPrice: existing.sellingPrice || 0,
        status: existing.status || 'PENDING',
      };
    })
  );

  const handleInputChange = (idx, field, value) => {
    const updated = [...hotels];
    updated[idx] = {
      ...updated[idx],
      [field]: field === 'roomCount' || field === 'costPrice' || field === 'sellingPrice' ? Number(value) : value,
    };
    setHotels(updated);
  };

  const handleSaveHotels = () => {
    updateHotels.mutate({
      id: trip._id,
      hotels,
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Hotel className="h-4 w-4 text-muted-foreground" />
              Hotel Bookings & Costings
            </CardTitle>
            <CardDescription>Assign hotels and specify costings per itinerary stop.</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={handleSaveHotels}
            disabled={updateHotels.isPending || stops.length === 0}
            className="gap-1.5"
          >
            {updateHotels.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Hotels
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {stops.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-xl">
              Configure stops in the Itinerary tab first.
            </p>
          ) : (
            <div className="space-y-6">
              {hotels.map((hotel, idx) => {
                const stop = stops[idx];
                return (
                  <div key={idx} className="border border-border/60 rounded-xl p-4 space-y-4 bg-muted/20">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-sm flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded bg-primary/10 text-primary text-xs">
                          {idx + 1}
                        </span>
                        {hotel.destinationName}
                        {stop && (
                          <span className="text-xs text-muted-foreground font-normal">
                            ({stop.nights} nights: {stop.arrivalDate ? new Date(stop.arrivalDate).toLocaleDateString() : ''}
                            &nbsp;&rarr;&nbsp;
                            {stop.departureDate ? new Date(stop.departureDate).toLocaleDateString() : ''})
                          </span>
                        )}
                      </h4>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-5">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Hotel Name</Label>
                        <Input
                          placeholder="e.g. Hotel Grand Plaza"
                          value={hotel.hotelName}
                          onChange={(e) => handleInputChange(idx, 'hotelName', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs">Room Type</Label>
                        <Input
                          placeholder="e.g. Deluxe Suite"
                          value={hotel.roomType}
                          onChange={(e) => handleInputChange(idx, 'roomType', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs">Room Count</Label>
                        <Input
                          type="number"
                          min={1}
                          value={hotel.roomCount}
                          onChange={(e) => handleInputChange(idx, 'roomCount', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs flex items-center gap-0.5">
                          Cost (₹)
                        </Label>
                        <Input
                          type="number"
                          min={0}
                          value={hotel.costPrice}
                          onChange={(e) => handleInputChange(idx, 'costPrice', e.target.value)}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="text-xs flex items-center gap-0.5">
                          Price (₹)
                        </Label>
                        <Input
                          type="number"
                          min={0}
                          value={hotel.sellingPrice}
                          onChange={(e) => handleInputChange(idx, 'sellingPrice', e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
