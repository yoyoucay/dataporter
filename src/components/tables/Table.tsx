"use client";
import { useEffect, useMemo, useState } from "react";
import DatePicker from "../form/date-picker";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "@/icons";
import Input from "../form/input/InputField";

interface Column<T> {
    key: Extract<keyof T, string | number>;
    header: string;
    render?: (row: any) => React.ReactNode;
}

interface TableProps<T> {
    configTable: {
        data: T[];
        columns: Column<T>[];
    }
    pageSize?: number;
    enableDateFilter?: boolean;
    dateField?: keyof T; // specify which field is date
}

export default function DataTable<T extends { [key: string]: any }>({
    configTable,
    pageSize = 10,
    enableDateFilter = false,
    dateField,
}: TableProps<T>) {
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [dateRange, setDateRange] = useState<{ start?: string; end?: string }>(
        {}
    );

    // Filter data
    const filteredData = useMemo(() => {
        let result = configTable.data;

        if (search.trim()) {
            result = result.filter((row) =>
                Object.values(row)
                    .join(" ")
                    .toLowerCase()
                    .includes(search.toLowerCase())
            );
        }

        if (enableDateFilter && dateRange.start && dateRange.end && dateField) {
            result = result.filter((row) => {
                const dateVal = new Date(row[dateField] as string);
                return (
                    dateVal >= new Date(dateRange.start!) &&
                    dateVal <= new Date(dateRange.end!)
                );
            });
        }

        return result;
    }, [configTable.data, search, dateRange, enableDateFilter, dateField]);

    // Pagination
    const totalPages = Math.ceil(filteredData.length / pageSize);
    const paginatedData = filteredData.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    useEffect(() => {
        if (page > totalPages) setPage(1);
    }, [totalPages, page]);

    return (
        <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                {enableDateFilter && (
                    <div className="flex gap-2">
                        <DatePicker
                            id="date-picker"
                            placeholder="Select a date"
                            onChange={(dates, currentDateString) => {
                                setDateRange((prev) => ({ ...prev, start: currentDateString }))
                            }}
                        />
                        <DatePicker
                            id="date-picker"
                            placeholder="Select a date"
                            onChange={(dates, currentDateString) => {
                                setDateRange((prev) => ({ ...prev, end: currentDateString }))
                            }}
                        />
                    </div>
                )}
                <Input
                    type="text"
                    placeholder="Search..."
                    defaultValue={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full table-auto">
                    <thead>
                        <tr className="bg-gray-2 text-left dark:bg-meta-4">
                            {configTable.columns.map((col) => (
                                <th
                                    key={String(col.key)}
                                    className="px-4 py-4 font-medium text-black dark:text-white"
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {paginatedData.length > 0 ? (
                            paginatedData.map((row, idx) => (
                                <tr key={idx} className="hover:bg-gray-100 dark:hover:bg-meta-3">
                                    {configTable.columns.map((col) => (
                                        <td
                                            key={String(col.key)}
                                            className="border-b border-[#eee] px-4 py-3 dark:border-strokedark"
                                        >
                                            {col.render ? col.render(row) : String(row[col.key])}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td
                                    colSpan={configTable.columns.length}
                                    className="px-4 py-4 text-center text-gray-500 dark:text-gray-300"
                                >
                                    No data found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex justify-between items-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Page {page} of {totalPages || 1}
                </p>
                <div className="flex gap-2">
                    <Button size="sm" variant="primary" startIcon={<ChevronLeftIcon />}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                    ></Button>
                    <Button size="sm" variant="primary" startIcon={<ChevronRightIcon />}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    ></Button>
                </div>
            </div>
        </div>
    );
}
