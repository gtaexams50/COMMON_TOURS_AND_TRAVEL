import {
  LayoutDashboard,
  Users,
  Package,
  Store,
  FileText,
  BarChart3,
  Settings,
  User,
  UserCog,
} from 'lucide-react';
import { ROLES } from '@/constants/roles';

export const adminNavigation = [
  {
    group: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
    ],
  },
  {
    group: 'Sales & Operations',
    items: [
      { label: 'Enquiries', href: '/leads', icon: Users, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
      { label: 'Packages', href: '/admin/packages', icon: Package, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
      { label: 'Vendors', href: '/vendors', icon: Store, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
    ],
  },
  {
    group: 'Finance & Account',
    items: [
      { label: 'Finance Reports', href: '/finance-reports', icon: BarChart3, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
      { label: 'Profile', href: '/profile', icon: User, roles: [ROLES.ADMIN, ROLES.EMPLOYEE] },
    ],
  },
  {
    group: 'Website CMS',
    items: [
      { label: 'USER UI', href: '/user-ui', icon: Settings, roles: [ROLES.ADMIN] },
    ],
  },
  {
    group: 'Team',
    items: [
      { label: 'Employees', href: '/employees', icon: UserCog, roles: [ROLES.ADMIN] },
    ],
  },
];

export const getAdminNavItems = (userRole) => {
  return adminNavigation.flatMap((section) =>
    section.items.filter((item) => !userRole || item.roles.includes(userRole))
  );
};

export const findAdminNavItem = (pathname) => {
  return adminNavigation.flatMap((s) => s.items).find((item) => item.href === pathname);
};
