import {useBucketStore} from "@/stores/bucket";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  flexRender,
  Row,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {ChildNode} from "@/types/bucket";
import * as React from "react";
import {useState} from "react";
import {SortableContext, useSortable, verticalListSortingStrategy,} from "@dnd-kit/sortable";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow,} from "@/components/ui/table";
import type {UniqueIdentifier} from "@dnd-kit/core";
import {CSS} from "@dnd-kit/utilities";
import {FileTableHeader} from "@/components/tables/file/FileTableHeader";
import {useBuckets, useChildren} from "@/hooks/query-client";
import {columns} from './columns'

const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  tableMeta: {} as {handleRowClick: (row:  ChildNode) => void}
});

export type TreeFeatures = typeof features;

function DraggableRow({ row }: { row: Row<typeof features, ChildNode> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  });
  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition: transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id} className="h-10 py-2">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

// --- Composant principal de la table ---
export function FileTable() {
  const {
    selectedBucket,
    currentPath,
    setCurrentPath,
    currentChildren,
    setSelectedBucket,
    setCurrentChildren,
      setPreview,
      showPreview,
  } = useBucketStore();
  const { data: buckets, isPending: isBucketsPending } = useBuckets();
  const {
    data: children,
    isLoading,
    isError,
  } = useChildren(selectedBucket ?? "", currentPath, !!selectedBucket);
  const [rowSelection, setRowSelection] = React.useState({});
  const [drawerOpen, setDrawerOpen] = useState(false)
  console.log("Selected bucket", selectedBucket);
  console.log("Current", currentChildren);
  // --- Logique des données ---
  const tableData = React.useMemo<ChildNode[]>(() => {
    return currentChildren;
  }, [selectedBucket, buckets, currentChildren, isBucketsPending,currentPath ]);
  // --- Logique de navigation ---
  const handleRowClick = React.useCallback((row:  ChildNode) => {
    console.log("Row", row)
    if (row.isLeaf) {
      setPreview(row)
      setDrawerOpen(true)
      return
    }
    if (!selectedBucket) {
    } else {
      setCurrentPath(row.prefix);
      if (children) setCurrentChildren(children);
    }
  }, [selectedBucket, setCurrentChildren, setCurrentPath])
  const table = useTable({
    data: tableData,
    features,
    columns,
    state: { rowSelection },
    meta: {
      handleRowClick
    },
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.id,
  });

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => tableData?.map(({ id }) => id) || [],
    [tableData],
  );
  console.log(table.getRowCount());
  return (
    <div className="flex-1 flex flex-col gap-2">
      <FileTableHeader />
      <div className="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id} colSpan={header.colSpan}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody className="**:data-[slot=table-cell]:first:w-8">
          {table.getRowModel().rows?.length ? (
            <SortableContext
              items={dataIds}
              strategy={verticalListSortingStrategy}
            >
              {table.getRowModel().rows.map((row) => (
                <DraggableRow key={row.id} row={row} />
              ))}
            </SortableContext>
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                {isBucketsPending ? "Chargement..." : "Dossier vide."}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}
