"use client";

import {
  FlexRender,
  type ColumnDef,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { CircleAlertIcon, Plus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/reui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const features = tableFeatures({});

interface AppDataTableProps<TData extends object> {
  data: TData[];
  columns: any[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  emptyTitle: string;
  emptyDescription: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  skeletonRows?: number;
}

export function AppDataTable<TData extends object>({
  data,
  columns,
  isLoading,
  isError,
  onRetry,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  skeletonRows = 4,
}: AppDataTableProps<TData>) {
  const table = useTable({
    features,
    data: data as any,
    columns: columns as any,
  });

  if (isError) {
    return (
      <Alert variant="destructive">
        <CircleAlertIcon />
        <AlertTitle>Impossible de charger les données</AlertTitle>
        <AlertDescription>
          <p>Vérifiez la connexion à l’API puis réessayez.</p>
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            Réessayer
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id} colSpan={header.colSpan}>
                {header.isPlaceholder ? null : <FlexRender header={header} />}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {isLoading ? (
          Array.from({ length: skeletonRows }).map((_, rowIndex) => (
            <TableRow key={`skeleton-${rowIndex}`}>
              {columns.map((_, colIndex) => (
                <TableCell key={`skeleton-${rowIndex}-${colIndex}`}>
                  <Skeleton className="h-4 w-full max-w-40" />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : table.getRowModel().rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columns.length}>
              <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                <p className="font-medium">{emptyTitle}</p>
                <p className="text-sm text-muted-foreground">
                  {emptyDescription}
                </p>
                {emptyActionLabel && onEmptyAction ? (
                  <Button type="button" onClick={onEmptyAction}>
                    <Plus />
                    {emptyActionLabel}
                  </Button>
                ) : null}
              </div>
            </TableCell>
          </TableRow>
        ) : (
          table.getRowModel().rows.map((row) => (
            <TableRow key={row.id}>
              {row.getAllCells().map((cell) => (
                <TableCell key={cell.id}>
                  <FlexRender cell={cell} />
                </TableCell>
              ))}
            </TableRow>
          ))
        )}
      </TableBody>
    </Table>
  );
}
