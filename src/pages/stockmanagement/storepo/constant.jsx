import { Tooltip } from "antd";
import { FileText, ClipboardList } from "lucide-react";
import { FormattedMessage } from "react-intl";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";

const StatusCell = ({ row, onStatusChange, readOnly }) => {
  const [open, setOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef(null);
  const dropdownRef = useRef(null);

  const rawStatus =
    row.original.status ||
    row.original.issueStatus ||
    row.original.statusName ||
    "Pending";
  const status = String(rawStatus).toLowerCase();
  const isCompleted = status === "completed";

  const statusConfig = {
    pending: {
      label: "Pending",
      bg: "bg-yellow-100",
      text: "text-yellow-800",
      dot: "bg-yellow-500",
    },
    running: {
      label: "Running",
      bg: "bg-blue-100",
      text: "text-blue-800",
      dot: "bg-blue-500",
    },
    completed: {
      label: "Completed",
      bg: "bg-green-100",
      text: "text-green-800",
      dot: "bg-green-500",
    },
  };

  const current = statusConfig[status] || statusConfig.pending;

  const handleOpen = () => {
    if (isCompleted || readOnly) return;
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const dropdownHeight = 110;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < dropdownHeight
          ? rect.top + window.scrollY - dropdownHeight - 4
          : rect.bottom + window.scrollY + 4;
      setDropdownPos({ top, left: rect.left + window.scrollX });
    }
    setOpen((o) => !o);
  };

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target) &&
        btnRef.current &&
        !btnRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${current.bg} ${current.text} ${isCompleted || readOnly
          ? "cursor-default"
          : "cursor-pointer hover:opacity-80"
          }`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
        {current.label}
        {!isCompleted && !readOnly && (
          <i className="ki-filled ki-down text-[10px] opacity-60" />
        )}
      </button>

      {open &&
        createPortal(
          <div
            ref={dropdownRef}
            style={{ top: dropdownPos.top, left: dropdownPos.left }}
            className="fixed z-[99999] bg-white border border-gray-200 rounded-lg shadow-lg py-1 min-w-[130px]"
          >
            {["Pending", "Running", "Completed"].map((opt) => {
              const cfg = statusConfig[opt.toLowerCase()];
              const isSelected = status === opt.toLowerCase();
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (!isSelected && onStatusChange) {
                      onStatusChange(row.original.id || row.original.issueid, opt);
                    }
                  }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-left hover:bg-gray-50 transition-colors ${isSelected ? "font-semibold bg-gray-50" : ""
                    }`}
                >
                  <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                  <span>{cfg.label}</span>
                  {isSelected && (
                    <i className="ki-filled ki-check text-primary text-[10px] ml-auto" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
};

export const columns = (onEdit, onDelete, onPrint, onExcel, onStorePoPdf, onStatusChange, canEditStatus, onPendingStoreIssueReport) => [
  {
    accessorKey: "sr_no",
    header: <FormattedMessage id="COMMON.SR_NO" defaultMessage="Sr No." />,
    meta: { headerClassName: "w-[4%]", cellClassName: "w-[4%]" },
  },
  {
    accessorKey: "pocode",
    header: (
      <FormattedMessage id="PURCHASE.PO_CODE" defaultMessage="PO Code." />
    ),
    cell: ({ row }) => {
      const isBatch =
        !!row?.original?.isBatchWise ||
        (Array.isArray(row?.original?.batchWiseDetails) &&
          row.original.batchWiseDetails.length > 0);
      const isKitchen =
        !!row?.original?.isKitchenWise ||
        (Array.isArray(row?.original?.kitchenDetails) &&
          row.original.kitchenDetails.length > 0);

      return (
        <div className="flex flex-col items-start gap-1">
          <span>{row.original.pocode}</span>
          {isKitchen && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-100 text-purple-700 whitespace-nowrap">
              Kitchen Wise
            </span>
          )}
          {isBatch && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-700 whitespace-nowrap">
              Batch Wise
            </span>
          )}
        </div>
      );
    },

    meta: { headerClassName: "w-[12%]", cellClassName: "w-[12%]" },
  },
  {
    accessorKey: "crcode",
    header: <FormattedMessage id="PURCHASE.CRCODE" defaultMessage="CR Code" />,
    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
  },
  {
    accessorKey: "podate",
    header: (
      <FormattedMessage
        id="PURCHASE.VOUCHER_DATE"
        defaultMessage="Voucher Date"
      />
    ),

    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
  },
  {
    accessorKey: "stockTypeName",
    header: <FormattedMessage id="COMMON.GODOWNSIDEBAR_MASTER" defaultMessage="Godown" />,
    meta: { headerClassName: "w-[15%]", cellClassName: "w-[15%]" },
  },
  {
    accessorKey: "kitchenTypeName",
    header: <FormattedMessage id="PURCHASE.KITCHEN" defaultMessage="Kitchen" />,
    meta: { headerClassName: "w-[15%]", cellClassName: "w-[15%]" },
  },
  {
    accessorKey: "partyName",
    header: (
      <FormattedMessage id="PURCHASE.EVENTS" defaultMessage="Party Name" />
    ),

    cell: ({ row }) => {
      const { partyName, eventName, eventDate } = row.original;

      if (!partyName) {
        return <span className="text-xs text-gray-400">—</span>;
      }

      if (eventName && eventDate) {
        return (
          <span>
            {partyName} ({eventName}) ({eventDate})
          </span>
        );
      }

      return <span>{partyName}</span>;
    },
    meta: { headerClassName: "w-[20%]", cellClassName: "w-[20%]" },
  },
  {
    accessorKey: "remarks",
    header: <FormattedMessage id="PURCHASE.REMARK" defaultMessage="Remark" />,
    meta: { headerClassName: "w-[16%]", cellClassName: "w-[16%]" },
  },
  {
    accessorKey: "status",
    header: <FormattedMessage id="COMMON.STATUS" defaultMessage="Status" />,
    cell: ({ row }) => (
      <StatusCell
        row={row}
        onStatusChange={onStatusChange}
        readOnly={!canEditStatus}
      />
    ),
    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
  },
  {
    accessorKey: "action",
    header: <FormattedMessage id="COMMON.ACTIONS" defaultMessage="Action" />,
    cell: ({ row }) => {
      const status = String(
        row?.original?.status ||
        row?.original?.issueStatus ||
        row?.original?.statusName ||
        ""
      ).toLowerCase();

      const isCompleted = status === "completed";
      const isBatchWise =
        !!row?.original?.isBatchWise ||
        (Array.isArray(row?.original?.batchWiseDetails) &&
          row.original.batchWiseDetails.length > 0);
      const isKitchenWise =
        !!row?.original?.isKitchenWise ||
        (Array.isArray(row?.original?.kitchenDetails) &&
          row.original.kitchenDetails.length > 0);
      const hasChefReq = Boolean(
        row?.original?.crcode ||
          row?.original?.crCode ||
          (row?.original?.crId && Number(row.original.crId) > 0),
      );

      return (
        <div className="flex items-center gap-1">
          {/* Hide Edit when completed */}
          {onEdit && !isCompleted && (
            <Tooltip title="Edit">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onEdit(row.original)}
              >
                <i className="ki-filled ki-notepad-edit text-primary"></i>
              </button>
            </Tooltip>
          )}

          {/* Hide Delete when completed */}
          {onDelete && !isCompleted && (
            <Tooltip title="Delete">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onDelete(row.original.id)}
              >
                <i className="ki-filled ki-trash text-danger"></i>
              </button>
            </Tooltip>
          )}

          {onPrint && !isKitchenWise && (
            <Tooltip title="Print">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onPrint(row.original)}
              >
                <i className="ki-filled ki-printer text-green-700"></i>
              </button>
            </Tooltip>
          )}


          {onExcel && (
            <Tooltip title="Excel">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onExcel(row.original)}
              >
                <i className="ki-filled ki-file-down text-emerald-600"></i>
              </button>
            </Tooltip>
          )}

          {onStorePoPdf && (
            <Tooltip title="Issue Return Report">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onStorePoPdf(row.original)}
              >
                <FileText className="w-4 h-4 text-blue-600" />
              </button>
            </Tooltip>
          )}

          {onPendingStoreIssueReport && hasChefReq && (
            <Tooltip title="Pending Store Issue Report">
              <button
                className="btn btn-sm btn-icon btn-clear"
                onClick={() => onPendingStoreIssueReport(row.original)}
              >
                <ClipboardList className="w-4 h-4 text-amber-600" />
              </button>
            </Tooltip>
          )}


          {(!onPrint || isKitchenWise) && !onExcel && !onStorePoPdf && !(onPendingStoreIssueReport && hasChefReq) && (!onEdit || isCompleted) && (!onDelete || isCompleted) && (
            <span className="text-xs text-gray-400">—</span>
          )}
        </div>
      );
    },
    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
  },
];


export const getRowClassName = (row) => {
  const status = String(
    row?.original?.status ||
    row?.original?.issueStatus ||
    row?.original?.statusName ||
    ""
  ).toLowerCase();

  if (status === "completed") {
    return "completed-row";
  }
  return "";
};


export const defaultData = [
  {
    sr_no: 1,
    purchaseid: 1,
    voucher_no: 6,
    voucher_date: "01.12.2024",
    type: "Purchase Order",
    events: "Annual Catering 2024",
    remark: "CHALLAN",
  },
  {
    sr_no: 2,
    purchaseid: 2,
    voucher_no: 10,
    voucher_date: "02.12.2024",
    type: "Store Request",
    events: "Wedding Reception",
    remark: "KASHIMIRA",
  },
  {
    sr_no: 3,
    purchaseid: 3,
    voucher_no: 1,
    voucher_date: "03.12.2024",
    type: "Purchase Order",
    events: "Corporate Lunch",
    remark: "KASHIMIRA",
  },
  {
    sr_no: 4,
    purchaseid: 4,
    voucher_no: 3,
    voucher_date: "03.12.2024",
    type: "Store Request",
    events: "Birthday Banquet",
    remark: "KASHIMIRA",
  },
  {
    sr_no: 5,
    purchaseid: 5,
    voucher_no: 5,
    voucher_date: "03.12.2024",
    type: "Purchase Order",
    events: "Festival Dinner",
    remark: "",
  },
  {
    sr_no: 6,
    purchaseid: 6,
    voucher_no: 7,
    voucher_date: "03.12.2024",
    type: "Store Transfer",
    events: "Conference Catering",
    remark: "KASHIMIRA CHALLAN",
  },
  {
    sr_no: 7,
    purchaseid: 7,
    voucher_no: 36,
    voucher_date: "03.12.2024",
    type: "Store Request",
    events: "Sports Day Event",
    remark: "KASHIMIRA",
  },

];
