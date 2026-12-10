import { Page } from "@scom/shared";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { PageFeatures } from "@/components/pages/data-table";

const columnHelper = createColumnHelper<PageFeatures, Page>();

export const columns: ColumnDef<PageFeatures, Page>[] = columnHelper.columns([
  columnHelper.accessor("title", {
    header: "Titre",
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor("slug", {
    header: "Slug",
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor("status", {
    header: "Statut",
    cell: (info) => info.getValue(),
  }),
  columnHelper.display({
    id: "actions",
    header: () => <span className="">Actions</span>,
  }),
]);
