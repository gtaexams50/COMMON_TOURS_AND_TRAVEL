import {
  LayoutDashboard,
  Users,
  Globe,
  Building2,
  MessageSquare,
  CreditCard,
  Database,
  ScrollText,
  User,
} from 'lucide-react';
import { ROLES } from '@/constants/roles';

export const developerNavigation = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', href: '/developer/dashboard', icon: LayoutDashboard, roles: [ROLES.DEVELOPER] },
    ],
  },
  {
    group: 'Management',
    items: [
      { label: 'Admin Accounts', href: '/developer/admins', icon: Users, roles: [ROLES.DEVELOPER] },
    ],
  },
  {
    group: 'Settings',
    items: [
      { label: 'Website Settings', href: '/developer/website-settings', icon: Globe, roles: [ROLES.DEVELOPER] },
      { label: 'Company Settings', href: '/developer/company-settings', icon: Building2, roles: [ROLES.DEVELOPER] },
      {
        label: 'Communication Settings',
        href: '/developer/communication-settings',
        icon: MessageSquare,
        roles: [ROLES.DEVELOPER],
      },
      { label: 'Payment Settings', href: '/developer/payment-settings', icon: CreditCard, roles: [ROLES.DEVELOPER] },
    ],
  },
  {
    group: 'System',
    items: [
      { label: 'Database Backup', href: '/developer/backup', icon: Database, roles: [ROLES.DEVELOPER] },
      { label: 'Logs', href: '/developer/logs', icon: ScrollText, roles: [ROLES.DEVELOPER] },
    ],
  },
  {
    group: 'Account',
    items: [
      { label: 'Profile', href: '/developer/profile', icon: User, roles: [ROLES.DEVELOPER] },
    ],
  },
];

export const getDeveloperNavItems = () => {
  return developerNavigation.flatMap((section) => section.items);
};

export const findDeveloperNavItem = (pathname) => {
  return getDeveloperNavItems().find((item) => item.href === pathname);
};
