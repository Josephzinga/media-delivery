"use client";

import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  type LucideIcon,
} from "lucide-react";
import { Badge, type BadgeProps } from "@/components/reui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  TENDER_STATUSES,
  type TenderStatus,
} from "@/lib/tenders";

interface StatusConfig {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
  badgeVariant: BadgeProps["variant"];
}

export const TENDER_STATUS_CONFIG: Record<TenderStatus, StatusConfig> = {
  DRAFT: {
    label: "Brouillon",
    icon: CircleDashedIcon,
    iconClassName: "text-warning",
    badgeVariant: "warning-light",
  },
  OPEN: {
    label: "Ouvert",
    icon: CircleCheckIcon,
    iconClassName: "text-success",
    badgeVariant: "success-light",
  },
  CLOSED: {
    label: "Clos",
    icon: ArchiveIcon,
    iconClassName: "text-muted-foreground",
    badgeVariant: "info-light",
  },
  CANCELLED: {
    label: "Annulé",
    icon: CircleXIcon,
    iconClassName: "text-destructive",
    badgeVariant: "destructive-light",
  },
};

export function TenderStatusBadge({ status }: { status: TenderStatus }) {
  const config = TENDER_STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.badgeVariant}>
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

interface TenderStatusSelectProps {
  id?: string;
  value: TenderStatus;
  onValueChange: (value: TenderStatus) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
}

export function TenderStatusSelect({
  id,
  value,
  onValueChange,
  invalid,
  describedBy,
  disabled,
}: TenderStatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(nextValue) => onValueChange(nextValue as TenderStatus)}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={invalid}
        aria-describedby={describedBy}
      >
        <SelectValue placeholder="Sélectionner un statut" />
      </SelectTrigger>
      <SelectContent>
        {TENDER_STATUSES.map((status) => {
          const config = TENDER_STATUS_CONFIG[status];
          const Icon = config.icon;
          return (
            <SelectItem key={status} value={status}>
              <span className="flex items-center gap-2">
                <Icon aria-hidden="true" className={config.iconClassName} />
                {config.label}
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
