import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useUpdateTripStatus } from '../hooks/use-trips';
import { IndianRupee, MapPin, Calendar, Users, TrendingUp, AlertCircle } from 'lucide-react';

const TRIP_STATUS_LIST = [
  'PLANNING',
  'VENDOR_DISCUSSION',
  'QUOTE_READY',
  'WAITING_PAYMENT',
  'CONFIRMED',
  'TRAVEL_STARTED',
  'TRAVEL_COMPLETED',
  'CLOSED',
  'CANCELLED',
  'ARCHIVED',
];

export function TripOverview({ trip }) {
  const updateStatus = useUpdateTripStatus();

  // Financial Calculations
  const totalPrice = trip.totalPrice || 0;
  const totalPaid = trip.totalPaid || 0;
  const balance = totalPrice - totalPaid;

  const hotelCost = trip.hotels?.reduce((sum, h) => sum + (h.costPrice * h.roomCount || 0), 0) || 0;
  const cabCost = trip.cab?.costPrice || 0;
  const totalCost = hotelCost + cabCost;
  const profit = totalPrice - totalCost;

  return (
    <div className="space-y-6">
      {/* Financial Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Price</span>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-2xl font-semibold tracking-tight">
              <IndianRupee className="h-5 w-5" />
              {totalPrice.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Selling price to customer</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Paid Amount</span>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-1 text-2xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400">
              <IndianRupee className="h-5 w-5" />
              {totalPaid.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Sum of manual payments success</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Balance Due</span>
          </CardHeader>
          <CardContent>
            <div className={`flex items-center gap-1 text-2xl font-semibold tracking-tight ${balance > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-600'}`}>
              <IndianRupee className="h-5 w-5" />
              {balance.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Remaining customer payment</p>
          </CardContent>
        </Card>

        <Card className="border-border/60">
          <CardHeader className="pb-2">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Profit Margin</span>
          </CardHeader>
          <CardContent>
            <div className={`flex items-center gap-1 text-2xl font-semibold tracking-tight ${profit >= 0 ? 'text-primary' : 'text-rose-600'}`}>
              <IndianRupee className="h-5 w-5" />
              {profit.toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              ₹{totalCost.toLocaleString('en-IN')} Total Cost
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Basic Trip Details */}
      <Card>
        <CardHeader className="pb-4 flex flex-row items-center justify-between">
          <CardTitle className="text-base">Trip Details</CardTitle>
          <Select
            value={trip.status}
            onValueChange={(status) => updateStatus.mutate({ id: trip._id, status })}
          >
            <SelectTrigger className="h-9 w-[160px] rounded-lg">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TRIP_STATUS_LIST.map((s) => (
                <SelectItem key={s} value={s}>
                  {s.replace('_', ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">Customer Details</Label>
                <div className="mt-1">
                  <p className="font-medium text-sm">{trip.customerId?.name}</p>
                  <p className="text-xs text-muted-foreground">{trip.customerId?.phone}</p>
                  <p className="text-xs text-muted-foreground">{trip.customerId?.email || 'No email'}</p>
                </div>
              </div>

              <div>
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">Travel Dates</Label>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  {new Date(trip.travelDates.from).toLocaleDateString()} &rarr; {new Date(trip.travelDates.to).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">Travellers Group</Label>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  {trip.numberOfAdults || 1} Adults, {trip.numberOfChildren || 0} Children
                </div>
              </div>

              <div>
                <Label className="text-muted-foreground text-xs uppercase tracking-wider">Itinerarystops</Label>
                <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {trip.route?.length || 0} stops configured
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
