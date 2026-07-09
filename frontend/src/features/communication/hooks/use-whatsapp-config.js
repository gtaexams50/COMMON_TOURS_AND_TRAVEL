import { useQuery } from '@tanstack/react-query';
import { whatsappApi } from '../api/whatsapp.api';

export const WHATSAPP_CONFIG_KEY = ['whatsapp', 'config'];

export function useWhatsAppConfig() {
  return useQuery({
    queryKey: WHATSAPP_CONFIG_KEY,
    queryFn: async () => {
      const response = await whatsappApi.getConfig();
      return response.data.data;
    },
    staleTime: 10 * 60 * 1000,
  });
}
