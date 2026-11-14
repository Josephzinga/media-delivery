import {
  CameraIcon,
  CircleHelpIcon,
  DatabaseIcon,
  FileChartColumnIcon,
  FileTextIcon,
  FolderIcon,
  LayoutDashboardIcon,
  SearchIcon,
  Settings2Icon,
  UsersIcon,
  UsersRound,
} from "lucide-react";

export const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/app/dashboard",
      icon: LayoutDashboardIcon,
    },
    {
      title: "Clients",
      url: "/app/clients",
      icon: UsersIcon,
    },
    {
      title: "Personnels",
      url: "/app/staff",
      icon: UsersRound,
    },
    {
      title: "Projets",
      url: "/app/projects",
      icon: FolderIcon,
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: CameraIcon,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: FileTextIcon,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: FileTextIcon,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Parametre",
      url: "#",
      icon: Settings2Icon,
    },
    {
      title: "Get Help",
      url: "#",
      icon: CircleHelpIcon,
    },
    {
      title: "Recherche",
      url: "#",
      icon: SearchIcon,
    },
  ],
  documents: [
    {
      name: "Explorateur",
      url: "/app/tree",
      icon: DatabaseIcon,
    },
    {
      name: "Rapports",
      url: "#",
      icon: FileChartColumnIcon,
    },
  ],
};
