import {createColumnHelper} from "@tanstack/react-table";
import * as React from "react";

import {TreeFeatures} from './file-table'
import {Checkbox} from "@/components/ui/checkbox";
import {ChildNode} from '@/types/bucket'
import {EllipsisVerticalIcon, FileIcon, Folder, GripVerticalIcon} from "lucide-react";
import {Button} from "@/components/ui/button";
import {useSortable} from "@dnd-kit/sortable";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

// --- Composants Draggable (inchangés) ---
function DragHandle({ id }: { id: string }) {
    const { attributes, listeners } = useSortable({ id });
    return (
        <Button
            {...attributes}
            {...listeners}
            variant="ghost"
            size="icon"
            className="size-7 text-muted-foreground hover:bg-transparent"
        >
            <GripVerticalIcon className="size-3 text-muted-foreground" />
            <span className="sr-only">Drag to reorder</span>
        </Button>
    );
}

const columnHelper = createColumnHelper<TreeFeatures, ChildNode>();


export const columns=  columnHelper.columns([
    columnHelper.display({
        id: "select",
        header: ({ table }) => (
            <div className="flex items-center justify-center">
                <Checkbox
                    checked={table.getIsAllPageRowsSelected()}
                    indeterminate={
                        table.getIsSomePageRowsSelected() &&
                        !table.getIsAllPageRowsSelected()
                    }
                    onCheckedChange={(value) =>
                        table.toggleAllPageRowsSelected(!!value)
                    }
                    aria-label="Select all"
                />
            </div>
        ),
        cell: ({ row }) => (
            <div className="flex items-center justify-center">
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            </div>
        ),
        enableSorting: false,
        enableHiding: false,
    }),
    columnHelper.accessor("name", {
        header: "Nom",
        cell: ({ row, table }) => (
            <Button
                variant="link"
                className="flex items-center gap-2"
                style={{
                    cursor: !row.original.isLeaf ? "pointer" : "default",
                }}
                onClick={() => table.options.meta?.handleRowClick?.(row.original)}
            >
                {row.original.isLeaf ? (
                    <FileIcon className="h-4 w-4 text-muted-foreground" />
                ) : (
                    <Folder className="h-4 w-4 text-yellow-500" />
                )}
                <span className="text-sm truncate max-w-100">{row.original.name}</span>
            </Button>
        ),
    }),
    columnHelper.accessor("size", {
        header: "Taille",
        cell: ({ row }) => {
            const size = row.original.size;
            if (size === undefined || size === null) return "-";
            if (size === 0 && row.original.isLeaf) return "0 B";
            if (!row.original.isLeaf) return "-";
            const i = Math.floor(Math.log(size) / Math.log(1024));
            return `${parseFloat((size / Math.pow(1024, i)).toFixed(2))} ${
                ["B", "KB", "MB", "GB", "TB"][i]
            }`;
        },
    }),
    columnHelper.accessor("mimeType", {
        header: "Type",
        cell: ({ row }) =>
            row.original.mimeType || (row.original.isLeaf ? "Fichier" : "Dossier"),
    }),
    columnHelper.display({
        id: "actions",
        cell: () => (
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            variant="ghost"
                            className="flex size-8 text-muted-foreground data-open:bg-muted"
                            size="icon"
                        />
                    }
                >
                    <EllipsisVerticalIcon
                    />
                    <span className="sr-only">Open menu</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32">
                    <DropdownMenuItem>Edit</DropdownMenuItem>
                    <DropdownMenuItem>Make a copy</DropdownMenuItem>
                    <DropdownMenuItem>Favorite</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        ),
    }),
]);
