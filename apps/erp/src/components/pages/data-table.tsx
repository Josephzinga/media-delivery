"use client";

import { tableFeatures, useTable } from "@tanstack/react-table";
import { columns } from "./column";
import { AppDataTable } from "../app-data-table";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Button } from "../ui/button";

const pageFeatures = tableFeatures({});

export type PageFeatures = typeof pageFeatures;

export default function PageDataTable() {
  const table = useTable({
    features: pageFeatures,
    data: [],
    columns,
  });
  return (
    <div>
      <AppDataTable
        data={[]}
        columns={columns}
        isLoading={false}
        isError={false}
        onRetry={() => {}}
        emptyComponent={<EmptyPages />}
      />
    </div>
  );
}

const EmptyPages = () => {
  return (
    <div className="flex-1 felx items-center justify-center">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Aucune page trouvée</EmptyTitle>
          <EmptyDescription>
            Il n&apos;y a aucune page à afficher.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            className="cursor-pointer"
            onClick={() => {
              // Handle create new page action
            }}
          >
            Créer une nouvelle page
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
};
