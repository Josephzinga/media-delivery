import {
  BookSearch,
  Building2,
  FolderCheck,
  Globe,
  LayoutDashboard,
  ReceiptText,
  Settings2,
  TrendingUp,
  Users,
  UsersRoundCollaboration,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { ROLES, type UserRole } from "@scom/shared";

const ROLESDATA: Record<string, UserRole> = {
  ADMIN: "ADMIN",
  MANAGER: "MANAGER",
  EMPLOYEE: "EMPLOYEE",
  PROJECT_LEAD: "PROJECT_LEAD",
};

export interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  visible: readonly UserRole[];
  items?: {
    title: string;
    url: string;
    icon?: LucideIcon;
    visible: readonly UserRole[];
  }[];
}

export interface NavPublicItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  visible: readonly UserRole[];
  items: {
    title: string;
    url: string;
    icon?: LucideIcon;
    visible: readonly UserRole[];
  }[];
}

export interface NavProjectItem {
  name: string;
  url: string;
  icon: LucideIcon;
  visible: readonly UserRole[];
}

export const navItems: {
  navMain: NavItem[];
  public: NavPublicItem;
  projects: NavProjectItem[];
} = {
  navMain: [
    {
      title: "Tableau de bord",
      url: "/dashboard",
      icon: LayoutDashboard,
      visible: ROLES,
    },
    {
      title: "Personnels",
      url: "/list/users",
      icon: Users,
      visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER, ROLESDATA.PROJECT_LEAD],
    },
    {
      title: "Equipes",
      url: "#",
      icon: Building2,
      visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER, ROLESDATA.PROJECT_LEAD],
    },
    {
      title: "Clients",
      url: "/list/client",
      icon: UsersRoundCollaboration,
      visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
    },
    {
      title: "Factures",
      url: "#",
      icon: ReceiptText,
      visible: [ROLESDATA.ADMIN],
    },
    {
      title: "Paramètres",
      url: "/settings",
      icon: Settings2,
      visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
      items: [
        {
          title: "General",
          url: "#",
          visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
        },
        {
          title: "Team",
          url: "#",
          visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
        },
        {
          title: "Billing",
          url: "#",
          visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
        },
        {
          title: "Limits",
          url: "#",
          visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
        },
      ],
    },
  ],
  public: {
    title: "Site public",
    url: "#",
    icon: Globe,
    visible: [ROLESDATA.ADMIN, ROLESDATA.MANAGER],
    items: [
      {
        title: "Services",
        url: "/cms/services",
        icon: Workflow,
        visible: ROLES,
      },
      {
        title: "Réalisations",
        url: "/cms/realisations",
        icon: FolderCheck,
        visible: ROLES,
      },
      {
        title: "Pages",
        url: "/cms/pages",
        icon: BookSearch,
        visible: ROLES,
      },
      {
        title: "Appel d'offre",
        url: "/cms/tenders",
        icon: TrendingUp,
        visible: ROLES,
      },
      {
        title: "Paramètres",
        url: "/cms/settings",
        icon: Settings2,
        visible: ROLES,
      }
    ],
  },
  projects: [],
};
