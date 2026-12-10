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
  columns: ColumnDef<typeof features, TData>[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  emptyComponent?: React.ReactNode;
  skeletonRows?: number;
}

export function AppDataTable<TData extends object>({
  data,
  columns,
  isLoading,
  isError,
  onRetry,
  emptyComponent,
  skeletonRows = 4,
}: AppDataTableProps<TData>) {
  const table = useTable({
    features,
    data: data,
    columns: columns,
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
              <TableCell
                colSpan={columns.length}
                className="p-4 flex justify-center items-center"
              >
                {emptyComponent && table.getCoreRowModel().rows.length === 0
                  ? emptyComponent
                  : "Aucune donnée trouvée."}
              </TableCell>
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
