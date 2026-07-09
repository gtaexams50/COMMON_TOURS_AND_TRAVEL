import {
  LayoutDashboard,
  Users,
  Package,
  Store,
  CreditCard,
  FileText,
  MessageSquare,
  Gift,
  BarChart3,
  Settings,
  User,
} from 'lucide-react';
import { ROLES } from '@/constants/roles';

export const adminNavigation = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: [ROLES.ADMIN] },
    ],
  },
  {
    group: 'Sales & Operations',
    items: [
      { label: 'Enquiries', href: '/leads', icon: Users, roles: [ROLES.ADMIN] },
      { label: 'Packages', href: '/admin/packages', icon: Package, roles: [ROLES.ADMIN] },
      { label: 'Vendors', href: '/vendors', icon: Store, roles: [ROLES.ADMIN] },
    ],
  },
  {
    group: 'Finance & Account',
    items: [
      { label: 'Payments', href: '/payments', icon: CreditCard, roles: [ROLES.ADMIN] },
      { label: 'Documents', href: '/documents', icon: FileText, roles: [ROLES.ADMIN] },
      { label: 'Profile', href: '/profile', icon: User, roles: [ROLES.ADMIN] },
    ],
  },
  {
    group: 'Website CMS',
    items: [
      { label: 'USER UI', href: '/user-ui', icon: Settings, roles: [ROLES.ADMIN] },
    ],
  },
];

export const getAdminNavItems = () => {
  return adminNavigation.flatMap((section) => section.items);
};

export const findAdminNavItem = (pathname) => {
  return getAdminNavItems().find((item) => item.href === pathname);
};
