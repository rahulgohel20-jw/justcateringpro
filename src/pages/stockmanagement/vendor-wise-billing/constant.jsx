import { Select, Tooltip } from "antd";
import { FormattedMessage } from "react-intl";

const show = (v) => (v === null || v === undefined || v === "" ? "—" : v);

export const STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRM", label: "Confirm" },
];

// Older records were saved with a blank status; treat them as PENDING.
export const normalizeStatus = (status) =>
  String(status ?? "").trim().toUpperCase() || "PENDING";

const STATUS_STYLES = {
  PENDING: {
    pill: "bg-yellow-50 border-yellow-300 hover:border-yellow-500",
    text: "text-yellow-700",
    dot: "bg-yellow-500",
  },
  CONFIRM: {
    pill: "bg-green-50 border-green-300 hover:border-green-500",
    text: "text-green-700",
    dot: "bg-green-500",
  },
};
const DEFAULT_STATUS_STYLE = {
  pill: "bg-gray-50 border-gray-300",
  text: "text-gray-600",
  dot: "bg-gray-400",
};
const getStatusStyle = (status) =>
  STATUS_STYLES[status] ?? DEFAULT_STATUS_STYLE;

const renderStatusLabel = (value, label, className = "") => (
  <span
    className={`inline-flex items-center gap-2 text-xs font-semibold ${className}`}
  >
    <span
      className={`size-1.5 shrink-0 rounded-full ${getStatusStyle(value).dot}`}
    />
    {label}
  </span>
);

export const columns = (onEdit, onDelete, onStatusChange, updatingId) => [
  {
    accessorKey: "sr_no",
    header: <FormattedMessage id="COMMON.SR_NO" defaultMessage="Sr No." />,
    meta: { headerClassName: "w-[5%]", cellClassName: "w-[5%]" },
  },
  {
    accessorKey: "voucher",
    header: (
      <FormattedMessage
        id="VENDOR_WISE_BILLING.VOUCHER_NO"
        defaultMessage="Voucher No."
      />
    ),
    meta: { headerClassName: "w-[13%]", cellClassName: "w-[13%]" },
    cell: ({ row }) => show(row.original.voucher),
  },
  {
    accessorKey: "date",
    header: <FormattedMessage id="COMMON.DATE" defaultMessage="Date" />,
    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
    cell: ({ row }) => show(row.original.date),
  },
  {
    accessorKey: "billno",
    header: <FormattedMessage id="COMMON.BILL_NO" defaultMessage="Bill No." />,
    meta: { headerClassName: "w-[10%]", cellClassName: "w-[10%]" },
    cell: ({ row }) => show(row.original.billno),
  },
  {
    accessorKey: "supplierId",
    header: (
      <FormattedMessage
        id="VENDOR_WISE_BILLING.VENDOR_NAME"
        defaultMessage="Vendor"
      />
    ),
    meta: { headerClassName: "w-[14%]", cellClassName: "w-[14%]" },
    cell: ({ row }) =>
      show(
        row.original.supplierName ||
          row.original.vendorName ||
          row.original.supplierId,
      ),
  },
  {
    accessorKey: "eventId",
    header: (
      <FormattedMessage
        id="VENDOR_WISE_BILLING.PARTY"
        defaultMessage="Party Name"
      />
    ),
    meta: { headerClassName: "w-[14%]", cellClassName: "w-[14%]" },
    cell: ({ row }) =>
      show(row.original.eventName || row.original.partyName || row.original.eventId),
  },
  {
    accessorKey: "remark",
    header: (
      <FormattedMessage
        id="VENDOR_WISE_BILLING.REMARK"
        defaultMessage="Remark"
      />
    ),
    meta: { headerClassName: "w-[12%]", cellClassName: "w-[12%]" },
    cell: ({ row }) => show(row.original.remark),
  },
  {
    accessorKey: "grandTotal",
    header: (
      <FormattedMessage
        id="VENDOR_WISE_BILLING.GRAND_TOTAL"
        defaultMessage="Grand Total"
      />
    ),
    meta: {
      headerClassName: "w-[10%] text-end",
      cellClassName: "w-[10%] text-end",
    },
    cell: ({ row }) => Number(row.original.grandTotal ?? 0).toFixed(2),
  },
  {
    accessorKey: "status",
    header: <FormattedMessage id="COMMON.STATUS" defaultMessage="Status" />,
    cell: ({ row }) => {
      const status = normalizeStatus(row.original.status);
      const style = getStatusStyle(status);
      return (
        <div
          className={`inline-flex items-center rounded-full border transition-colors ${style.pill}`}
        >
          <Select
            size="small"
            variant="borderless"
            style={{ width: 116, height: 28 }}
            popupMatchSelectWidth={140}
            value={status}
            options={STATUS_OPTIONS}
            labelRender={({ value, label }) =>
              renderStatusLabel(value, label ?? value, style.text)
            }
            optionRender={({ value, label }) => renderStatusLabel(value, label)}
            loading={updatingId === row.original.id}
            disabled={updatingId != null}
            onChange={(value) => onStatusChange(row.original, value)}
          />
        </div>
      );
    },
  },
  {
    accessorKey: "action",
    header: <FormattedMessage id="COMMON.ACTIONS" defaultMessage="Action" />,
    cell: ({ row }) => (
      <div className="flex items-center gap-1">
        {onEdit && (
          <Tooltip
            title={<FormattedMessage id="COMMON.EDIT" defaultMessage="Edit" />}
          >
            <button
              className="btn btn-sm btn-icon btn-clear"
              onClick={() => onEdit(row.original)}
            >
              <i className="ki-filled ki-notepad-edit text-primary"></i>
            </button>
          </Tooltip>
        )}
        {onDelete && (
          <Tooltip
            title={
              <FormattedMessage id="COMMON.DELETE" defaultMessage="Delete" />
            }
          >
            <button
              className="btn btn-sm btn-icon btn-clear"
              onClick={() => onDelete(row.original)}
            >
              <i className="ki-filled ki-trash text-danger"></i>
            </button>
          </Tooltip>
        )}
      </div>
    ),
  },
];
