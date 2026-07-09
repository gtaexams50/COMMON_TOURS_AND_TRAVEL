import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/whatsapp';
import { useWhatsAppConfig } from '@/features/communication/hooks/use-whatsapp-config';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Contact on WhatsApp — opens wa.me link (no Cloud API).
 * Uses configured phone number + optional message prefill.
 */
export function WhatsAppButton({
  message,
  phoneNumber,
  className,
  variant = 'default',
  size = 'default',
  children,
  showIcon = true,
  disabled,
  ...props
}) {
  const { data: config, isLoading } = useWhatsAppConfig();

  const phone = phoneNumber || config?.phoneNumber;
  const text = message ?? config?.defaultMessage ?? '';
  const url = buildWhatsAppUrl(phone, text);
  const isDisabled = disabled || isLoading || !url;

  if (isDisabled && !url) {
    return (
      <Button variant={variant} size={size} className={cn(className)} disabled {...props}>
        {showIcon && <MessageCircle className="h-4 w-4" />}
        {children || 'WhatsApp'}
      </Button>
    );
  }

  return (
    <Button variant={variant} size={size} className={cn(className)} asChild {...props}>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Contact on WhatsApp">
        {showIcon && <MessageCircle className="h-4 w-4" />}
        {children || 'WhatsApp'}
      </a>
    </Button>
  );
}

/**
 * Floating WhatsApp action — same wa.me behavior, styled for fixed position use.
 */
export function WhatsAppLink({ message, phoneNumber, className, children }) {
  const { data: config } = useWhatsAppConfig();
  const phone = phoneNumber || config?.phoneNumber;
  const text = message ?? config?.defaultMessage ?? '';
  const url = buildWhatsAppUrl(phone, text);

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      aria-label="Contact on WhatsApp"
    >
      {children}
    </a>
  );
}
