import { useState, useEffect, useMemo } from "react";
import {
  ArrowLeft,
  Landmark,
  BadgePercent,
  CircleDollarSign,
  AlertCircle,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  Wallet,
} from "lucide-react";
import { useNavigate } from "react-router";
import { Container } from "@/components/container";
import { GetBankGstReportData, GetbankdetailsbyuserId } from "@/services/apiServices";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FormattedMessage } from "react-intl";

const PAGE_SIZE = 10;
const TODAY = new Date();

const fmt = (n) =>
  Number(n ?? 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const fmtShort = (n) => `₹${fmt(n)}`;

const formatDateForApi = (date) => {
  if (!date) return "";
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

const BankGstReport = () => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [fromDate, setFromDate] = useState(
    new Date(TODAY.getFullYear(), TODAY.getMonth(), 1),
  );
  const [toDate, setToDate] = useState(TODAY);
  const [bankAccountId, setBankAccountId] = useState("");
  const [banks, setBanks] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (!userId) return;
    GetbankdetailsbyuserId(userId)
      .then((res) => {
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        setBanks(list);
      })
      .catch((err) => {
        console.error("Failed to fetch bank accounts:", err);
      });
  }, [userId]);

  const fetchReport = async () => {
    if (!userId || !fromDate || !toDate) return;
    setLoading(true);
    setError(null);
    try {
      const res = await GetBankGstReportData(
        formatDateForApi(fromDate),
        formatDateForApi(toDate),
        userId,
        bankAccountId || undefined,
      );
      const list = res?.data?.data?.data;
      setRows(Array.isArray(list) ? list : []);
      setPage(1);
    } catch (err) {
      console.error("Bank GST report fetch error:", err);
      setError(
        err?.response?.data?.msg ||
          "Failed to load Bank GST Report data.",
      );
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [userId]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [
        r.invoiceCode,
        r.partyName,
        r.bankName,
        r.gstNumber,
        r.source,
        r.paymentMode,
        r.remarks,
        r.date,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q)),
    );
  }, [rows, search]);

  const summary = useMemo(() => {
    return filteredRows.reduce(
      (acc, r) => {
        acc.actualAmount += Number(r.actualAmount || 0);
        acc.cgst += Number(r.cgst || 0);
        acc.sgst += Number(r.sgst || 0);
        acc.igst += Number(r.igst || 0);
        acc.totalGst += Number(r.totalGst || 0);
        acc.totalAmount += Number(r.totalAmount || 0);
        return acc;
      },
      {
        actualAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalGst: 0,
        totalAmount: 0,
      },
    );
  }, [filteredRows]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, page]);

  return (
    <Container>
      <div className="space-y-5 pb-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
            >
              <ArrowLeft size={18} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#005BA8] flex items-center justify-center">
              <Landmark size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                <FormattedMessage
                  id="COMMON.BANK_GST_REPORT"
                  defaultMessage="Bank GST Report"
                />
              </h1>
              <p className="text-xs text-gray-500">
                {formatDateForApi(fromDate)} – {formatDateForApi(toDate)} •{" "}
                {filteredRows.length} record(s)
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
                Search
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search party, invoice, bank..."
                  className="input input-sm w-full pl-9"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
                From Date
              </label>
              <DatePicker
                selected={fromDate}
                onChange={(date) => setFromDate(date)}
                dateFormat="dd/MM/yyyy"
                maxDate={toDate || undefined}
                wrapperClassName="w-full"
                className="input input-sm w-full"
                placeholderText="DD/MM/YYYY"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
                To Date
              </label>
              <DatePicker
                selected={toDate}
                onChange={(date) => setToDate(date)}
                dateFormat="dd/MM/yyyy"
                minDate={fromDate || undefined}
                wrapperClassName="w-full"
                className="input input-sm w-full"
                placeholderText="DD/MM/YYYY"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase mb-1.5">
                Bank Account
              </label>
              <select
                value={bankAccountId}
                onChange={(e) => setBankAccountId(e.target.value)}
                className="select select-sm w-full bg-white border-gray-300"
              >
                <option value="">All Bank Accounts</option>
                {banks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bankName}
                    {b.accountNo ? ` (${String(b.accountNo).slice(-4)})` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <button
                type="button"
                onClick={fetchReport}
                disabled={loading || !fromDate || !toDate}
                className="btn btn-sm btn-primary w-full h-[36px] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : null}
                Apply
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#005BA8] flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Actual Amount</p>
              <p className="text-lg font-bold text-gray-900">
                {fmtShort(summary.actualAmount)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <BadgePercent size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Total GST</p>
              <p className="text-lg font-bold text-gray-900">
                {fmtShort(summary.totalGst)}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
              <CircleDollarSign size={20} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Paid Amount</p>
              <p className="text-lg font-bold text-gray-900">
                {fmtShort(summary.totalAmount)}
              </p>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          {error ? (
            <div className="p-8 text-center text-red-600 flex flex-col items-center gap-2">
              <AlertCircle size={28} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          ) : loading ? (
            <div className="p-12 flex items-center justify-center gap-2 text-gray-500">
              <Loader2 size={20} className="animate-spin text-[#005BA8]" />
              <span className="text-sm">Loading Bank GST Report...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-600 uppercase">
                  <tr>
                    <th className="px-3 py-3 text-center">Sr No.</th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">Date</th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">Invoice Code</th>
                    <th className="px-3 py-3 text-center">Source</th>
                    <th className="px-3 py-3 text-left">Party Name</th>
                    <th className="px-3 py-3 text-center">GST No.</th>
                    <th className="px-3 py-3 text-left">Bank Name</th>
                    <th className="px-3 py-3 text-center">Mode</th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">Actual Amount</th>
                    <th className="px-3 py-3 text-right">CGST</th>
                    <th className="px-3 py-3 text-right">SGST</th>
                    <th className="px-3 py-3 text-right">IGST</th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">Total GST</th>
                    <th className="px-3 py-3 text-right whitespace-nowrap">Paid Amount</th>
                    <th className="px-3 py-3 text-left">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={15}
                        className="px-4 py-10 text-center text-gray-400"
                      >
                        No records found for the selected criteria.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((item, idx) => (
                      <tr key={item.id ?? idx} className="hover:bg-blue-50/30">
                        <td className="px-3 py-3 text-center text-gray-500">
                          {(page - 1) * PAGE_SIZE + idx + 1}
                        </td>
                        <td className="px-3 py-3 text-center whitespace-nowrap">
                          {item.date || "-"}
                        </td>
                        <td className="px-3 py-3 text-center font-medium text-gray-900 whitespace-nowrap">
                          {item.invoiceCode || "-"}
                        </td>
                        <td className="px-3 py-3 text-center text-xs text-gray-600 whitespace-nowrap">
                          {item.source || "-"}
                        </td>
                        <td className="px-3 py-3 text-left font-medium text-gray-800">
                          {item.partyName || "-"}
                        </td>
                        <td className="px-3 py-3 text-center text-xs text-gray-600">
                          {item.gstNumber || "-"}
                        </td>
                        <td className="px-3 py-3 text-left text-gray-700">
                          {item.bankName || "-"}
                        </td>
                        <td className="px-3 py-3 text-center text-xs text-gray-600 whitespace-nowrap">
                          {item.paymentMode || "-"}
                        </td>
                        <td className="px-3 py-3 text-right font-medium text-gray-800">
                          {fmt(item.actualAmount)}
                        </td>
                        <td className="px-3 py-3 text-right text-gray-700">
                          {fmt(item.cgst)}
                        </td>
                        <td className="px-3 py-3 text-right text-gray-700">
                          {fmt(item.sgst)}
                        </td>
                        <td className="px-3 py-3 text-right text-gray-700">
                          {fmt(item.igst)}
                        </td>
                        <td className="px-3 py-3 text-right font-medium text-amber-700">
                          {fmt(item.totalGst)}
                        </td>
                        <td className="px-3 py-3 text-right font-bold text-gray-900">
                          {fmt(item.totalAmount)}
                        </td>
                        <td className="px-3 py-3 text-left text-xs text-gray-500">
                          {item.remarks || "-"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
                {filteredRows.length > 0 && (
                  <tfoot className="bg-gray-50 border-t border-gray-200 font-semibold text-gray-900">
                    <tr>
                      <td colSpan={8} className="px-3 py-3 text-right">
                        Total:
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmt(summary.actualAmount)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmt(summary.cgst)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmt(summary.sgst)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {fmt(summary.igst)}
                      </td>
                      <td className="px-3 py-3 text-right text-amber-700">
                        {fmt(summary.totalGst)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold">
                        {fmt(summary.totalAmount)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}

          {/* Pagination */}
          {filteredRows.length > PAGE_SIZE && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 text-xs text-gray-600">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
};

export default BankGstReport;
