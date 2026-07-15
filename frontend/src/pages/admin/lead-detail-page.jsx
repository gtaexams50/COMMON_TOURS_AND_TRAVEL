import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Compass,
  MapPin,
  Calendar,
  Users,
  Clock,
  Sparkles,
  Phone,
  Mail,
  Plus,
  Trash2,
  Edit2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  FileText,
  DollarSign,
  Briefcase,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Percent,
  CheckCircle,
  XCircle,
  Printer,
  Copy,
  ArrowLeft,
  Share2,
  Send,
  Loader2,
  Hotel as HotelIcon,
  Car as CabIcon,
  Activity as ActivityIcon,
  Utensils,
  Map,
  ArrowRightLeft,
  CalendarDays,
  Hammer,
  StickyNote,
  Eye,
  EyeOff,
  Ticket,
} from 'lucide-react';
import { PageShell } from '@/components/common/page-header';
import {
  useLeadDetail,
  useUpdateLead,
  useUpdateLeadStatus,
  useAddItineraryDay,
  useUpdateItineraryDay,
  useDeleteItineraryDay,
  useDuplicateItineraryDay,
  useAddItineraryItem,
  useUpdateItineraryItem,
  useDeleteItineraryItem,
  useAddExpense,
  useUpdateExpense,
  useDeleteExpense,
  useUpdatePayment,
  useAddTransaction,
  useUpdateTransaction,
  useDeleteTransaction,
  useCoupons,
} from '@/features/lead/hooks/use-leads';
import { useVendors } from '@/features/vendor/hooks/use-vendors';
import { usePackages } from '@/features/package/hooks/use-packages';
import { packageApi } from '@/features/package/api/package.api';
import { leadApi } from '@/features/lead/api/lead.api';
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';

export function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: lead, isLoading } = useLeadDetail(id);
  const { data: vendorsData } = useVendors({ limit: 100 });
  const vendors = vendorsData?.vendors || [];

  const updateLead = useUpdateLead();
  const updateStatus = useUpdateLeadStatus();
  const addDay = useAddItineraryDay();
  const updateDay = useUpdateItineraryDay();
  const deleteDay = useDeleteItineraryDay();
  const duplicateDay = useDuplicateItineraryDay();
  const addItem = useAddItineraryItem();
  const updateItem = useUpdateItineraryItem();
  const deleteItem = useDeleteItineraryItem();
  const addExpense = useAddExpense();
  const updateExpense = useUpdateExpense();
  const deleteExpense = useDeleteExpense();
  const updatePayment = useUpdatePayment();
  const addTransaction = useAddTransaction();
  const updateTransaction = useUpdateTransaction();
  const deleteTransaction = useDeleteTransaction();

  // State variables
  const [transactionModalOpen, setTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [activeTab, setActiveTab] = useState('itinerary');
  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [editingDay, setEditingDay] = useState(null);
  const [dayTitle, setDayTitle] = useState('');

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [activeDayId, setActiveDayId] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  // Itinerary builder state
  const builderOpen = true;
  const [expandedDays, setExpandedDays] = useState({});
  const [notesModalOpen, setNotesModalOpen] = useState(false);
  const [notesDayId, setNotesDayId] = useState('');
  const [notesText, setNotesText] = useState('');

  const [isCouponsModalOpen, setIsCouponsModalOpen] = useState(false);
  const [couponSearch, setCouponSearch] = useState('');
  const { data: coupons = [], isLoading: isLoadingCoupons } = useCoupons();

  const filteredCoupons = coupons.filter(c => 
    c.couponNo?.toLowerCase().includes(couponSearch.toLowerCase()) ||
    c.customerName?.toLowerCase().includes(couponSearch.toLowerCase()) ||
    c.destination?.toLowerCase().includes(couponSearch.toLowerCase())
  );

  const toggleDayExpand = (dayId) => {
    setExpandedDays((prev) => {
      const current = prev[dayId] !== false; // defaults to true
      return { ...prev, [dayId]: !current };
    });
  };

  const expandAllDays = () => {
    const all = {};
    lead?.itinerary?.forEach((d) => { all[d._id] = true; });
    setExpandedDays(all);
  };

  const collapseAllDays = () => {
    const all = {};
    lead?.itinerary?.forEach((d) => { all[d._id] = false; });
    setExpandedDays(all);
  };

  // Sync form payments array when lead refreshes (updates payment _id keys from DB)
  useEffect(() => {
    if (lead && editingItem && itemModalOpen) {
      let freshItem = null;
      for (const day of lead.itinerary || []) {
        const item = day.items?.find(it => it._id === editingItem._id);
        if (item) {
          freshItem = item;
          break;
        }
      }
      if (freshItem) {
        setEditingItem(freshItem);
        setItemValue('componentDetails.payments', freshItem.componentDetails?.payments || []);
        setItemValue('componentDetails.paidAmount', freshItem.componentDetails?.paidAmount || 0);
        setItemValue('componentDetails.remainingAmount', freshItem.componentDetails?.remainingAmount || 0);
      }
    }
  }, [lead, itemModalOpen]);

  // Sync and update package price manually instead of real-time onChange
  useEffect(() => {
    if (lead) {
      setPackagePriceVal(lead.packagePrice || 0);
    }
  }, [lead?.packagePrice]);

  const handleUpdatePackagePrice = () => {
    const val = Number(packagePriceVal) || 0;
    updatePayment.mutate({ id, data: { packagePrice: val } });
  };

  const handleOpenNotes = (day) => {
    setNotesDayId(day._id);
    setNotesText(day.notes || '');
    setNotesModalOpen(true);
  };

  const handleSaveNotes = () => {
    updateDay.mutate({ id, dayId: notesDayId, data: { notes: notesText } });
    setNotesModalOpen(false);
  };

  const queryClient = useQueryClient();
  const { data: packagesData } = usePackages({ limit: 100 });
  const packagesList = packagesData?.packages || [];
  const [isImporting, setIsImporting] = useState(false);

  const handleLoadFromTemplate = async (packageId) => {
    setIsImporting(true);
    const loadingToast = toast.loading('Importing itinerary template days and items...');
    try {
      const response = await packageApi.getById(packageId);
      const pkg = response.data.data.package;
      if (!pkg || !pkg.itinerary || pkg.itinerary.length === 0) {
        toast.dismiss(loadingToast);
        toast.error('No itinerary days found in selected package template.');
        setIsImporting(false);
        return;
      }

      for (const day of pkg.itinerary) {
        const addedDayRes = await leadApi.addDay(id, { title: day.title });
        const updatedLead = addedDayRes.data.data.lead;
        
        const createdDay = updatedLead.itinerary?.find(d => d.dayNumber === day.dayNumber);
        if (createdDay && day.activities && day.activities.length > 0) {
          for (const act of day.activities) {
            await leadApi.addItem(id, createdDay._id, {
              type: act.type === 'Meal' ? 'MEALS' : act.type === 'Transfer' ? 'TRANSFER' : 'ACTIVITY',
              time: act.time || '',
              title: act.title,
              description: act.description || '',
              componentDetails: {
                actualCost: 0,
                paidAmount: 0,
                remainingAmount: 0,
                advanceAmount: 0,
                driverName: '',
                driverPhone: '',
                vehicleNumber: ''
              }
            });
          }
        }
      }

      queryClient.invalidateQueries({ queryKey: ['leads', id] });
      toast.dismiss(loadingToast);
      toast.success('Itinerary template loaded successfully!');
    } catch (err) {
      console.error(err);
      toast.dismiss(loadingToast);
      toast.error('Failed to load itinerary template.');
    } finally {
      setIsImporting(false);
    }
  };

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  const [isCustomerView, setIsCustomerView] = useState(false);
  const [packagePriceVal, setPackagePriceVal] = useState(0);

  // Forms
  const { register: registerItem, handleSubmit: handleItemSubmit, reset: resetItem, setValue: setItemValue, watch: watchItem, getValues: getItemValues } = useForm();
  const [newPayAmount, setNewPayAmount] = useState('');
  const [newPayPayer, setNewPayPayer] = useState('Company');
  const [editingPayIndex, setEditingPayIndex] = useState(null);
  const [editingPayAmount, setEditingPayAmount] = useState('');
  const [editingPayPayer, setEditingPayPayer] = useState('Company');
  const [paymentHistoryModalOpen, setPaymentHistoryModalOpen] = useState(false);
  const [isEditingAdvance, setIsEditingAdvance] = useState(false);
  const [editingAdvanceAmount, setEditingAdvanceAmount] = useState('');

  const triggerComponentSave = (keepOpen = false) => {
    const currentValues = getItemValues();
    const payload = { ...currentValues };
    
    if (payload.componentDetails) {
      payload.componentDetails.payments = watchItem('componentDetails.payments') || [];
      payload.componentDetails.actualCost = Number(payload.componentDetails.actualCost) || 0;
      payload.componentDetails.paidAmount = Number(payload.componentDetails.paidAmount) || 0;
      payload.componentDetails.advanceAmount = Number(payload.componentDetails.advanceAmount) || 0;
      payload.componentDetails.remainingAmount = Math.max(0,
        payload.componentDetails.actualCost - payload.componentDetails.advanceAmount - payload.componentDetails.paidAmount
      );
      
      const currentStatus = payload.componentDetails.bookingStatus || 'Pending';
      if (currentStatus !== 'Cancelled') {
        const totalPaid = payload.componentDetails.advanceAmount + payload.componentDetails.paidAmount;
        if (payload.componentDetails.actualCost > 0) {
          if (totalPaid >= payload.componentDetails.actualCost) {
            payload.componentDetails.bookingStatus = 'Confirmed';
          } else if (totalPaid > 0) {
            payload.componentDetails.bookingStatus = 'Booked';
          } else {
            payload.componentDetails.bookingStatus = 'Pending';
          }
        } else {
          payload.componentDetails.bookingStatus = 'Pending';
        }
      }
      
      if (payload.type === 'ACTIVITY') {
        payload.componentDetails.vendorCost = payload.componentDetails.actualCost || 0;
      }

      if (payload.type !== 'CAB' && payload.type !== 'TRANSFER') {
        payload.componentDetails.driverName = '';
        payload.componentDetails.driverPhone = '';
        payload.componentDetails.vehicleNumber = '';
      }
    }

    if (payload.type === 'HOTEL') {
      payload.title = 'Hotel';
      payload.time = '';
      payload.description = `${payload.componentDetails?.roomCount || 1} Rooms - ${payload.componentDetails?.nights || 1} Nights (${payload.componentDetails?.hotelCategory || '3 Star'}) - Meal Plan: ${payload.componentDetails?.mealPlan || 'CP'}`;
    } else if (payload.type === 'CAB') {
      payload.title = 'Cab';
      payload.time = '';
      payload.description = `${payload.componentDetails?.vehicleType || 'SUV'} - Pickup: ${payload.componentDetails?.pickup || 'N/A'} to Drop: ${payload.componentDetails?.drop || 'N/A'} for ${payload.componentDetails?.numberOfDays || 1} Days`;
    } else if (payload.type === 'ACTIVITY') {
      payload.title = 'Activity';
      payload.time = '';
      payload.description = `${payload.componentDetails?.activityName || 'N/A'}`;
    }

    if (editingItem) {
      updateItem.mutate({ id, dayId: activeDayId, itemId: editingItem._id, data: payload });
    } else {
      addItem.mutate({ id, dayId: activeDayId, data: payload });
    }

    if (!keepOpen) {
      setItemModalOpen(false);
    }
  };

  const handleAddLocalPayment = () => {
    const amt = Number(newPayAmount);
    if (!amt || amt <= 0) return;

    const currentPayments = watchItem('componentDetails.payments') || [];
    const newPayments = [
      ...currentPayments,
      {
        amount: amt,
        paidBy: newPayPayer,
        createdAt: new Date().toISOString()
      }
    ];

    setItemValue('componentDetails.payments', newPayments, { shouldDirty: true });

    const newPaidAmount = newPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    setItemValue('componentDetails.paidAmount', newPaidAmount, { shouldDirty: true });

    const hasClientPay = newPayments.some(p => p.paidBy === 'Client');
    setItemValue('componentDetails.paidBy', hasClientPay ? 'Client' : 'Company', { shouldDirty: true });

    setNewPayAmount('');

    if (editingItem) {
      triggerComponentSave(true);
    }
  };

  const handleDeleteLocalPayment = (index) => {
    const currentPayments = watchItem('componentDetails.payments') || [];
    const newPayments = currentPayments.filter((_, idx) => idx !== index);

    setItemValue('componentDetails.payments', newPayments, { shouldDirty: true });

    const newPaidAmount = newPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    setItemValue('componentDetails.paidAmount', newPaidAmount, { shouldDirty: true });

    const hasClientPay = newPayments.some(p => p.paidBy === 'Client');
    setItemValue('componentDetails.paidBy', hasClientPay ? 'Client' : 'Company', { shouldDirty: true });

    if (editingItem) {
      triggerComponentSave(true);
    }
  };

  const handleStartEditLocalPayment = (index, pay) => {
    setEditingPayIndex(index);
    setEditingPayAmount(String(pay.amount));
    setEditingPayPayer(pay.paidBy || 'Company');
  };

  const handleSaveEditLocalPayment = (index) => {
    const amt = Number(editingPayAmount);
    if (!amt || amt <= 0) return;

    const currentPayments = watchItem('componentDetails.payments') || [];
    const newPayments = [...currentPayments];
    newPayments[index] = {
      ...newPayments[index],
      amount: amt,
      paidBy: editingPayPayer,
    };

    setItemValue('componentDetails.payments', newPayments, { shouldDirty: true });

    const newPaidAmount = newPayments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
    setItemValue('componentDetails.paidAmount', newPaidAmount, { shouldDirty: true });

    const hasClientPay = newPayments.some(p => p.paidBy === 'Client');
    setItemValue('componentDetails.paidBy', hasClientPay ? 'Client' : 'Company', { shouldDirty: true });

    setEditingPayIndex(null);
    setEditingPayAmount('');

    if (editingItem) {
      triggerComponentSave(true);
    }
  };

  const handleStartEditAdvance = () => {
    setIsEditingAdvance(true);
    setEditingAdvanceAmount(String(watchItem('componentDetails.advanceAmount') || 0));
  };

  const handleSaveEditAdvance = () => {
    const amt = Number(editingAdvanceAmount);
    if (isNaN(amt) || amt < 0) return;

    setItemValue('componentDetails.advanceAmount', amt, { shouldDirty: true });
    setIsEditingAdvance(false);
    setEditingAdvanceAmount('');

    if (editingItem) {
      triggerComponentSave(true);
    }
  };

  const { register: registerExpense, handleSubmit: handleExpenseSubmit, reset: resetExpense, setValue: setExpenseValue } = useForm();
  const { register: registerPayment, handleSubmit: handlePaymentSubmit, reset: resetPayment } = useForm();
  const { register: registerTx, handleSubmit: handleTxSubmit, reset: resetTx, setValue: setTxValue, watch: watchTx } = useForm();
  const { register: registerLead, handleSubmit: handleLeadSubmit, reset: resetLead } = useForm();

  // Lead edit modal
  const [leadEditModalOpen, setLeadEditModalOpen] = useState(false);

  const handleOpenLeadEdit = () => {
    resetLead({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      destination: lead.destination || '',
      numberOfAdults: lead.numberOfAdults || 1,
      numberOfChildren: lead.numberOfChildren || 0,
      numberOfDays: lead.numberOfDays || 1,
      budget: lead.budget || '',
      referralNo: lead.referralNo || '',
    });
    setLeadEditModalOpen(true);
  };

  const onSaveLeadEdit = (data) => {
    const payload = {
      ...data,
      numberOfAdults: Number(data.numberOfAdults) || 1,
      numberOfChildren: Number(data.numberOfChildren) || 0,
      numberOfDays: Number(data.numberOfDays) || 1,
      budget: data.budget ? Number(data.budget) : undefined,
    };
    updateLead.mutate({ id, data: payload });
    setLeadEditModalOpen(false);
  };

  if (isLoading) {
    return (
      <PageShell>
        <Skeleton className="h-10 w-48 mb-4" />
        <Skeleton className="h-4 w-72 mb-8" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-40 rounded-xl" />
            <Skeleton className="h-96 rounded-xl" />
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </PageShell>
    );
  }

  if (!lead) {
    return (
      <PageShell>
        <div className="text-center py-20">
          <Compass className="h-12 w-12 text-slate-300 mx-auto" />
          <h2 className="text-lg font-semibold mt-4">Inquiry not found</h2>
          <Button onClick={() => navigate('/leads')} className="mt-4">Back to Enquiries</Button>
        </div>
      </PageShell>
    );
  }

  // Handle Day operations
  const handleOpenAddDay = () => {
    setEditingDay(null);
    setDayTitle('');
    setDayModalOpen(true);
  };

  const handleOpenEditDay = (day) => {
    setEditingDay(day);
    setDayTitle(day.title);
    setDayModalOpen(true);
  };

  const handleSaveDay = () => {
    if (editingDay) {
      updateDay.mutate({ id, dayId: editingDay._id, data: { title: dayTitle } });
    } else {
      addDay.mutate({ id, data: { title: dayTitle } });
    }
    setDayModalOpen(false);
  };

  const handleOpenAddItem = (dayId) => {
    setActiveDayId(dayId);
    setEditingItem(null);
    resetItem({
      type: 'HOTEL',
      time: '',
      title: '',
      description: '',
      icon: '',
      componentDetails: {
        hotelCategory: '3 Star',
        roomType: 'Deluxe',
        roomCount: 1,
        nights: lead.numberOfDays - 1 || 1,
        mealPlan: 'CP',
        preferredArea: '',
        customerNotes: '',
        hotelName: '',
        vendorName: '',
        actualCost: 0,
        bookingStatus: 'Pending',
        confirmationNumber: '',
        internalNotes: '',
        vehicleType: 'SUV',
        pickup: '',
        drop: '',
        numberOfDays: lead.numberOfDays || 1,
        customerPreferences: '',
        driverName: '',
        driverPhone: '',
        vehicleNumber: '',
        activityName: '',
        customerPrice: 0,
        vendorCost: 0,
        paidAmount: 0,
        remainingAmount: 0,
        advanceAmount: 0,
        paidBy: 'Company',
        payments: [],
      },
    });
    setItemModalOpen(true);
  };

  const handleOpenEditItem = (dayId, item) => {
    setActiveDayId(dayId);
    setEditingItem(item);
    resetItem({
      type: item.type,
      time: item.time || '',
      title: item.title,
      description: item.description || '',
      icon: item.icon || '',
      componentDetails: {
        paidAmount: 0,
        remainingAmount: 0,
        advanceAmount: 0,
        driverName: '',
        driverPhone: '',
        vehicleNumber: '',
        paidBy: 'Company',
        payments: [],
        ...item.componentDetails
      },
    });
    setItemModalOpen(true);
  };

  const onSaveItem = (data) => {
    triggerComponentSave(false);
  };

  const handleQuickCostUpdate = (dayId, item, newCost) => {
    const costNum = Number(newCost) || 0;
    const updatedDetails = {
      ...(item.componentDetails || {})
    };

    if (item.type === 'ACTIVITY') {
      updatedDetails.vendorCost = costNum;
    } else {
      updatedDetails.actualCost = costNum;
    }

    const payload = {
      ...item,
      componentDetails: updatedDetails,
    };

    updateItem.mutate({
      id,
      dayId,
      itemId: item._id,
      data: payload,
    });
  };

  // Expense ops
  const handleOpenAddExpense = () => {
    setEditingExpense(null);
    resetExpense({
      label: '',
      vendorName: '',
      costPrice: 0,
      notes: '',
    });
    setExpenseModalOpen(true);
  };

  const handleOpenEditExpense = (exp) => {
    setEditingExpense(exp);
    resetExpense({
      label: exp.label,
      vendorName: exp.vendorName || '',
      costPrice: exp.costPrice,
      notes: exp.notes || '',
    });
    setExpenseModalOpen(true);
  };

  const onSaveExpense = (data) => {
    if (editingExpense) {
      updateExpense.mutate({ id, expenseId: editingExpense._id, data });
    } else {
      addExpense.mutate({ id, data });
    }
    setExpenseModalOpen(false);
  };

  // Payment update
  const onSavePayment = (data) => {
    updatePayment.mutate({ id, data });
  };

  const handleOpenAddTransaction = () => {
    setEditingTransaction(null);
    resetTx({
      type: 'CLIENT_PAYMENT',
      amount: '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'Bank Transfer',
      transactionReference: '',
      componentId: '',
      componentTitle: '',
      notes: '',
    });
    setTransactionModalOpen(true);
  };

  const handleOpenEditTransaction = (tx) => {
    setEditingTransaction(tx);
    resetTx({
      type: tx.type,
      amount: tx.amount,
      paymentDate: tx.paymentDate ? new Date(tx.paymentDate).toISOString().split('T')[0] : '',
      paymentMode: tx.paymentMode || '',
      transactionReference: tx.transactionReference || '',
      componentId: tx.componentId || '',
      componentTitle: tx.componentTitle || '',
      notes: tx.notes || '',
    });
    setTransactionModalOpen(true);
  };

  const onSaveTransaction = (data) => {
    // If a component is selected, let's find its title to save it
    if (data.componentId) {
      let title = '';
      lead?.itinerary?.forEach((day) => {
        const item = day.items?.find(it => it._id?.toString() === data.componentId || it.id === data.componentId);
        if (item) {
          title = `${item.title} (${item.type}) - Day ${day.dayNumber}`;
        }
      });
      data.componentTitle = title;
    } else {
      data.componentId = '';
      data.componentTitle = '';
    }

    if (editingTransaction) {
      updateTransaction.mutate({ id, transactionId: editingTransaction._id, data });
    } else {
      addTransaction.mutate({ id, data });
    }
    setTransactionModalOpen(false);
  };

  // WhatsApp Messaging Generators
  const supportPhone = '917559336716';
  const triggerWhatsApp = (msg) => {
    window.open(`https://wa.me/${supportPhone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const sendPackageSummary = () => {
    const msg = `Hello ${lead.name},\n\nWe have designed a customized vacation summary for ${lead.destination} (${lead.numberOfDays} Days).\n\nTotal price is: ₹${(lead.packagePrice || 0).toLocaleString()} (price on request).\n\nLet us know if we can schedule a quick discussion call.`;
    triggerWhatsApp(msg);
  };

  const sendFullItinerary = () => {
    let daysText = '';
    if (lead.itinerary) {
      lead.itinerary.forEach((d) => {
        daysText += `\nDay ${d.dayNumber}: ${d.title}\n`;
        if (d.items) {
          d.items.forEach((it) => {
            daysText += `- [${it.time || ''}] ${it.title}: ${it.description || ''}\n`;
          });
        }
      });
    }
    const msg = `Hello ${lead.name},\n\nHere is your day-wise itinerary schedule:\n${daysText}\nLet us know your feedback!`;
    triggerWhatsApp(msg);
  };

  // Profit margins indicators
  const hasPackagePrice = (lead.packagePrice || 0) > 0;
  const profitMarginPercent = hasPackagePrice ? (lead.profitPercentage || 0) : 0;
  const getMarginBadge = () => {
    if (!hasPackagePrice) {
      return { bg: 'bg-slate-100 text-slate-500 border-slate-200', label: 'Pending Price' };
    }
    if (profitMarginPercent >= 25) return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Healthy Profit' };
    if (profitMarginPercent >= 10) return { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Moderate Profit' };
    return { bg: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Low Profit' };
  };
  const marginBadge = getMarginBadge();

  // Get all hotel/cab/activity items from itinerary for linking to transactions
  const linkableComponents = [];
  lead?.itinerary?.forEach((day) => {
    day.items?.forEach((item) => {
      if (['HOTEL', 'CAB', 'ACTIVITY'].includes(item.type)) {
        const costVal = item.type === 'ACTIVITY' ? item.componentDetails?.vendorCost : item.componentDetails?.actualCost;
        linkableComponents.push({
          id: item._id?.toString() || item.id,
          label: `${item.title} (${item.type}) - Day ${day.dayNumber} (Cost: ₹${(Number(costVal) || 0).toLocaleString()})`,
        });
      }
    });
  });

  return (
    <PageShell>
      {/* Top toolbar */}
      <div className="flex items-center justify-between border-b pb-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/leads')} className="text-muted-foreground gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Back to Enquiries
        </Button>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCouponsModalOpen(true)}
            className="h-9 gap-1.5 rounded-xl border-slate-200"
          >
            <Ticket className="h-4 w-4 text-blue-650" /> All Coupons
          </Button>
          <Select value={lead.status} onValueChange={(val) => updateStatus.mutate({ id, status: val })}>
            <SelectTrigger className="w-[180px] h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Pending">Pending</SelectItem>
              <SelectItem value="Contacted">Contacted</SelectItem>
              <SelectItem value="Confirmed">Confirmed</SelectItem>
              <SelectItem value="Ongoing">Ongoing</SelectItem>
              <SelectItem value="Closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Grid Header */}
      <div className="grid gap-6 lg:grid-cols-3 mb-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">{lead.name}</h1>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-700" onClick={handleOpenLeadEdit}>
                <Edit2 className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Compass className="h-4 w-4 text-slate-400" />
              Custom trip planner for: <strong>{lead.destination}</strong>
            </p>
          </div>

          <div className={`grid gap-4 sm:grid-cols-2 ${lead.referralNo ? 'md:grid-cols-5' : 'md:grid-cols-4'} text-xs text-slate-600 bg-slate-50 border rounded-2xl p-5`}>
            <div>
              <p className="text-slate-400 uppercase font-semibold">Travelers Count</p>
              <p className="font-semibold text-sm mt-0.5">{lead.numberOfAdults} Adults / {lead.numberOfChildren} Children</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-semibold">Duration Plan</p>
              <p className="font-semibold text-sm mt-0.5">{lead.numberOfDays} Days ({lead.numberOfDays - 1} Nights)</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-semibold">Telephone / Mobile</p>
              <p className="font-semibold text-sm mt-0.5">{lead.phone}</p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-semibold">Budget Limit</p>
              <p className="font-semibold text-sm mt-0.5">{lead.budget ? `₹${lead.budget.toLocaleString()}` : 'No limit'}</p>
            </div>
            {lead.referralNo && (
              <div>
                <p className="text-indigo-500 uppercase font-bold">Referral Code</p>
                <p className="font-bold text-sm mt-0.5 text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 w-fit">
                  {lead.referralNo}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3">
          <Card className="border-slate-100 shadow-sm bg-slate-50/50">
            <CardContent className="p-5 flex flex-col justify-between h-full space-y-3">
              <div className="space-y-1">
                <p className="text-[10px] text-slate-400 font-semibold uppercase">Package Price</p>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-bold tracking-tight text-slate-900">₹</span>
                  <Input
                    type="number"
                    min={0}
                    className="text-2xl font-bold tracking-tight text-slate-900 border-none shadow-none bg-transparent p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0 w-full [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    value={packagePriceVal}
                    onChange={(e) => setPackagePriceVal(e.target.value)}
                  />
                  {Number(packagePriceVal) !== (lead.packagePrice || 0) && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={handleUpdatePackagePrice}
                      disabled={updatePayment.isLoading}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-2.5 py-1 h-7 rounded-md shrink-0"
                    >
                      Update
                    </Button>
                  )}
                </div>
              </div>
              <div className="border-t pt-3 flex flex-col gap-1 text-[11px] text-muted-foreground">
                <div className="flex justify-between">
                  <span>Advance Paid:</span>
                  <span>₹{(lead.advanceAmount || 0).toLocaleString()}</span>
                </div>
                {lead.clientDirectPaid > 0 && (
                  <div className="flex justify-between text-purple-600 font-semibold">
                    <span>Paid to Vendor:</span>
                    <span>₹{lead.clientDirectPaid.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-slate-800 border-t pt-1.5 mt-0.5 text-xs">
                  <span>Remaining Bal:</span>
                  <span>₹{(lead.remainingAmount || 0).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {['Confirmed', 'Ongoing', 'Closed'].includes(lead.status) && lead.couponNo && (
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-orange-600 to-amber-700 text-white rounded-2xl p-5 shadow-md border border-amber-300/30 flex flex-col justify-between space-y-4">
              <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 opacity-10 pointer-events-none">
                <Sparkles size={120} />
              </div>
              
              <div className="space-y-1">
                <span className="text-[9px] uppercase font-bold tracking-widest text-amber-250 bg-white/10 px-2 py-0.5 rounded-full w-fit">
                  Confirmed Special Customer
                </span>
                <h4 className="text-lg font-extrabold tracking-tight">Exclusive Travel Coupon</h4>
                <p className="text-[11px] text-amber-100/90 leading-tight">
                  Share this coupon code with friends or family for special discounts on their next booking!
                </p>
              </div>
              
              <div className="flex items-center justify-between bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl p-3">
                <code className="text-sm font-mono font-bold tracking-wider select-all">{lead.couponNo}</code>
                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={() => {
                    navigator.clipboard.writeText(lead.couponNo);
                    toast.success('Coupon copied to clipboard!');
                  }}
                  className="text-amber-100 hover:text-white hover:bg-white/10 h-7 text-xs font-semibold gap-1"
                >
                  Copy Code
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Tabs Workspace */}
      <Tabs defaultValue="itinerary" className="w-full">
        <TabsList className="w-full justify-start h-auto p-1 gap-1 border-b rounded-none bg-transparent">
          <TabsTrigger value="itinerary" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Itinerary Builder</TabsTrigger>
          <TabsTrigger value="costing" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Costing & Expenses</TabsTrigger>
          <TabsTrigger value="quote" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Client Quotation</TabsTrigger>
          <TabsTrigger value="payments" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Payments & WhatsApp</TabsTrigger>
          <TabsTrigger value="timeline" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent">Activity Logs</TabsTrigger>
        </TabsList>

        {/* 1. Itinerary Builder */}
        <TabsContent value="itinerary" className="mt-6 space-y-6">
          {/* Header with Build Itinerary Button */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Itinerary Days</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Manage day schedules, activities, accommodation slots, and cab routing details.</p>
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              {packagesList.length > 0 && (
                <Select onValueChange={handleLoadFromTemplate}>
                  <SelectTrigger className="bg-white rounded-lg text-xs h-9 border-slate-200 w-[180px]">
                    <SelectValue placeholder="Import Template..." />
                  </SelectTrigger>
                  <SelectContent>
                    {packagesList.map(p => (
                      <SelectItem key={p._id || p.id} value={p._id || p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <Button onClick={handleOpenAddDay} variant="outline" className="gap-1.5 h-9 text-xs">
                <Plus className="h-4 w-4" /> Add Day
              </Button>
            </div>
          </div>

          {/* Empty State */}
          {lead.itinerary?.length === 0 ? (
            <Card className="border-dashed border-blue-300 bg-blue-50/20 py-12 text-center rounded-2xl">
              <CardContent className="space-y-4 max-w-md mx-auto">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 text-blue-700 flex items-center justify-center mx-auto shadow-sm">
                  <Hammer className="h-7 w-7" />
                </div>
                <h4 className="font-bold text-base text-slate-800">Build Custom Customer Itinerary</h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Every enquiry is a lead! Select a pre-built tour package to load its entire template itinerary, or click below to start building a fresh custom daily itinerary.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
                  <Button onClick={handleOpenAddDay} className="gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-full px-6 text-xs h-10 shadow-lg shadow-blue-200">
                    <Hammer className="h-4 w-4" /> Build Itinerary
                  </Button>
                  
                  {packagesList.length > 0 && (
                    <Select onValueChange={handleLoadFromTemplate}>
                      <SelectTrigger className="bg-white rounded-full text-xs h-10 border-slate-200 w-full sm:w-[220px]">
                        <SelectValue placeholder="Load from Template Package" />
                      </SelectTrigger>
                      <SelectContent>
                        {packagesList.map(p => (
                          <SelectItem key={p._id || p.id} value={p._id || p.id}>{p.name} ({p.duration?.days} Days)</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Builder Controls */}
              {builderOpen && lead.itinerary.length > 1 && (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="text-xs gap-1 text-slate-500" onClick={expandAllDays}>
                    <Eye className="h-3.5 w-3.5" /> Expand All
                  </Button>
                  <Button variant="ghost" size="sm" className="text-xs gap-1 text-slate-500" onClick={collapseAllDays}>
                    <EyeOff className="h-3.5 w-3.5" /> Collapse All
                  </Button>
                </div>
              )}

              {/* Horizontal Day Cards */}
              <div className={`space-y-5 transition-all duration-500 ${builderOpen ? 'opacity-100' : 'opacity-100'}`}>
                {lead.itinerary.map((day) => {
                  const isExpanded = builderOpen ? (expandedDays[day._id] !== false) : true;
                  const totalDayCost = (day.items || []).reduce((sum, it) => {
                    if (it.type === 'ACTIVITY') return sum + (it.componentDetails?.vendorCost || 0);
                    return sum + (it.componentDetails?.actualCost || 0);
                  }, 0);

                  return (
                    <div
                      key={day._id}
                      className="group rounded-2xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden"
                    >
                      {/* Day Card Header - Always Visible */}
                      <div
                        className="flex items-center justify-between p-5 cursor-pointer select-none hover:bg-slate-50/50 transition-colors"
                        onClick={() => builderOpen && toggleDayExpand(day._id)}
                      >
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-extrabold shadow-md shadow-blue-100">
                            D{day.dayNumber}
                          </div>
                          <div>
                            <h4 className="font-bold text-base text-slate-900 leading-tight">{day.title}</h4>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-[11px] text-slate-500 font-medium">
                                {day.items?.length || 0} component{day.items?.length !== 1 ? 's' : ''}
                              </span>
                              {totalDayCost > 0 && (
                                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                                  ₹{totalDayCost.toLocaleString()}
                                </span>
                              )}
                              {day.notes && (
                                <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                                  <StickyNote className="h-3 w-3" /> Has notes
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Action Buttons */}
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs rounded-lg border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
                            onClick={(e) => { e.stopPropagation(); handleOpenAddItem(day._id); }}
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Component
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5 text-xs rounded-lg border-amber-200 text-amber-700 hover:bg-amber-50 hover:text-amber-800"
                            onClick={(e) => { e.stopPropagation(); handleOpenNotes(day); }}
                          >
                            <StickyNote className="h-3.5 w-3.5" /> Add Notes
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 gap-1 text-xs text-blue-600 hover:text-blue-800"
                            onClick={(e) => { e.stopPropagation(); duplicateDay.mutate({ id, dayId: day._id }); }}
                          >
                            <Copy className="h-3.5 w-3.5" /> Duplicate
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-slate-400 hover:text-slate-900"
                            onClick={(e) => { e.stopPropagation(); handleOpenEditDay(day); }}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-rose-400 hover:text-rose-600"
                            onClick={(e) => { e.stopPropagation(); deleteDay.mutate({ id, dayId: day._id }); }}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                          {builderOpen && (
                            <div className="ml-1 text-slate-400">
                              {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Expanded Day Content */}
                      {isExpanded && (
                        <div className="border-t border-slate-100">
                          {/* Day Notes Banner */}
                          {day.notes && (
                            <div className="mx-5 mt-4 bg-amber-50/70 border border-amber-200/60 rounded-xl p-3.5 flex items-start gap-3">
                              <StickyNote className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                              <div className="flex-1">
                                <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wide mb-1">Day Notes</p>
                                <p className="text-xs text-amber-900/80 whitespace-pre-wrap leading-relaxed">{day.notes}</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-amber-600 hover:text-amber-800 shrink-0"
                                onClick={() => handleOpenNotes(day)}
                              >
                                <Edit2 className="h-3 w-3" />
                              </Button>
                            </div>
                          )}

                          {/* Component Items - Horizontal Cards */}
                          <div className="p-5 space-y-0">
                            {day.items?.length === 0 ? (
                              <div className="text-center py-8">
                                <div className="h-10 w-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                                  <Plus className="h-5 w-5" />
                                </div>
                                <p className="text-xs text-slate-400 italic">No components yet.</p>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="mt-2 text-xs text-emerald-600 hover:text-emerald-700"
                                  onClick={() => handleOpenAddItem(day._id)}
                                >
                                  <Plus className="h-3.5 w-3.5 mr-1" /> Add your first component
                                </Button>
                              </div>
                            ) : (
                              <div className="grid gap-3">
                                {day.items.map((item) => {
                                  const typeColors = {
                                    HOTEL: 'from-blue-500 to-indigo-600',
                                    CAB: 'from-orange-500 to-amber-600',
                                    ACTIVITY: 'from-violet-500 to-purple-600',
                                    MEALS: 'from-rose-500 to-pink-600',
                                    TRANSFER: 'from-cyan-500 to-sky-600',
                                    SIGHTSEEING: 'from-green-500 to-emerald-600',
                                    CUSTOM: 'from-slate-500 to-gray-600',
                                  };
                                  const typeBg = {
                                    HOTEL: 'bg-blue-50 border-blue-100',
                                    CAB: 'bg-orange-50 border-orange-100',
                                    ACTIVITY: 'bg-violet-50 border-violet-100',
                                    MEALS: 'bg-rose-50 border-rose-100',
                                    TRANSFER: 'bg-cyan-50 border-cyan-100',
                                    SIGHTSEEING: 'bg-green-50 border-green-100',
                                    CUSTOM: 'bg-slate-50 border-slate-100',
                                  };
                                  const costVal = item.type === 'ACTIVITY'
                                    ? (item.componentDetails?.vendorCost || 0)
                                    : (item.componentDetails?.actualCost || 0);

                                  return (
                                    <div
                                      key={item._id}
                                      className={`flex items-stretch rounded-xl border overflow-hidden transition-all hover:shadow-sm ${typeBg[item.type] || 'bg-slate-50 border-slate-100'}`}
                                    >
                                      {/* Type Indicator Strip */}
                                      <div className={`w-1.5 shrink-0 bg-gradient-to-b ${typeColors[item.type] || 'from-slate-400 to-slate-500'}`} />

                                      {/* Card Body */}
                                      <div className="flex-1 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                                        {/* Type Icon + Info */}
                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${typeColors[item.type] || 'from-slate-400 to-slate-500'} text-white shadow-sm`}>
                                            {item.type === 'HOTEL' && <HotelIcon className="h-4 w-4" />}
                                            {item.type === 'CAB' && <CabIcon className="h-4 w-4" />}
                                            {item.type === 'ACTIVITY' && <ActivityIcon className="h-4 w-4" />}
                                            {item.type === 'MEALS' && <Utensils className="h-4 w-4" />}
                                            {item.type === 'TRANSFER' && <ArrowRightLeft className="h-4 w-4" />}
                                            {item.type === 'SIGHTSEEING' && <Map className="h-4 w-4" />}
                                            {item.type === 'CUSTOM' && <FileText className="h-4 w-4" />}
                                          </div>
                                          <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2 flex-wrap">
                                              <span className="font-bold text-sm text-slate-900">{item.title}</span>
                                              <Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4 font-semibold uppercase">
                                                {item.type}
                                              </Badge>
                                              {item.time && (
                                                <span className="text-[10px] text-slate-500 flex items-center gap-0.5">
                                                  <Clock className="h-3 w-3" /> {item.time}
                                                </span>
                                              )}
                                            </div>
                                            <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-2">{item.description}</p>

                                            {/* Additional Details Row */}
                                            {item.componentDetails && (
                                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                                {item.componentDetails.hotelName && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    🏨 {item.componentDetails.hotelName}
                                                  </span>
                                                )}
                                                {item.componentDetails.vendorName && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    🤝 {item.componentDetails.vendorName}
                                                  </span>
                                                )}
                                                {item.componentDetails.providerPhone && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    📞 {item.componentDetails.providerPhone}
                                                  </span>
                                                )}
                                                {item.componentDetails.providerAddress && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    📍 {item.componentDetails.providerAddress}
                                                  </span>
                                                )}
                                                {item.componentDetails.driverName && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    🚗 {item.componentDetails.driverName} {item.componentDetails.driverPhone ? `(${item.componentDetails.driverPhone})` : ''}
                                                  </span>
                                                )}
                                                {item.componentDetails.vehicleNumber && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    🔢 {item.componentDetails.vehicleNumber}
                                                  </span>
                                                )}
                                                {item.componentDetails.bookingStatus && (
                                                  <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                                                    item.componentDetails.bookingStatus === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                                                    item.componentDetails.bookingStatus === 'Booked' ? 'bg-blue-100 text-blue-800' :
                                                    item.componentDetails.bookingStatus === 'Cancelled' ? 'bg-rose-100 text-rose-800' :
                                                    'bg-amber-100 text-amber-800'
                                                  }`}>
                                                    {item.componentDetails.bookingStatus}
                                                  </span>
                                                )}
                                                {item.componentDetails.confirmationNumber && (
                                                  <span className="text-[10px] bg-white/80 border border-slate-200/60 px-2 py-0.5 rounded-md font-medium text-slate-700">
                                                    📋 #{item.componentDetails.confirmationNumber}
                                                  </span>
                                                )}
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                        {/* Cost Column */}
                                        <div className="flex items-center gap-4 shrink-0">
                                          {(item.type === 'HOTEL' || item.type === 'CAB' || item.type === 'ACTIVITY') && (
                                            <div className="text-right">
                                              <p className="text-[9px] text-slate-400 font-semibold uppercase">Vendor Cost</p>
                                              <div className="relative mt-0.5">
                                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
                                                <Input
                                                  type="number"
                                                  className="h-8 w-28 pl-6 pr-2 text-xs bg-white border-slate-200 focus-visible:ring-emerald-500 rounded-lg font-semibold"
                                                  placeholder="0"
                                                  defaultValue={costVal || ''}
                                                  onBlur={(e) => handleQuickCostUpdate(day._id, item, e.target.value)}
                                                />
                                              </div>
                                              {/* Payment Badges */}
                                              {(item.type === 'HOTEL' || item.type === 'CAB' || item.type === 'ACTIVITY') && (
                                                <div className="flex items-center gap-1 mt-1.5 justify-end flex-wrap">
                                                  <span className="text-[9px] bg-emerald-50/50 text-emerald-700 px-1.5 py-0.5 rounded font-semibold border border-emerald-100">
                                                    Adv: ₹{item.componentDetails?.advanceAmount || 0}
                                                  </span>
                                                  <span className="text-[9px] bg-blue-50/50 text-blue-700 px-1.5 py-0.5 rounded font-semibold border border-blue-100">
                                                    Total Paid: ₹{item.componentDetails?.paidAmount || 0}
                                                  </span>
                                                  <span className="text-[9px] bg-rose-50/50 text-rose-700 px-1.5 py-0.5 rounded font-semibold border border-rose-100">
                                                    Bal: ₹{item.componentDetails?.remainingAmount || 0}
                                                  </span>
                                                </div>
                                              )}
                                            </div>
                                          )}

                                          {/* Edit/Delete */}
                                          <div className="flex items-center gap-1">
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400 hover:text-slate-900" onClick={() => handleOpenEditItem(day._id, item)}>
                                              <Edit2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button size="icon" variant="ghost" className="h-8 w-8 text-rose-400 hover:text-rose-600" onClick={() => deleteItem.mutate({ id, dayId: day._id, itemId: item._id })}>
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </TabsContent>

        {/* 2. Costing & Expenses Ledger */}
        <TabsContent value="costing" className="mt-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Admin Costing View</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Maintain internal expenses, vendor charges, driver allowances, and profit health checks.</p>
            </div>
            <Button onClick={handleOpenAddExpense} className="gap-1.5 bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add Expense Entry
            </Button>
          </div>

          {/* Profit health card summary */}
          <div className="grid gap-4 sm:grid-cols-4">
            <Card className="p-4 border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Package Price</p>
              <p className="text-xl font-bold tracking-tight text-slate-800">₹{(lead.packagePrice || 0).toLocaleString()}</p>
            </Card>
            <Card className="p-4 border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Total Expenses</p>
              <p className="text-xl font-bold tracking-tight text-slate-800">₹{(lead.totalExpenses || 0).toLocaleString()}</p>
            </Card>
            <Card className="p-4 border-slate-100 shadow-sm">
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Internal Profit</p>
              <p className="text-xl font-bold tracking-tight text-slate-800">
                {hasPackagePrice ? `₹${(lead.profit || 0).toLocaleString()}` : '—'}
              </p>
            </Card>
            <Card className={`p-4 shadow-sm border ${marginBadge.bg}`}>
              <p className="text-[10px] uppercase font-semibold flex items-center gap-1">
                Margin Health
              </p>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xl font-bold">
                  {hasPackagePrice ? `${profitMarginPercent.toFixed(1)}%` : '—'}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border bg-white shadow-xs">
                  {marginBadge.label}
                </span>
              </div>
            </Card>
          </div>

          {/* Expense Ledger table list */}
          <Card className="border-slate-100 shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-sm">Expense Details</CardTitle>
              <CardDescription>Grand total calculations update dynamically upon adding package items or entries.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {lead.expenses?.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-10">No miscellaneous expense ledger entries logged. Click Add Expense Entry above.</p>
              ) : (
                <div className="divide-y text-xs">
                  {lead.expenses.map((exp) => (
                    <div key={exp._id} className="p-4 flex items-center justify-between hover:bg-slate-50/50">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-800">{exp.label}</span>
                        </div>
                        {exp.notes && <p className="text-[10px] text-slate-400 italic">{exp.notes}</p>}
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="font-bold text-slate-800">₹{exp.costPrice.toLocaleString()}</span>
                        <div className="flex items-center gap-1.5">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 hover:text-slate-900" onClick={() => handleOpenEditExpense(exp)}>
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-rose-400 hover:text-rose-600" onClick={() => deleteExpense.mutate({ id, expenseId: exp._id })}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 3. Customer Quotation View */}
        <TabsContent value="quote" className="mt-6 space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Customer View</h3>
              <p className="text-xs text-muted-foreground mt-0.5">This quotation preview hides vendor names, margins, and cost sheets for customer sharing.</p>
            </div>
            <Button variant="outline" className="gap-1.5 rounded-full px-5" onClick={() => window.print()}>
              <Printer className="h-4 w-4" /> Print Quotation
            </Button>
          </div>

          <Card className="border border-slate-100 max-w-3xl mx-auto rounded-3xl overflow-hidden shadow-md bg-white print:border-0 print:shadow-none">
            {/* Quote Header Banner */}
            <div className="bg-slate-900 text-white p-8 relative flex flex-col justify-end h-56">
              <div className="absolute inset-0 bg-blue-950/20 mix-blend-overlay" />
              <div className="relative z-10 space-y-2">
                <span className="text-[10px] uppercase font-bold tracking-wider text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
                  Custom Tour Quotation
                </span>
                <h2 className="text-2xl font-bold tracking-tight text-slate-100">{lead.destination} Tour Schedule</h2>
                <p className="text-xs opacity-80">{lead.numberOfDays} Days Trip planned for: <strong>{lead.name}</strong></p>
              </div>
            </div>

            {/* Quote Details Itinerary */}
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <h3 className="font-bold text-sm border-b pb-1 text-slate-800">Itinerary Schedule</h3>
                {lead.itinerary?.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No day-wise itinerary details configured yet.</p>
                ) : (
                  <div className="space-y-4">
                    {lead.itinerary.map((day) => (
                      <div key={day._id} className="space-y-1">
                        <h4 className="font-bold text-xs text-slate-700">Day {day.dayNumber}: {day.title}</h4>
                        {day.items?.map((it) => {
                          const typeLabel = it.type === 'HOTEL' ? 'Hotel' : it.type === 'CAB' ? 'Cab' : it.type === 'ACTIVITY' ? 'Activity' : '';
                          return (
                            <p key={it._id} className="text-xs text-muted-foreground leading-relaxed pl-4">
                              &bull; {typeLabel ? <strong className="text-slate-700">{typeLabel}: </strong> : ''}
                              {it.description || it.title}
                            </p>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Package price */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-800">Package Pricing</h4>
                  <p className="text-[10px] text-muted-foreground">All inclusions and transfers as scheduled.</p>
                </div>
                <p className="text-xl font-bold tracking-tight text-slate-900">₹{(lead.packagePrice || 0).toLocaleString()}</p>
              </div>

              {/* Direct Payments */}
              {lead.transactions && lead.transactions.some(tx => tx.type === 'CLIENT_DIRECT_VENDOR') && (
                <div className="space-y-3 pt-2">
                  <h3 className="font-bold text-xs border-b pb-1 text-slate-800">Direct Payments Paid On-Site</h3>
                  <div className="space-y-2">
                    {lead.transactions
                      .filter(tx => tx.type === 'CLIENT_DIRECT_VENDOR')
                      .map((tx) => (
                        <div key={tx._id} className="flex items-center justify-between p-3.5 rounded-2xl border border-dashed border-purple-200 bg-purple-50/20 text-xs">
                          <div className="space-y-0.5">
                            <span className="font-semibold text-slate-700">
                              {tx.componentTitle || 'On-Site Vendor Payment'}
                            </span>
                            <div className="flex items-center gap-2 text-[10px] text-slate-500">
                              <span>Paid on: {tx.paymentDate ? new Date(tx.paymentDate).toLocaleDateString() : new Date(tx.createdAt).toLocaleDateString()}</span>
                              {tx.notes && <span>&bull; {tx.notes}</span>}
                            </div>
                          </div>
                          <span className="font-bold text-purple-700">₹{tx.amount.toLocaleString()}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 4. Booking & Payment Ledger */}
        <TabsContent value="payments" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Transaction Ledger */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-slate-100 shadow-sm">
                <CardHeader className="pb-4 border-b flex flex-row items-center justify-between gap-4 flex-wrap">
                  <div>
                    <CardTitle className="text-base">Transactions Ledger</CardTitle>
                    <CardDescription>Comprehensive ledger tracking client payments, company disbursements, and spot payments.</CardDescription>
                  </div>
                  <Button onClick={handleOpenAddTransaction} className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5 size-sm rounded-lg">
                    <Plus className="h-4 w-4" /> Log Transaction
                  </Button>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {/* Client Summary Row */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Customer Payment Metrics</h4>
                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
                      <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Selling Price</span>
                        <p className="text-lg font-bold text-slate-800 mt-1">₹{(lead.packagePrice || 0).toLocaleString()}</p>
                      </div>
                      <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Total Client Paid</span>
                        <p className="text-lg font-bold text-slate-800 mt-1">₹{(lead.totalPaidByClient || 0).toLocaleString()}</p>
                        {lead.clientDirectPaid > 0 && (
                          <span className="text-[9px] text-purple-600 font-medium">(₹{lead.clientDirectPaid.toLocaleString()} direct to vendors)</span>
                        )}
                      </div>
                      <div className={`p-4 border rounded-xl ${lead.remainingAmount > 0 ? 'bg-rose-50/30 border-rose-100/80 text-rose-950' : 'bg-emerald-50/30 border-emerald-100/80 text-emerald-950'}`}>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Client Balance Owed</span>
                        <p className={`text-lg font-bold mt-1 ${lead.remainingAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          ₹{(lead.remainingAmount || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Vendor Summary Row */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Vendor Expense Metrics</h4>
                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
                      <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Total Cost (Expenses)</span>
                        <p className="text-lg font-bold text-slate-800 mt-1">₹{(lead.totalExpenses || 0).toLocaleString()}</p>
                      </div>
                      <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50">
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Paid to Vendors</span>
                        <p className="text-lg font-bold text-slate-800 mt-1">₹{(lead.totalPaidToVendors || 0).toLocaleString()}</p>
                        <span className="text-[9px] text-slate-400 block mt-0.5">
                          Co: ₹{(lead.companyPaidToVendors || 0).toLocaleString()} | Cl: ₹{(lead.clientDirectPaid || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className={`p-4 border rounded-xl ${lead.remainingVendorBalance > 0 ? 'bg-amber-50/30 border-amber-100/80 text-amber-950' : 'bg-slate-50/50 border-slate-100 text-slate-800'}`}>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Vendor Owed Balance</span>
                        <p className={`text-lg font-bold mt-1 ${lead.remainingVendorBalance > 0 ? 'text-amber-600' : 'text-slate-600'}`}>
                          ₹{(lead.remainingVendorBalance || 0).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Ledger Table */}
                  <div className="space-y-2.5 pt-4 border-t border-slate-100">
                    <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Audit transaction history</h4>
                    <div className="border border-slate-100 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left">
                          <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                            <tr>
                              <th className="px-4 py-2.5">Date</th>
                              <th className="px-4 py-2.5">Transaction Type</th>
                              <th className="px-4 py-2.5 text-right">Amount</th>
                              <th className="px-4 py-2.5">Reference / Notes</th>
                              <th className="px-4 py-2.5 text-center">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 bg-white">
                            {!lead.transactions || lead.transactions.length === 0 ? (
                              <tr>
                                <td colSpan="5" className="px-4 py-8 text-center text-slate-400 italic">
                                  No transaction records found. Click "Log Transaction" above to add the initial customer payment or vendor advance.
                                </td>
                              </tr>
                            ) : (
                              lead.transactions.map((tx) => {
                                const typeBadge = 
                                  tx.type === 'CLIENT_PAYMENT' ? { label: 'Client Payment', bg: 'bg-emerald-50 text-emerald-700 border-emerald-100' } :
                                  tx.type === 'CLIENT_DIRECT_VENDOR' ? { label: 'Client Direct Vendor', bg: 'bg-purple-50 text-purple-700 border-purple-100' } :
                                  { label: 'Company Vendor', bg: 'bg-indigo-50 text-indigo-700 border-indigo-100' };

                                return (
                                  <tr key={tx._id} className="hover:bg-slate-50/40">
                                    <td className="px-4 py-3 whitespace-nowrap text-slate-500 font-medium">
                                      {tx.paymentDate ? new Date(tx.paymentDate).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-4 py-3">
                                      <div className="space-y-0.5">
                                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${typeBadge.bg}`}>
                                          {typeBadge.label}
                                        </span>
                                        {tx.componentTitle && (
                                          <p className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]" title={tx.componentTitle}>
                                            🔗 {tx.componentTitle}
                                          </p>
                                        )}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-right font-bold text-slate-800 whitespace-nowrap">
                                      ₹{tx.amount.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 max-w-[280px]">
                                      <div className="space-y-0.5">
                                        {(tx.paymentMode || tx.transactionReference) && (
                                          <p className="text-[10px] text-slate-500 font-semibold uppercase">
                                            {tx.paymentMode || 'N/A'} {tx.transactionReference ? `(${tx.transactionReference})` : ''}
                                          </p>
                                        )}
                                        {tx.notes && <p className="text-[10px] text-slate-400 italic leading-relaxed">{tx.notes}</p>}
                                      </div>
                                    </td>
                                    <td className="px-4 py-3 text-center whitespace-nowrap">
                                      <div className="flex items-center justify-center gap-1">
                                        <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400 hover:text-slate-900" onClick={() => handleOpenEditTransaction(tx)}>
                                          <Edit2 className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button size="icon" variant="ghost" className="h-7 w-7 text-rose-400 hover:text-rose-600" onClick={() => deleteTransaction.mutate({ id, transactionId: tx._id })}>
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>
                                    </td>
                                  </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Package details editor */}
            <div className="space-y-6">
              <Card className="border-slate-100 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base">Selling Configuration</CardTitle>
                  <CardDescription>Define the contract selling price to calculate client balances and margins.</CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="packageSellingPrice" className="text-xs">Package Selling Price (₹)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="packageSellingPrice"
                          type="number"
                          placeholder="Price"
                          value={packagePriceVal}
                          onChange={(e) => setPackagePriceVal(e.target.value)}
                          className="font-bold text-slate-800"
                        />
                        <Button
                          type="button"
                          onClick={handleUpdatePackagePrice}
                          disabled={updatePayment.isLoading}
                          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 rounded-lg"
                        >
                          Update
                        </Button>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Saves manually. Affects profit margin health checks and outstanding calculation balances.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* WhatsApp guides */}
              <Card className="border-slate-100 shadow-sm">
                <CardHeader className="pb-3 border-b">
                  <CardTitle className="text-base flex items-center gap-1.5 text-blue-600">
                    <Share2 className="h-5 w-5" /> WhatsApp Billing Alerts
                  </CardTitle>
                  <CardDescription>Direct client communications with updated transaction balances.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  <Button variant="outline" className="w-full justify-start text-xs font-semibold gap-2 border-slate-200" onClick={sendPackageSummary}>
                    <Send className="h-3.5 w-3.5 text-blue-600" /> Send Price Quotation
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-xs font-semibold gap-2 border-slate-200" onClick={sendFullItinerary}>
                    <Send className="h-3.5 w-3.5 text-blue-600" /> Send Day-wise Itinerary
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-xs font-semibold gap-2 border-slate-200" onClick={() => triggerWhatsApp(`Hello ${lead.name},\n\nWe have received your payment summary log.\n\nTotal Paid: ₹${(lead.totalPaidByClient || 0).toLocaleString()}\nOutstanding Balance: ₹${(lead.remainingAmount || 0).toLocaleString()}.\n\nThank you for choosing us.`)}>
                    <Send className="h-3.5 w-3.5 text-blue-600" /> Send Payment Receipt
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-xs font-semibold gap-2 border-slate-200" onClick={() => triggerWhatsApp(`Hello ${lead.name},\n\nWe have updated your booking ledger details.\n\nTotal Package: ₹${(lead.packagePrice || 0).toLocaleString()}\nTotal Paid: ₹${(lead.totalPaidByClient || 0).toLocaleString()}\nOutstanding Owed: ₹${(lead.remainingAmount || 0).toLocaleString()}.\n\nPlease arrange for the settlement.`)}>
                    <Send className="h-3.5 w-3.5 text-blue-600" /> Send Balance Due Alert
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* 5. Activity Timeline log */}
        <TabsContent value="timeline" className="mt-6">
          <Card className="border-slate-100 shadow-sm">
            <CardHeader>
              <CardTitle className="text-base">Audit Trail logs</CardTitle>
              <CardDescription>Track status changes, edits, or pricing adjustments for this enquiry.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {lead.timeline?.length === 0 ? (
                <p className="text-xs text-muted-foreground py-6">No operations timeline logged yet.</p>
              ) : (
                <div className="relative pl-6 space-y-4">
                  <div className="absolute top-2 bottom-2 left-2 w-0.5 bg-slate-100" />
                  {lead.timeline.map((log) => (
                    <div key={log._id} className="relative flex gap-3 text-xs leading-relaxed text-slate-600">
                      <div className="absolute -left-5 h-2 w-2 rounded-full bg-slate-300 ring-4 ring-white mt-1.5" />
                      <div className="flex-1">
                        <span className="font-bold text-slate-800">{log.action}: </span>
                        <span>{log.description}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {new Date(log.createdAt).toLocaleString()} &bull; By: {log.performedBy?.name || 'Admin'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Day Modal Dialog */}
      <Dialog open={dayModalOpen} onOpenChange={setDayModalOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingDay ? 'Edit Day' : 'Add Day to Itinerary'}</DialogTitle>
            <DialogDescription>Input title narrative for the tour itinerary stop.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="dayTitleInput">Day Title *</Label>
              <Input
                id="dayTitleInput"
                placeholder="e.g. Arrival & Hotel Check-in"
                value={dayTitle}
                onChange={(e) => setDayTitle(e.target.value)}
              />
            </div>
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setDayModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveDay} className="bg-blue-600 hover:bg-blue-700">Save</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Itinerary Item Component Modal Dialog */}
      <Dialog open={itemModalOpen} onOpenChange={setItemModalOpen}>
        <DialogContent className={`w-[95vw] max-h-[90vh] overflow-y-auto rounded-2xl p-6 ${(!editingItem && ['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type'))) ? 'max-w-4xl md:max-w-5xl' : 'max-w-3xl md:max-w-4xl'}`}>
          <DialogHeader className="pb-4 border-b">
            <DialogTitle>{editingItem ? 'Edit Component Item' : 'Add Itinerary Component'}</DialogTitle>
            <DialogDescription>Attach Hotel details, Cabs operators, sightseeing logs or meals.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleItemSubmit(onSaveItem)} className="space-y-6 pt-4">
            <div className={`grid grid-cols-1 gap-6 items-start ${(!editingItem && ['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type'))) ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
              
              {/* Column 1: General Info */}
              {(!editingItem || !['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type'))) && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100/80">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">General Information</p>
                    
                    {!editingItem ? (
                      <div className="space-y-1.5">
                        <Label className="text-xs">Component Type *</Label>
                        <Select
                          value={watchItem('type') || 'HOTEL'}
                          onValueChange={(val) => setItemValue('type', val)}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="HOTEL">Hotel Partner</SelectItem>
                            <SelectItem value="CAB">Cab Operator</SelectItem>
                            <SelectItem value="ACTIVITY">Activity Provider</SelectItem>
                            <SelectItem value="MEALS">Meals Details</SelectItem>
                            <SelectItem value="TRANSFER">Transfer Route</SelectItem>
                            <SelectItem value="SIGHTSEEING">Sightseeing Stop</SelectItem>
                            <SelectItem value="CUSTOM">Custom Section</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="text-xs font-bold text-slate-700 bg-white border border-slate-100 rounded-lg p-2.5">
                        Component Type: <span className="text-slate-500 font-semibold">{watchItem('type')}</span>
                      </div>
                    )}

                    {!['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type')) && (
                      <div className="space-y-1.5">
                        <Label htmlFor="itemTime" className="text-xs">Schedule Time (Optional)</Label>
                        <Input id="itemTime" placeholder="e.g. Morning, 09:00 AM" {...registerItem('time')} className="bg-white" />
                      </div>
                    )}

                    {!['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type')) && (
                      <>
                        <div className="space-y-1.5">
                          <Label htmlFor="itemTitle" className="text-xs">Item Label / Name *</Label>
                          <Input id="itemTitle" placeholder="e.g. Solang Valley Cab Pickup" required={!['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type'))} {...registerItem('title')} className="bg-white" />
                        </div>

                        <div className="space-y-1.5">
                          <Label htmlFor="itemDesc" className="text-xs">Itinerary Description (Customer Facing)</Label>
                          <Textarea id="itemDesc" placeholder="Narrative visible in client quotation details..." {...registerItem('description')} className="min-h-[100px] bg-white resize-none" />
                        </div>
                      </>
                    )}

                    {['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type')) && (
                      <div className="text-[11px] text-slate-500 leading-relaxed bg-white border border-dashed rounded-lg p-3">
                        This component type uses automated descriptions generated from specific partner parameters on the right.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Column 2: Specific Partner details */}
              {['HOTEL', 'CAB', 'ACTIVITY'].includes(watchItem('type')) && (
                <div className="space-y-4">
                  {watchItem('type') === 'HOTEL' && (
                  <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100/80">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Hotel Specific Details</p>
                    
                    <div className="grid gap-3 grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Category Preference</Label>
                        <Select value={watchItem('componentDetails.hotelCategory') || '3 Star'} onValueChange={(val) => setItemValue('componentDetails.hotelCategory', val)}>
                          <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="2 Star">2 Star</SelectItem>
                            <SelectItem value="3 Star">3 Star</SelectItem>
                            <SelectItem value="4 Star">4 Star</SelectItem>
                            <SelectItem value="5 Star">5 Star</SelectItem>
                            <SelectItem value="Luxury">Luxury</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Meal Plan</Label>
                        <Select value={watchItem('componentDetails.mealPlan') || 'CP'} onValueChange={(val) => setItemValue('componentDetails.mealPlan', val)}>
                          <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="EP">EP (Room Only)</SelectItem>
                            <SelectItem value="CP">CP (Breakfast)</SelectItem>
                            <SelectItem value="MAP">MAP (Half Board)</SelectItem>
                            <SelectItem value="AP">AP (Full Board)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-3 grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="hotelRooms">Rooms</Label>
                        <Input id="hotelRooms" type="number" min={1} defaultValue={1} {...registerItem('componentDetails.roomCount')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="hotelNights">Nights</Label>
                        <Input id="hotelNights" type="number" min={1} defaultValue={1} {...registerItem('componentDetails.nights')} className="bg-white" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="hotelNameInput">Assigned Hotel Name</Label>
                      <Input id="hotelNameInput" placeholder="Hotel Name" {...registerItem('componentDetails.hotelName')} className="bg-white" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="hotelVendorSelect">Hotel Vendor</Label>
                      <Select value={watchItem('componentDetails.vendorId') || ''} onValueChange={(val) => {
                        const vend = vendors.find(v => v.id === val);
                        setItemValue('componentDetails.vendorId', val);
                        setItemValue('componentDetails.vendorName', vend?.name || '');
                        if (vend) {
                          setItemValue('componentDetails.hotelName', vend.name || '');
                          setItemValue('componentDetails.providerPhone', vend.phone || '');
                          setItemValue('componentDetails.providerAddress', vend.location || '');
                        }
                      }}>
                        <SelectTrigger className="bg-white"><SelectValue placeholder="Select Vendor" /></SelectTrigger>
                        <SelectContent>
                          {vendors.filter(v => v.type === 'HOTEL').map(v => (
                            <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="hotelPhoneInput">Hotel Phone</Label>
                        <Input id="hotelPhoneInput" placeholder="Hotel Phone" {...registerItem('componentDetails.providerPhone')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="hotelAddressInput">Hotel Address</Label>
                        <Input id="hotelAddressInput" placeholder="Hotel Address" {...registerItem('componentDetails.providerAddress')} className="bg-white" />
                      </div>
                    </div>

                    <div className="grid gap-3 grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="hotelConf">Confirmation No</Label>
                        <Input id="hotelConf" placeholder="Conf Code" {...registerItem('componentDetails.confirmationNumber')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Booking Status</Label>
                        <Select value={watchItem('componentDetails.bookingStatus') || 'Pending'} onValueChange={(val) => setItemValue('componentDetails.bookingStatus', val)}>
                          <SelectTrigger className="bg-white"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Booked">Booked</SelectItem>
                            <SelectItem value="Confirmed">Confirmed</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                )}

                {watchItem('type') === 'CAB' && (
                  <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100/80">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Cab Routing Details</p>
                    
                    <div className="grid gap-3 grid-cols-2">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="cabPickup">Pickup</Label>
                        <Input id="cabPickup" placeholder="Pickup Station" {...registerItem('componentDetails.pickup')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="cabDrop">Drop</Label>
                        <Input id="cabDrop" placeholder="Drop Station" {...registerItem('componentDetails.drop')} className="bg-white" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="cabDays">Number of Days</Label>
                      <Input id="cabDays" type="number" min={1} defaultValue={1} {...registerItem('componentDetails.numberOfDays')} className="bg-white" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="cabVehicleType">Cab Name / Vehicle Type</Label>
                      <Input
                        id="cabVehicleType"
                        list="vehicleTypeOptions"
                        placeholder="e.g. SUV, Innova Crysta"
                        {...registerItem('componentDetails.vehicleType')}
                        className="bg-white"
                      />
                      <datalist id="vehicleTypeOptions">
                        <option value="SUV" />
                        <option value="Sedan" />
                        <option value="Hatchback" />
                        <option value="Tempo Traveller" />
                        <option value="Mini Bus" />
                        <option value="Bus" />
                        <option value="Innova" />
                        <option value="Innova Crysta" />
                        <option value="Ertiga" />
                        <option value="Swift Dzire" />
                      </datalist>
                    </div>
                  </div>
                )}

                {watchItem('type') === 'ACTIVITY' && (
                  <div className="bg-slate-50 p-4 rounded-xl space-y-4 border border-slate-100/80">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">Activity Partner Details</p>
                    
                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="actName">Activity Name</Label>
                      <Input id="actName" placeholder="e.g. Paragliding at Solang Valley" {...registerItem('componentDetails.activityName')} className="bg-white" />
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="actPrice">Customer Price (₹)</Label>
                      <Input id="actPrice" type="number" min={0} defaultValue={0} {...registerItem('componentDetails.customerPrice')} className="bg-white" />
                    </div>



                    <div className="space-y-4">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="actProvName">Provider Name</Label>
                        <Input id="actProvName" placeholder="Provider Name" {...registerItem('componentDetails.providerName')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="actProvPhone">Provider Phone</Label>
                        <Input id="actProvPhone" placeholder="Provider Phone" {...registerItem('componentDetails.providerPhone')} className="bg-white" />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="actProvAddress">Provider Address</Label>
                        <Input id="actProvAddress" placeholder="Provider Address" {...registerItem('componentDetails.providerAddress')} className="bg-white" />
                      </div>
                    </div>
                  </div>
                )}

                </div>
              )}

              {/* Column 3: Supplier Payment & Driver/Representative details */}
              <div className="space-y-4">
                <div className="bg-emerald-50/40 p-4 rounded-xl space-y-4 border border-emerald-100/50">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1 uppercase tracking-wider">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-600" />
                    {watchItem('type') === 'HOTEL'
                      ? 'Hotel Payment Details'
                      : ['CAB', 'TRANSFER'].includes(watchItem('type'))
                        ? 'Supplier Payment & Driver/Rep Details'
                        : 'Supplier Payment Details'}
                  </p>
                  
                  <div className="grid gap-3 grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="itemActualCost">Total Cost (₹)</Label>
                      <Input id="itemActualCost" type="number" min={0} placeholder="Total Cost" {...registerItem('componentDetails.actualCost')} className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="itemAdvanceAmount">Advance Paid (₹)</Label>
                      <Input id="itemAdvanceAmount" type="number" min={0} placeholder="Advance Paid" {...registerItem('componentDetails.advanceAmount')} className="bg-white" />
                    </div>
                  </div>

                  <div className="grid gap-3 grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold" htmlFor="itemPaidAmount">Total Paid (₹)</Label>
                      <Input
                        id="itemPaidAmount"
                        type="number"
                        readOnly
                        value={(Number(watchItem('componentDetails.paidAmount')) || 0) + (Number(watchItem('componentDetails.advanceAmount')) || 0)}
                        className="bg-slate-100 font-semibold text-slate-700 cursor-not-allowed border-slate-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs" htmlFor="itemRemainingAmount">Remaining Bal (₹)</Label>
                      <Input
                        id="itemRemainingAmount"
                        type="number"
                        readOnly
                        value={
                          Math.max(0,
                            (Number(watchItem('componentDetails.actualCost')) || 0)
                            - (Number(watchItem('componentDetails.advanceAmount')) || 0)
                            - (Number(watchItem('componentDetails.paidAmount')) || 0)
                          )
                        }
                        className="bg-slate-100 text-slate-600 cursor-not-allowed border-slate-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Booking Status *</Label>
                    <Select
                      value={watchItem('componentDetails.bookingStatus') || 'Pending'}
                      onValueChange={(val) => setItemValue('componentDetails.bookingStatus', val)}
                    >
                      <SelectTrigger className="bg-white text-xs h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Booked">Booked</SelectItem>
                        <SelectItem value="Confirmed">Confirmed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Log Payments Section */}
                  <div className="space-y-3 pt-3 border-t border-emerald-100/50">
                    <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">Log Payment Transactions</p>
                    
                    {/* Add Payment Form */}
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 space-y-2">
                      <div className="grid gap-2 grid-cols-2">
                        <div className="space-y-1">
                          <Label className="text-[10px] font-semibold text-slate-500">Amount (₹)</Label>
                          <Input
                            type="number"
                            min={1}
                            placeholder="e.g. 200"
                            value={newPayAmount}
                            onChange={(e) => setNewPayAmount(e.target.value)}
                            className="bg-white h-7 text-xs px-2"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAddLocalPayment();
                              }
                            }}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-[10px] font-semibold text-slate-500">Paid By</Label>
                          <Select value={newPayPayer} onValueChange={newPayPayer => setNewPayPayer(newPayPayer)}>
                            <SelectTrigger className="bg-white h-7 text-xs px-2"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Company">Company</SelectItem>
                              <SelectItem value="Client">Client (Direct)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <Button
                        type="button"
                        onClick={handleAddLocalPayment}
                        className="w-full bg-[#166534] hover:bg-[#14532d] text-white text-xs h-7 rounded-md font-semibold"
                      >
                        Add Payment Entry
                      </Button>
                    </div>

                    {/* View Payments Button */}
                    <div className="pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPaymentHistoryModalOpen(true)}
                        className="w-full text-xs h-8 border-[#166534] text-[#166534] hover:bg-[#166534]/10 font-semibold flex items-center justify-center gap-1.5 rounded-lg"
                      >
                        <FileText size={13} />
                        View Logged Payments ({(watchItem('componentDetails.payments') || []).length})
                      </Button>
                    </div>
                  </div>

                  {['CAB', 'TRANSFER'].includes(watchItem('type')) && (
                    <div className="space-y-3 pt-2 border-t border-emerald-100/50">
                      <div className="space-y-1.5">
                        <Label className="text-xs" htmlFor="itemDriverName">Driver / Rep Name</Label>
                        <Input id="itemDriverName" placeholder="Name" {...registerItem('componentDetails.driverName')} className="bg-white" />
                      </div>
                      
                      <div className="grid gap-3 grid-cols-2">
                        <div className="space-y-1.5">
                          <Label className="text-xs" htmlFor="itemDriverPhone">Driver Phone</Label>
                          <Input id="itemDriverPhone" placeholder="Phone" {...registerItem('componentDetails.driverPhone')} className="bg-white" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-xs" htmlFor="itemVehicleNumber">Vehicle / Plate No</Label>
                          <Input id="itemVehicleNumber" placeholder="Plate No" {...registerItem('componentDetails.vehicleNumber')} className="bg-white" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>

            <DialogFooter className="pt-4 border-t flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setItemModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Save Component</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Payment History Dialog Modal */}
      <Dialog open={paymentHistoryModalOpen} onOpenChange={setPaymentHistoryModalOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Payment History: {watchItem('title') || 'Component'}</DialogTitle>
            <DialogDescription>Review, edit, or delete logged payment entries.</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4 max-h-[300px] overflow-y-auto pr-1">
            {/* Special row for Advance Payment */}
            <div className="flex justify-between items-center bg-blue-50/50 border border-blue-100 rounded-xl p-3 text-sm shadow-xs">
              {isEditingAdvance ? (
                <div className="flex gap-2 items-center w-full">
                  <Input
                    type="number"
                    className="h-8 text-sm w-24 bg-white"
                    value={editingAdvanceAmount}
                    onChange={(e) => setEditingAdvanceAmount(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveEditAdvance();
                      }
                    }}
                  />
                  <span className="text-xs text-slate-500 font-semibold">(Advance Payment)</span>
                  <button
                    type="button"
                    onClick={handleSaveEditAdvance}
                    className="text-blue-600 hover:text-blue-700 font-bold text-xs ml-auto"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingAdvance(false)}
                    className="text-slate-500 hover:text-slate-700 text-xs ml-1"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <span className="font-bold text-slate-800">₹{watchItem('componentDetails.advanceAmount') || 0}</span>
                    <span className="text-blue-700/80 font-medium ml-1.5">
                      (Advance Payment)
                    </span>
                  </div>
                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={handleStartEditAdvance}
                      className="text-slate-400 hover:text-blue-600 p-1"
                      title="Edit advance payment"
                    >
                      <Edit2 size={14} />
                    </button>
                    {/* No delete button for Advance payment */}
                  </div>
                </>
              )}
            </div>

            {(watchItem('componentDetails.payments') || []).map((pay, pIdx) => {
              const isEditing = editingPayIndex === pIdx;
              return (
                <div
                  key={pIdx}
                  className="flex justify-between items-center bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm shadow-xs"
                >
                  {isEditing ? (
                    <div className="flex gap-2 items-center w-full">
                      <Input
                        type="number"
                        className="h-8 text-sm w-24 bg-white"
                        value={editingPayAmount}
                        onChange={(e) => setEditingPayAmount(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveEditLocalPayment(pIdx);
                          }
                        }}
                      />
                      <Select value={editingPayPayer} onValueChange={setEditingPayPayer}>
                        <SelectTrigger className="h-8 text-sm bg-white w-28 px-2"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Company">Company</SelectItem>
                          <SelectItem value="Client">Client</SelectItem>
                        </SelectContent>
                      </Select>
                      <button
                        type="button"
                        onClick={() => handleSaveEditLocalPayment(pIdx)}
                        className="text-emerald-600 hover:text-emerald-700 font-bold text-xs"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPayIndex(null)}
                        className="text-slate-500 hover:text-slate-700 text-xs ml-1"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        <span className="font-bold text-slate-800">₹{pay.amount}</span>
                        <span className="text-slate-500 ml-1.5">
                          paid by {pay.paidBy === 'Client' ? 'Customer directly' : 'Company'}
                        </span>
                      </div>
                      <div className="flex gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleStartEditLocalPayment(pIdx, pay)}
                          className="text-slate-400 hover:text-blue-600 p-1"
                          title="Edit payment"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLocalPayment(pIdx)}
                          className="text-slate-400 hover:text-red-600 p-1"
                          title="Delete payment"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
            {(watchItem('componentDetails.payments') || []).length === 0 && (
              <p className="text-xs text-slate-400 text-center py-6 italic bg-slate-50 border border-dashed rounded-xl">
                No logged payments for this item yet.
              </p>
            )}
          </div>
          
          <DialogFooter className="pt-2">
            <Button type="button" className="bg-[#166534] hover:bg-[#14532d] text-white font-semibold" onClick={() => setPaymentHistoryModalOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Expense Modal Dialog */}
      <Dialog open={expenseModalOpen} onOpenChange={setExpenseModalOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingExpense ? 'Edit Expense Record' : 'Log New Expense Entry'}</DialogTitle>
            <DialogDescription>Input cost parameters, labels, and notes.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleExpenseSubmit(onSaveExpense)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="expLabel">Expense Label *</Label>
              <Input id="expLabel" placeholder="e.g. Fuel Allowance / Permits" required {...registerExpense('label')} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="expCost">Cost Price (₹) *</Label>
                <Input id="expCost" type="number" min={0} required {...registerExpense('costPrice')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="expNotes">Notes (Optional)</Label>
                <Input id="expNotes" placeholder="Ledger details..." {...registerExpense('notes')} />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setExpenseModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Save Entry</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Day Notes Modal Dialog */}
      <Dialog open={notesModalOpen} onOpenChange={setNotesModalOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <StickyNote className="h-5 w-5 text-amber-600" />
              Day Notes
            </DialogTitle>
            <DialogDescription>Add internal notes for this itinerary day. These notes are only visible to admins.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <Textarea
              placeholder="Write internal notes about this day... (e.g. special arrangements, vendor contacts, reminders)"
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              className="min-h-[150px] resize-none bg-amber-50/30 border-amber-200/50 focus-visible:ring-amber-500"
            />
            <DialogFooter className="pt-2">
              <Button variant="outline" onClick={() => setNotesModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveNotes} className="bg-amber-600 hover:bg-amber-700 gap-1.5">
                <StickyNote className="h-4 w-4" /> Save Notes
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* Lead Edit Modal Dialog */}
      <Dialog open={leadEditModalOpen} onOpenChange={setLeadEditModalOpen}>
        <DialogContent className="max-w-lg rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Edit2 className="h-5 w-5 text-slate-600" />
              Edit Lead Details
            </DialogTitle>
            <DialogDescription>Update the customer and trip details for this enquiry.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleLeadSubmit(onSaveLeadEdit)} className="space-y-4 py-2">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="editLeadName">Customer Name *</Label>
                <Input id="editLeadName" placeholder="Full Name" required {...registerLead('name')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editLeadPhone">Phone *</Label>
                <Input id="editLeadPhone" placeholder="Phone Number" required {...registerLead('phone')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="editLeadEmail">Email</Label>
                <Input id="editLeadEmail" type="email" placeholder="Email Address" {...registerLead('email')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editLeadDest">Destination *</Label>
                <Input id="editLeadDest" placeholder="e.g. Manali" required {...registerLead('destination')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="editLeadAdults">Adults *</Label>
                <Input id="editLeadAdults" type="number" min={1} required {...registerLead('numberOfAdults')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editLeadChildren">Children</Label>
                <Input id="editLeadChildren" type="number" min={0} {...registerLead('numberOfChildren')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editLeadDays">Days *</Label>
                <Input id="editLeadDays" type="number" min={1} required {...registerLead('numberOfDays')} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="editLeadBudget">Budget (₹)</Label>
                <Input id="editLeadBudget" type="number" min={0} placeholder="Optional" {...registerLead('budget')} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="editLeadReferral">Referral Code</Label>
                <Input id="editLeadReferral" placeholder="Optional" {...registerLead('referralNo')} />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setLeadEditModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Log/Edit Transaction Modal Dialog */}
      <Dialog open={transactionModalOpen} onOpenChange={setTransactionModalOpen}>
        <DialogContent className="max-w-md rounded-2xl bg-white border border-slate-100">
          <DialogHeader>
            <DialogTitle>{editingTransaction ? 'Edit Transaction Log' : 'Log New Transaction'}</DialogTitle>
            <DialogDescription>
              Record client payments, company disbursements to vendors, or direct-to-vendor on-site client payments.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleTxSubmit(onSaveTransaction)} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Transaction Type *</Label>
              <Select
                value={watchTx('type') || 'CLIENT_PAYMENT'}
                onValueChange={(val) => setTxValue('type', val)}
              >
                <SelectTrigger className="bg-white text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CLIENT_PAYMENT">Client Payment to Company (Advance/Installment)</SelectItem>
                  <SelectItem value="CLIENT_DIRECT_VENDOR">Client Direct Payment to Vendor (On-Site)</SelectItem>
                  <SelectItem value="COMPANY_VENDOR">Company Payment to Vendor (Direct)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-3 grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs" htmlFor="txAmount">Amount (₹) *</Label>
                <Input id="txAmount" type="number" min={1} required {...registerTx('amount')} className="bg-white text-xs h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs" htmlFor="txDate">Transaction Date *</Label>
                <Input id="txDate" type="date" required {...registerTx('paymentDate')} className="bg-white text-xs h-9" />
              </div>
            </div>

            <div className="grid gap-3 grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold" htmlFor="txMode">Payment Mode</Label>
                <Select
                  value={watchTx('paymentMode') || 'Bank Transfer'}
                  onValueChange={(val) => setTxValue('paymentMode', val)}
                >
                  <SelectTrigger className="bg-white text-xs h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                    <SelectItem value="UPI / GPay / PhonePe">UPI / GPay / PhonePe</SelectItem>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Credit / Debit Card">Credit / Debit Card</SelectItem>
                    <SelectItem value="Cheque">Cheque</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs" htmlFor="txRef">Transaction Reference</Label>
                <Input id="txRef" placeholder="e.g. UTR / Tx ID" {...registerTx('transactionReference')} className="bg-white text-xs h-9" />
              </div>
            </div>

            {/* If type is vendor payment, show component drop down */}
            {['CLIENT_DIRECT_VENDOR', 'COMPANY_VENDOR'].includes(watchTx('type')) && (
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Link to Itinerary Component *</Label>
                <Select
                  value={watchTx('componentId') || ''}
                  onValueChange={(val) => setTxValue('componentId', val)}
                >
                  <SelectTrigger className="bg-white text-xs h-9">
                    <SelectValue placeholder="Select hotel, cab, or activity..." />
                  </SelectTrigger>
                  <SelectContent>
                    {linkableComponents.length === 0 ? (
                      <SelectItem disabled value="none">No itinerary items found</SelectItem>
                    ) : (
                      linkableComponents.map((comp) => (
                        <SelectItem key={comp.id} value={comp.id}>{comp.label}</SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs" htmlFor="txNotes">Notes / Description (Optional)</Label>
              <Textarea id="txNotes" placeholder="e.g. advance paid to cab driver, final installment check-out payment..." {...registerTx('notes')} className="min-h-[80px] text-xs resize-none" />
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" onClick={() => setTransactionModalOpen(false)}>Cancel</Button>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                {editingTransaction ? 'Update Log' : 'Save Transaction'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCouponsModalOpen} onOpenChange={setIsCouponsModalOpen}>
        <DialogContent className="max-w-2xl rounded-2xl bg-white border border-slate-100 p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Ticket className="h-5 w-5 text-blue-600" /> Active System Coupons
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              A list of active travel coupons issued when customer itineraries are set to Closed status.
            </DialogDescription>
          </DialogHeader>

          {/* Search bar inside modal */}
          <div className="my-4">
            <Input
              placeholder="Search by code, client name or destination..."
              className="rounded-xl border-slate-200"
              onChange={(e) => setCouponSearch(e.target.value)}
              value={couponSearch}
            />
          </div>

          <div className="overflow-y-auto max-h-[300px] border border-slate-100 rounded-xl">
            {isLoadingCoupons ? (
              <div className="flex h-32 items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : filteredCoupons?.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground text-sm space-y-1">
                <span>🎫 No active coupons found</span>
                <span className="text-[10px] text-slate-400">Coupons are generated automatically when a customer's status is set to "Closed"</span>
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b">
                  <tr>
                    <th className="px-4 py-2">Coupon Code</th>
                    <th className="px-4 py-2">Client / Destination</th>
                    <th className="px-4 py-2">Expiry Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-700">
                  {filteredCoupons?.map((coupon) => (
                    <tr key={coupon.couponNo} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-mono font-bold tracking-wider text-slate-900 flex items-center gap-2">
                        <span>{coupon.couponNo}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-slate-400 hover:text-slate-700"
                          onClick={() => {
                            navigator.clipboard.writeText(coupon.couponNo);
                            toast.success('Coupon copied to clipboard!');
                          }}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{coupon.customerName}</div>
                        <div className="text-[10px] text-slate-400">{coupon.destination}</div>
                      </td>
                      <td className="px-4 py-3 font-medium">
                        {coupon.couponExpiry ? new Date(coupon.couponExpiry).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        }) : 'Never'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
