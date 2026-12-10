"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import PageDataTable from "./data-table";
import HeaderSection from "../cms/header-section";

export function PageManager() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["pages"],
    queryFn: async () => {
      return [];
    },
  });
  const pages = data ?? [];
  return (
    <div className="flex flex-col gap-4">
      <HeaderSection
        title="Pages"
        description="Gérez les pages publiées sur le site public."
        buttonText="Nouvelle page"
        onButtonClick={() => {}}
      />

    </div>
  );
}
