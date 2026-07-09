import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Phone,
  MessageSquare,
  MapPin,
  Calendar,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { formatDistanceToNow } from '@/lib/date';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LeadStatusBadge } from './lead-status-badge';
import { LeadPriorityBadge } from './lead-priority-badge';
import { LEAD_SOURCE_LABELS } from '../constants';
import { useUpdateLeadStatus } from '../hooks/use-leads';

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

export function LeadQueueCard({ lead }) {
  const navigate = useNavigate();
  const updateStatus = useUpdateLeadStatus();

  const isOverdue = lead.followUpDate && new Date(lead.followUpDate) < new Date(new Date().setHours(0, 0, 0, 0));

  return (
    <motion.div variants={cardVariants}>
      <Card className="group overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/5">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-medium">{lead.name}</h3>
                <LeadPriorityBadge priority={lead.priority} />
              </div>
              <div className="mt-1.5 space-y-1">
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {lead.phone}
                </p>
                {lead.destination && (
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    {lead.destination}
                  </p>
                )}
                {lead.followUpDate && (
                  <p className={`flex items-center gap-1.5 text-sm ${isOverdue ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    {isOverdue ? 'Overdue: ' : ''}{new Date(lead.followUpDate).toLocaleDateString()}
                    {lead.followUpNote && ` — ${lead.followUpNote}`}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5">
              <LeadStatusBadge status={lead.status} />
              <span className="text-xs text-muted-foreground">
                {LEAD_SOURCE_LABELS[lead.source]}
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3">
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(lead.createdAt)}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="h-7 rounded-lg px-2.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(`tel:${lead.phone}`);
                }}
              >
                <Phone className="mr-1 h-3 w-3" />
                Call
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 rounded-lg px-2.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
                  window.open(`https://wa.me/${cleanPhone}`, '_blank');
                }}
              >
                <MessageSquare className="mr-1 h-3 w-3" />
                WhatsApp
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="h-7 rounded-lg px-2.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  updateStatus.mutate({ id: lead._id, status: 'CONTACTED' });
                }}
              >
                Contacted
              </Button>
              <Button
                size="sm"
                className="h-7 rounded-lg px-2.5 text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/leads/${lead._id}`);
                }}
              >
                <ArrowRight className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
