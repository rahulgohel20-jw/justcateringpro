import { useCallback, useEffect, useMemo, useState } from "react";
import { message } from "antd";
import { getAllBanqInquiries } from "@/services/apiServices";
import { TableComponent } from "@/components/table/TableComponent";

const BanqInquiryListPage = ({
  title = "Banq Inquiries",
  defaultSoftType = "justbanq",
}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [softType, setSoftType] = useState(defaultSoftType);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setSoftType(defaultSoftType);
  }, [defaultSoftType]);

  const fetchInquiries = useCallback(async (typeFilter) => {
    setLoading(true);
    try {
      const res = await getAllBanqInquiries(typeFilter);
      if (res?.data?.success === false) {
        message.error(res?.data?.msg || "Failed to fetch inquiries");
        setData([]);
        return;
      }
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      setData(list.filter((item) => !item.isDelete));
    } catch (error) {
      message.error(
        error?.response?.data?.msg || "Failed to fetch inquiries",
      );
      setData([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInquiries(softType);
  }, [softType, fetchInquiries]);

  const filteredData = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (item) =>
        item.fullName?.toLowerCase().includes(q) ||
        item.businessName?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.email?.toLowerCase().includes(q) ||
        item.city?.toLowerCase().includes(q) ||
        item.businessType?.toLowerCase().includes(q) ||
        item.softType?.toLowerCase().includes(q),
    );
  }, [data, searchQuery]);

  const columns = [
    {
      id: "srNo",
      header: "Sr. No",
      cell: ({ row }) => row.index + 1,
    },
    {
      id: "fullName",
      accessorKey: "fullName",
      header: "Full Name",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "businessName",
      accessorKey: "businessName",
      header: "Business Name",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "phone",
      accessorKey: "phone",
      header: "Phone",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "email",
      accessorKey: "email",
      header: "Email",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "city",
      accessorKey: "city",
      header: "City",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "businessType",
      accessorKey: "businessType",
      header: "Business Type",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "softType",
      accessorKey: "softType",
      header: "Soft Type",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "message",
      accessorKey: "message",
      header: "Message",
      cell: ({ getValue }) => getValue() || "-",
    },
    {
      id: "createdAt",
      accessorKey: "createdAt",
      header: "Created At",
      cell: ({ getValue }) => {
        const val = getValue();
        if (!val) return "-";
        const d = new Date(val);
        return Number.isNaN(d.getTime()) ? val : d.toLocaleString();
      },
    },
  ];

  return (
    <div className="p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>

      </div>

      <TableComponent
        columns={columns}
        data={filteredData}
        defaultSorting={{ field: "createdAt", order: "descend" }}
        toolbar={true}
        loading={loading}
      />
    </div>
  );
};

export default BanqInquiryListPage;
