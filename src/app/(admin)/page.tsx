'use client';
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import ComponentCard from "@/components/common/ComponentCard";
import DataTable from "@/components/tables/Table";
import { DataTableProps } from "@/interface/datatable";
import { extractFilter, getHeader, httpGet } from "@/lib/api/base";
import { GlobalContext } from "@/context/GlobalContext";
import { useContext, useEffect, useState } from "@/lib/utils/main";

export default function Dashboard() {
  const {header, user} = useContext(GlobalContext);
  let configTable:DataTableProps= { data: [], columns: [] };
  const [isOpen, setIsOpen] = useState(false);
  const [pageState, setPageState] = useState(0);

  const [listData, setListData] = useState([]);

  const sampleData = Array.from({ length: 100 }, (_, i) => ({
    id: i + 1,
    name: `Name ${i + 1}`,
    email: `email${i + 1}@example.com`,
    date: `2025-09-${i + 1 < 10 ? "0" + (i + 1).toString() : (i + 1).toString()}`,
  }));

  const tableColumns = [
    { key: "id", header: "ID" },
    { key: "name", header: "Name" },
    { key: "email", header: "Email" },
    { key: "date", header: "Date" },
  ];

  configTable = {
    data: sampleData,
    columns: tableColumns,
  };

  useEffect(() => {
    if (pageState === 0) {
      httpGet(extractFilter({
        select:"*"
      }), getHeader("16", "74", "1")).then((res) => {
        if (res.status) {
          console.log(res.data);
          setListData(res.data);
        }
      });
    }
  }, [pageState]);

  return (
    <div>
      <PageBreadcrumb pageTitle="List Stock SAP (Archive)" />
      <div className="space-y-6">
        <ComponentCard>
          <DataTable
            configTable={configTable}
            pageSize={5}
            enableDateFilter
            dateField="date"
          />
        </ComponentCard>
      </div>
    </div>
  );
}
