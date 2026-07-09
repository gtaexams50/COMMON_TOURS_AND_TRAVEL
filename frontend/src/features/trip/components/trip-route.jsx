import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useUpdateTrip } from '../hooks/use-trips';
import { Plus, Trash2, MapPin, Calendar, Clock, Save, Loader2 } from 'lucide-react';

export function TripRoute({ trip }) {
  const updateTrip = useUpdateTrip();
  const [stops, setStops] = useState(trip.route || []);

  const [newStop, setNewStop] = useState({
    destinationName: '',
    arrivalDate: '',
    departureDate: '',
    nights: 1,
    notes: '',
  });

  const handleAddStop = () => {
    if (!newStop.destinationName.trim()) return;

    const updatedStops = [
      ...stops,
      {
        ...newStop,
        arrivalDate: newStop.arrivalDate ? new Date(newStop.arrivalDate) : undefined,
        departureDate: newStop.departureDate ? new Date(newStop.departureDate) : undefined,
      },
    ];

    setStops(updatedStops);
    setNewStop({
      destinationName: '',
      arrivalDate: '',
      departureDate: '',
      nights: 1,
      notes: '',
    });
  };

  const handleRemoveStop = (idx) => {
    const updated = stops.filter((_, i) => i !== idx);
    setStops(updated);
  };

  const handleSaveRoute = () => {
    updateTrip.mutate({
      id: trip._id,
      data: { route: stops },
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              Itinerary Route Stops
            </CardTitle>
            <CardDescription>Configure the route and arrival/departure dates for this trip.</CardDescription>
          </div>
          <Button
            size="sm"
            onClick={handleSaveRoute}
            disabled={updateTrip.isPending}
            className="gap-1.5"
          >
            {updateTrip.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Itinerary
              </>
            )}
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Stops List */}
          {stops.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center border border-dashed rounded-xl">
              No itinerary stops configured yet. Add stops using the form below.
            </p>
          ) : (
            <div className="relative space-y-4 pl-6 border-l-2 border-border/80 ml-2">
              {stops.map((stop, idx) => (
                <div key={idx} className="relative bg-muted/30 border border-border/60 rounded-xl p-4">
                  {/* Map Pin Marker */}
                  <span className="absolute -left-[31px] top-4 flex h-6 w-6 items-center justify-center rounded-full border bg-background text-primary font-medium text-xs">
                    {idx + 1}
                  </span>

                  <div className="flex items-start justify-between gap-3">
                    <div className="grid gap-4 sm:grid-cols-3 flex-1">
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase">Destination</Label>
                        <p className="font-semibold text-sm">{stop.destinationName}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase">Nights</Label>
                        <p className="text-sm">{stop.nights} nights</p>
                      </div>
                      <div>
                        <Label className="text-xs text-muted-foreground uppercase">Dates</Label>
                        <p className="text-sm">
                          {stop.arrivalDate ? new Date(stop.arrivalDate).toLocaleDateString() : '—'}
                          &nbsp;&rarr;&nbsp;
                          {stop.departureDate ? new Date(stop.departureDate).toLocaleDateString() : '—'}
                        </p>
                      </div>
                      {stop.notes && (
                        <div className="sm:col-span-3">
                          <Label className="text-xs text-muted-foreground uppercase">Details</Label>
                          <p className="text-xs text-muted-foreground whitespace-pre-wrap">{stop.notes}</p>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive h-8 w-8"
                      onClick={() => handleRemoveStop(idx)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Stop Form */}
          <div className="border-t border-border/60 pt-6 space-y-4">
            <h3 className="text-sm font-medium">Add Stop to Route</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="destName">Destination Stop Name *</Label>
                <Input
                  id="destName"
                  placeholder="e.g. Manali"
                  value={newStop.destinationName}
                  onChange={(e) => setNewStop((prev) => ({ ...prev, destinationName: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="nights">Duration (Nights)</Label>
                <Input
                  id="nights"
                  type="number"
                  min={1}
                  value={newStop.nights}
                  onChange={(e) => setNewStop((prev) => ({ ...prev, nights: Number(e.target.value) }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="arrival">Arrival Date</Label>
                <Input
                  id="arrival"
                  type="date"
                  value={newStop.arrivalDate}
                  onChange={(e) => setNewStop((prev) => ({ ...prev, arrivalDate: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="departure">Departure Date</Label>
                <Input
                  id="departure"
                  type="date"
                  value={newStop.departureDate}
                  onChange={(e) => setNewStop((prev) => ({ ...prev, departureDate: e.target.value }))}
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="stopNotes">Stop Notes (optional)</Label>
                <Textarea
                  id="stopNotes"
                  placeholder="e.g. Local sightseeing, Paragliding arrangements..."
                  value={newStop.notes}
                  onChange={(e) => setNewStop((prev) => ({ ...prev, notes: e.target.value }))}
                  className="min-h-[60px] resize-none"
                />
              </div>
            </div>
            <Button type="button" variant="outline" onClick={handleAddStop} className="w-full gap-1.5 mt-2">
              <Plus className="h-4 w-4" />
              Add Destination Stop
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
