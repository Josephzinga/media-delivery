import "@tanstack/react-table"
import {RowData} from "@tanstack/react-table";
declare module "@tanstack/react-table" {
    interface TableMeta<TData extends RowData> {
        handleRowClick?: (row: TData) => void;
    }
}
