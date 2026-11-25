"use client";

import type { PublishStatus } from "@scom/shared";
import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleDashedIcon,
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
import { cn } from "@/lib/utils";

interface StatusConfig {
  label: string;
  icon: LucideIcon;
  iconClassName: string;
  badgeVariant: BadgeProps["variant"];
}

export const SERVICE_STATUS_CONFIG: Record<PublishStatus, StatusConfig> = {
  DRAFT: {
    label: "Brouillon",
    icon: CircleDashedIcon,
    iconClassName: "text-warning",
    badgeVariant: "warning-light",
  },
  PUBLISHED: {
    label: "Publié",
    icon: CircleCheckIcon,
    iconClassName: "text-success",
    badgeVariant: "success-light",
  },
  ARCHIVED: {
    label: "Archivé",
    icon: ArchiveIcon,
    iconClassName: "text-muted-foreground",
    badgeVariant: "secondary",
  },
};

export const SERVICE_STATUS_OPTIONS = (
  Object.keys(SERVICE_STATUS_CONFIG) as PublishStatus[]
).map((value) => ({ value, ...SERVICE_STATUS_CONFIG[value] }));

export function ServiceStatusLabel({
  status,
  className,
}: {
  status: PublishStatus;
  className?: string;
}) {
  const config = SERVICE_STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span className={cn("flex items-center gap-2", className)}>
      <Icon aria-hidden="true" className={cn("size-4", config.iconClassName)} />
      <span>{config.label}</span>
    </span>
  );
}

export function ServiceStatusBadge({ status }: { status: PublishStatus }) {
  const config = SERVICE_STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <Badge variant={config.badgeVariant}>
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

interface ServiceStatusSelectProps {
  id?: string;
  value: PublishStatus;
  onValueChange: (value: PublishStatus) => void;
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
}

export function ServiceStatusSelect({
  id,
  value,
  onValueChange,
  invalid,
  describedBy,
  disabled,
}: ServiceStatusSelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(nextValue) => onValueChange(nextValue as PublishStatus)}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        className="w-full"
        aria-invalid={invalid}
        aria-describedby={describedBy}
      >
        <SelectValue placeholder="Sélectionner un statut">
          {value ? <ServiceStatusLabel status={value} /> : null}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {SERVICE_STATUS_OPTIONS.map((option) => {
          const Icon = option.icon;
          return (
            <SelectItem key={option.value} value={option.value}>
              <span className="flex items-center gap-2">
                <Icon
                  aria-hidden="true"
                  className={cn("size-4", option.iconClassName)}
                />
                {option.label}
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
