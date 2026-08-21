import {createColumnHelper} from "@tanstack/react-table";
import {features} from "@/components/tables/clients/client-table";
import {User} from "@/types";
import {Checkbox} from "@/components/ui/checkbox";
import * as React from "react";
import {useSortable} from "@dnd-kit/sortable";
import {Button} from "@/components/ui/button";
import {GripVerticalIcon} from "lucide-react";


const columnHelper = createColumnHelper<typeof  features, User>();
function DragHandle({ id }: { id: string }) {
    const { attributes, listeners } = useSortable({
        id,
    })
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
    )
}

export  const columns = columnHelper.columns([
    columnHelper.display({
        id: "drag",
        header: () => null,
        cell: ({ row }) => <DragHandle id={row.original.id} />,
    }),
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
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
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
    columnHelper.accessor("fullName", {
        id: "fullName",
        header: "Nom complet",
        cell: ({row}) => <div>{row.original.fullName}</div>
    }),
])
