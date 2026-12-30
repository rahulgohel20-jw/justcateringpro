import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormattedMessage } from "react-intl";
import { ArrowLeft } from "lucide-react";
import { Container } from "@/components/container";
import CalendarComponent from "@/components/CalendarComponent";
import { usePermission } from "@/hooks/usePermission";
import { GetAllPurchaseHeaders } from "@/services/apiServices";

const PurchaseCalendar = () => {
  const navigate = useNavigate();
  const permissions = usePermission("Purchase");
  const userId = localStorage.getItem("userId");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    setLoading(true);

    GetAllPurchaseHeaders(userId)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const toIsoDate = (val) => {
          if (!val) return "";
          const str = String(val).trim().split(" ")[0].split("T")[0];
          if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
          if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
            const [d, m, y] = str.split("/");
            return `${y}-${m}-${d}`;
          }
          return str;
        };

        const toDmyDate = (val) => {
          if (!val) return "";
          const str = String(val).trim().split(" ")[0].split("T")[0];
          if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) return str;
          if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
            const [y, m, d] = str.split("-");
            return `${d}/${m}/${y}`;
          }
          return str;
        };

        const mapped = list
          .map((item) => {
            const startDate = toIsoDate(item.dueDate);
            if (!startDate) return null;

            const dueDmy = toDmyDate(item.dueDate);
            const poDmy = toDmyDate(item.podate);
            const billAddedDmy = toDmyDate(item.billAddedDate);
            const createdDmy = toDmyDate(item.createdAt);
            const code = item.pocode || item.grnNumber || `PO-${item.id}`;
            const supplier = item.supplierName ? ` - ${item.supplierName}` : "";
            const amount =
              item.finalamount != null ? ` (₹${item.finalamount})` : "";

            const dateParts = [`Due: ${dueDmy}`];
            if (poDmy) dateParts.push(`PO: ${poDmy}`);
            if (billAddedDmy) dateParts.push(`Bill Added: ${billAddedDmy}`);
            if (createdDmy) dateParts.push(`Created: ${createdDmy}`);

            return {
              id: String(item.id),
              title: `${code}${supplier}${amount}`,
              start: startDate,
              allDay: true,
              backgroundColor: "#005BA8",
              borderColor: "#005BA8",
              textColor: "#ffffff",
              extendedProps: {
                clientName: item.supplierName || "",
                event: `${code}${amount}`,
                mobile: item.invoicetype || "",
                time: dateParts.join(" | "),
                address: item.stockTypeName || "",
              },
            };
          })
          .filter(Boolean);

        setData(mapped);
      })
      .catch((err) => {
        console.error("Failed to fetch purchase calendar headers:", err);
        if (!cancelled) setData([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const handleDateClick = (info) => {
    if (!permissions.add) return;
    navigate("/stock-management/purchase/add", {
      state: { purchaseDate: info.dateStr },
    });
  };

  return (
    <Fragment>
      <Container className="px-2 sm:px-4 md:px-6">
        <div className="gap-2 mb-3 flex flex-wrap items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            <FormattedMessage
              id="USER.PURCHASE.CALENDAR"
              defaultMessage="Purchase Due Date Calendar"
            />
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="btn btn-light"
              onClick={() => navigate("/stock-management/purchase")}
            >
              <ArrowLeft size={16} /> Back to Purchase
            </button>

            {permissions.add && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate("/stock-management/purchase/add")}
              >
                <i className="ki-filled ki-plus"></i>{" "}
                <FormattedMessage
                  id="USER.PURCHASE.ADD"
                  defaultMessage="Add Purchase"
                />
              </button>
            )}
          </div>
        </div>

        <div className="calendar-container bg-white rounded-lg shadow-sm md:p-2">
          <CalendarComponent
            data={data}
            openEvent={() => { }}
            handleDateClick={handleDateClick}
            handleMonthChange={() => { }}
            loading={loading}
            showFestivals={false}
          />
        </div>
      </Container>
    </Fragment>
  );
};

export default PurchaseCalendar;
