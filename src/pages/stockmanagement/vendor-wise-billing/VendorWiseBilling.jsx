import { Fragment, useCallback, useEffect, useState } from "react";
import { Container } from "@/components/container";
import { TableComponent } from "@/components/table/TableComponent";
import { FormattedMessage, useIntl } from "react-intl";
import { useNavigate } from "react-router";
import Swal from "sweetalert2";
import {
  GetAllVendorWiseBilling,
  DeleteVendorWiseBilling,
} from "../../../services/apiServices";
import { columns } from "./constant";

const toDisplayDate = (d) => {
  if (!d) return "";
  const s = String(d).split("T")[0];
  return s.includes("-") ? s.split("-").reverse().join("/") : s;
};

const VendorWiseBilling = () => {
  const intl = useIntl();
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tableKey, setTableKey] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleFetchData = useCallback(
    async ({ pageIndex, pageSize }) => {
      const res = await GetAllVendorWiseBilling(
        userId,
        pageSize,
        pageIndex,
        debouncedSearch,
      );
      const payload = res?.data;
      const rows = (payload?.data || []).map((item, index) => ({
        ...item,
        sr_no: pageIndex * pageSize + index + 1,
        voucher: item.voucher || item.pocode || "",
        date: toDisplayDate(item.billingDate || item.date),
        billingName: item.billno || item.billingName || "",
      }));
      return { data: rows, totalCount: payload?.totalElements ?? 0 };
    },
    [userId, debouncedSearch],
  );

  const handleEdit = (item) =>
    navigate("/stock-management/vendor-wise-billing/add", {
      state: { editData: item },
    });

  const handleDelete = (item) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This Vendor Wise Billing will be deleted.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const res = await DeleteVendorWiseBilling(item.id);
        if (res?.data?.success === false) {
          await Swal.fire({
            icon: "error",
            title: "Cannot Delete",
            text: res?.data?.msg || "Failed to delete Vendor Wise Billing.",
            confirmButtonColor: "#d33",
          });
        } else {
          await Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: res?.data?.msg || "Vendor Wise Billing deleted.",
            confirmButtonColor: "#16a34a",
          });
        }
        setTableKey((k) => k + 1);
      } catch (error) {
        console.error("Delete failed:", error);
        await Swal.fire({
          icon: "error",
          title: "Cannot Delete",
          text:
            error?.response?.data?.msg ||
            "Failed to delete Vendor Wise Billing. Please try again.",
          confirmButtonColor: "#d33",
        });
        setTableKey((k) => k + 1);
      }
    });
  };

  return (
    <Fragment>
      <Container>
        <div className="pb-2 mb-3">
          <h1 className="text-xl text-gray-900">
            <FormattedMessage
              id="USER.VENDOR_WISE_BILLING.TITLE"
              defaultMessage="Vendor Wise Billing"
            />
          </h1>
        </div>

        <div className="filters flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="filItems relative">
              <i className="ki-filled ki-magnifier leading-none text-md text-primary absolute top-1/2 start-0 -translate-y-1/2 ms-3"></i>
              <input
                className="input pl-8"
                placeholder={intl.formatMessage({
                  id: "USER.VENDOR_WISE_BILLING.SEARCH",
                  defaultMessage: "Search Vendor Wise Billing",
                })}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <button
            className="btn btn-primary"
            onClick={() =>
              navigate("/stock-management/vendor-wise-billing/add")
            }
          >
            <i className="ki-filled ki-plus"></i>{" "}
            <FormattedMessage
              id="USER.VENDOR_WISE_BILLING.ADD"
              defaultMessage="Add Vendor Wise Billing"
            />
          </button>
        </div>

        <TableComponent
          key={`${debouncedSearch}-${tableKey}`}
          columns={columns(handleEdit, handleDelete)}
          serverSide
          onFetchData={handleFetchData}
          paginationSize={10}
        />
      </Container>
    </Fragment>
  );
};

export default VendorWiseBilling;
