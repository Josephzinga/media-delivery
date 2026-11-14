import "@tanstack/react-table"
import {Row, RowData} from "@tanstack/react-table";
import {TableFeatures} from "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface TableMeta<TFeatures extends TableFeatures, TData extends RowData> {
        handleRowClick?: (row: Row<TFeatures, TData>) => void;
    }
}
