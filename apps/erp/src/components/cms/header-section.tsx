import React from "react";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";

interface HeaderSectionProps {
  title: string;
  description: string;
  buttonText?: string;
  onButtonClick?: () => void;
  showButton?: boolean;
}

export default function HeaderSection({
  onButtonClick,
  title,
  description,
  buttonText,
  showButton = true,
}: HeaderSectionProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-green">
          CMS
        </p>
        <h1 className="mt-1  text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2">{description}</p>
      </div>
      {showButton && (
        <Button
          type="button"
          onClick={onButtonClick}
          className="flex items-center gap-2 cursor-pointer rounded-xl"
        >
          <Plus />
          {buttonText || "Nouveaux"}
        </Button>
      )}
    </div>
  );
}
