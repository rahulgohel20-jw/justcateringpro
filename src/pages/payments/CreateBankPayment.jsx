import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Save, Wallet, Plus, Trash2, UserPlus } from "lucide-react";
import {
  Ftechpartydata,
  Ftecheventdata,
  GetbankdetailsbyuserId,
  AddVendorPayment,
  Getpaymentvendordata,
  PayvendorEdit,
  AddLogs,
  CashAccountGetAll,
} from "@/services/apiServices";
import DatePicker from "react-datepicker";
import Swal from "sweetalert2";
import { Select } from "antd";
import AddAccountMaster from "../../partials/modals/accountmaster/AddAccountMaster";
import AddVendor from "../../partials/modals/add-vendor/AddVendor";

const emptyEventRow = () => ({
  id: Date.now() + Math.random(),
  eventname: "",
  payAmount: "",
  settlementAmount: "",
});

const formatAmount = (amount) =>
  amount == null ? "-" : `₹ ${Number(amount).toLocaleString("en-IN")}`;

const autoAdjustEventRows = (amountStr, events) => {
  let remaining = parseFloat(amountStr) || 0;
  if (remaining <= 0 || !Array.isArray(events) || events.length === 0) {
    return [emptyEventRow()];
  }

  const adjusted = [];
  for (const ev of events) {
    if (remaining <= 0) break;
    const due = parseFloat(ev?.remaingAmnt);
    if (!Number.isFinite(due) || due <= 0) continue;

    const alloc = Math.round(Math.min(remaining, due) * 100) / 100;
    if (alloc <= 0) continue;

    adjusted.push({
      id: Date.now() + Math.random(),
      eventname: ev.eventId,
      isPurchase: Boolean(ev.isPurchase),
      isVendorWiseBilling: Boolean(ev.isVendorWiseBilling),
      payAmount: String(alloc),
      settlementAmount: "",
    });
    remaining = Math.round((remaining - alloc) * 100) / 100;
  }

  return adjusted.length > 0 ? adjusted : [emptyEventRow()];
};

const CreateBankPayment = ({ isOpen, onClose, onSaveSuccess, editData }) => {
  const [accountData, setAccountData] = useState([]);
  const [eventData, setEventData] = useState([]);
  const [isBank, setIsBank] = useState([]);
  const [isCashAccounts, setIsCashAccounts] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);
  const [isVendor, setIsVendor] = useState([]);
  const [payableSummary, setPayableSummary] = useState(null);
  const [accountTotalAmnt, setAccountTotalAmnt] = useState("");
  const [errors, setErrors] = useState({});
  const [eventRows, setEventRows] = useState([emptyEventRow()]);
  const [totalPayAmount, setTotalPayAmount] = useState("");
  const [isOpb, setIsOpb] = useState(false);
  const [opbAmnt, setOpbAmnt] = useState("");
  const [isPurchase, setIsPurchase] = useState(false);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [isAccountMasterModalOpen, setIsAccountMasterModalOpen] = useState(false);
  const [eventsLoaded, setEventsLoaded] = useState(false);
  const [formData, setFormData] = useState({
    accountname: "",
    partyId: "",
    paymentDate: "",
    paymentMode: "",
    depositTo: "",
    cashId: "",
    referenceId: "",
    remarks: "",
    voucherNo: "",
    vendorCat: "",
    settlementAmount: "",
  });

  const getUserEmail = () => {
    try {
      const authStorage = localStorage.getItem("auth-storage");
      if (!authStorage) return "";
      const parsed = JSON.parse(authStorage);
      return parsed?.state?.user?.email || "";
    } catch {
      return "";
    }
  };

  const fetchpartyname = async () => {
    try {
      const isallstatus = false;
      const isbooking = false;
      const userId = localStorage.getItem("userId");
      const res = await Ftechpartydata(isallstatus, isbooking, userId);
      const unique = Array.from(
        new Map(res.data.data.map((item) => [item.partyId, item])).values(),
      );
      setAccountData(unique);
    } catch (err) {
      console.log(err);
    }
  };

  const fetcheventname = async (partyId) => {
    try {
      setEventsLoaded(false);
      const userId = localStorage.getItem("userId");
      const res = await Ftecheventdata(partyId, userId);
      const data = res?.data?.data;
      setEventData(data?.partyWiseEvents || []);
      setAccountTotalAmnt(data?.totalAmnt ?? "");
      setPayableSummary({
        totalPayable: data?.totalActualAmount,
        remainingPayable: data?.totalAmnt,
      });
    } catch (err) {
      console.log(err);
      setEventData([]);
      setPayableSummary(null);
    } finally {
      setEventsLoaded(true);
    }
  };
  const fetchbank = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await GetbankdetailsbyuserId(userId);
      const bankdata = res.data.data || "";
      const formateddata = bankdata.map((item) => ({
        id: item.id,
        bankName: item.bankName,
        accountNo: item.accountNo,
      }));
      setIsBank(formateddata);
    } catch (err) {
      console.log(err);
    }
  };
  const fetchCashAccounts = async () => {
    try {
      const userId = localStorage.getItem("userId");
      const res = await CashAccountGetAll(userId);
      const cashdata = res?.data?.data || [];

      setIsCashAccounts(cashdata);
    } catch (err) {
      console.log(err);
    }
  };

  const fetchvendorpayment = async (partyId) => {
    try {
      const userId = localStorage.getItem("userId");
      const isPayable = true;
      const res = await Getpaymentvendordata(-1, isPayable, userId, partyId);
      const vendordata = res.data.data.payments || [];
      const formateddata = vendordata.map((item) => ({
        id: item.id,
        invoiceCode: item.invoiceCode,
        date: item.date,
        payAmount: item.payAmount,
        settlementAmount: item.settlementAmount,
        payMode: item.payMode || "",
        cashName: item.cashName || "",
        bankName: item.bankName || "",
      }));
      setIsVendor(formateddata);
    } catch (err) {
      console.log(err);
    }
  };

  // ─── Event Rows handlers ────────────────────────────────────────────────
  const handleEventRowChange = (rowId, field, value) => {
    setEventRows((prev) => {
      const nextRows = prev.map((row) => {
        if (row.id !== rowId) return row;
        if (field === "eventname") {
          if (!value) {
            return {
              ...row,
              eventname: "",
              payAmount: "",
              isPurchase: false,
              isVendorWiseBilling: false,
            };
          }
          const selectedEvent = eventData.find((e) => e.eventId === value);
          return {
            ...row,
            eventname: value,
            isPurchase: Boolean(selectedEvent?.isPurchase),
            isVendorWiseBilling: Boolean(selectedEvent?.isVendorWiseBilling),
            payAmount:
              selectedEvent?.remaingAmnt != null
                ? String(selectedEvent.remaingAmnt)
                : row.payAmount,
          };
        }
        return { ...row, [field]: value };
      });
      if (field === "settlementAmount") {
        const sum = nextRows.reduce(
          (acc, row) => acc + (parseFloat(row.settlementAmount) || 0),
          0,
        );
        setFormData((f) => ({
          ...f,
          settlementAmount: sum > 0 ? String(sum) : "",
        }));
      }
      return nextRows;
    });
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated[`eventRow_${rowId}_${field}`];
      return updated;
    });
  };

  const addEventRow = () => {
    setEventRows((prev) => [...prev, emptyEventRow()]);
  };

  const removeEventRow = (rowId) => {
    setEventRows((prev) => {
      const nextRows = prev.filter((row) => row.id !== rowId);
      if (prev.some((row) => parseFloat(row.settlementAmount) > 0)) {
        const sum = nextRows.reduce(
          (acc, row) => acc + (parseFloat(row.settlementAmount) || 0),
          0,
        );
        setFormData((f) => ({
          ...f,
          settlementAmount: sum > 0 ? String(sum) : "",
        }));
      }
      return nextRows;
    });
  };

  // ─── Account change ─────────────────────────────────────────────────────
  const handleAccountSelect = (value, option) => {
    const selectedAccount = accountData.find((acc) => acc.partyId === value);
    const accountIsPurchase = selectedAccount?.type === "Purchase";

    setFormData((prev) => ({
      ...prev,
      accountname: option.label,
      partyId: String(value),
      vendorCat: selectedAccount?.type ?? "",
      payAmount: "",
      settlementAmount: "",
    }));

    setOpbAmnt(selectedAccount?.opb ?? 0);
    setIsPurchase(accountIsPurchase);
    if (accountIsPurchase) setIsOpb(false);

    setErrors((prev) => ({
      ...prev,
      partyId: undefined,
      accountname: undefined,
    }));

    setAccountTotalAmnt("");
    setPayableSummary(null);
    setEventData([]);
    setEventRows([emptyEventRow()]);
    setTotalPayAmount("");
    if (value) fetcheventname(value);
    if (value) fetchvendorpayment(value);
  };

  // ─── Payment mode change ─────────────────────────────────────────────────
  const handlePaymentModeChange = (e) => {
    setFormData({
      ...formData,
      paymentMode: e.target.value,
      depositTo: "",
      cashId: "",
    });
    if (errors.paymentMode)
      setErrors((prev) => ({
        ...prev,
        paymentMode: undefined,
        depositTo: undefined,
        cashId: undefined,
      }));
  };

  useEffect(() => {
    if (accountTotalAmnt !== "" && !editData) {
      setEventRows((prev) =>
        prev.map((row, idx) => (idx === 0 ? { ...row, payAmount: "" } : row)),
      );
    }
  }, [accountTotalAmnt]);

  useEffect(() => {
    if (isOpb) {
      setTotalPayAmount(opbAmnt ? Number(opbAmnt) : 0);
    } else {
      const sum = eventRows.reduce(
        (acc, row) => acc + (parseFloat(row.payAmount) || 0),
        0,
      );
      setTotalPayAmount(sum > 0 ? String(sum) : "");
    }
  }, [isOpb, opbAmnt, eventRows]);

  const handleAutoAdjust = () => {
    const amount = parseFloat(totalPayAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setErrors((prev) => ({
        ...prev,
        totalPayAmount: "Enter Total Pay Amount to auto adjust.",
      }));
      return;
    }
    setEventRows(autoAdjustEventRows(totalPayAmount, eventData));
  };

  useEffect(() => {
    if (isOpen) {
      setAccountData([]);
      setPayableSummary(null);
      fetchbank();
      fetchpartyname();
      fetchCashAccounts();

      if (editData) {
        fetcheventname(editData.vendorId);
        fetchvendorpayment(editData.vendorId);

        let parsedDate = null;
        if (editData.voucherdate) {
          const [day, month, year] = editData.voucherdate.split("/");
          parsedDate = new Date(`${year}-${month}-${day}`);
        }

        const isEditPurchase = editData.vendorCat === "Purchase";

        setFormData({
          accountname: editData.accountname ?? "",
          partyId: String(editData.vendorId ?? ""),
          paymentDate: parsedDate,
          paymentMode: editData.modeofpayment ?? "Bank Transfer",
          depositTo: editData.bankId != null ? String(editData.bankId) : "", // ← fix
          cashId: editData.cashId != null ? String(editData.cashId) : "", // ← fix
          referenceId: editData.referenceId ?? "",
          remarks: editData.remarks ?? "",
          voucherNo: editData.voucherno ?? "",
          vendorCat: editData.vendorCat ?? "",
          settlementAmount:
            editData.settlementAmount != null
              ? String(editData.settlementAmount)
              : "",
        });
        setIsPurchase(isEditPurchase);

        if (editData.eventId != null || !isEditPurchase) {
          setEventRows([
            {
              id: Date.now(),
              eventname: editData.eventId ?? null,
              isPurchase: isEditPurchase,
              payAmount: editData.total ?? "",
              settlementAmount: editData.settlementAmount ?? "",
            },
          ]);
        } else {
          setEventRows([emptyEventRow()]);
        }
      } else {
        fetchvendorpayment();
        setFormData({
          accountname: "",
          partyId: "",
          paymentDate: "",
          paymentMode: "",
          depositTo: "",
          cashId: "",
          referenceId: "",
          remarks: "",
          voucherNo: "",
          vendorCat: "",
          settlementAmount: "",
        });
        setEventRows([emptyEventRow()]);
        setIsPurchase(false);
        setIsOpb(false);
      }
      setErrors({});
    }
  }, [isOpen]);

  // ─── Validation ──────────────────────────────────────────────────────────
  const validate = () => {
    const newErrors = {};

    if (!formData.partyId) newErrors.partyId = "Account Name is required.";
    if (!formData.paymentDate) newErrors.paymentDate = "Date is required.";
    if (!formData.paymentMode)
      newErrors.paymentMode = "Payment Mode is required.";
    if (formData.paymentMode === "Cash" && !formData.cashId)
      newErrors.cashId = "Cash Account is required.";
    if (formData.paymentMode !== "Cash" && !formData.depositTo)
      newErrors.depositTo = "Bank Name is required.";
    if (!totalPayAmount || Number(totalPayAmount) <= 0)
      newErrors.totalPayAmount = "Total Pay Amount is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ─── Save ────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (savingRef.current || isSaving) return;
    if (!validate()) return;

    savingRef.current = true;
    try {
      setIsSaving(true);
      const userId = localStorage.getItem("userId");

      const formatDate = (date) =>
        date
          ? `${String(date.getDate()).padStart(2, "0")}/${String(
            date.getMonth() + 1,
          ).padStart(2, "0")}/${date.getFullYear()}`
          : "";

      const selectedEventRows = eventRows.filter((row) => Number(row.eventname) > 0);
      const resolvedIsPurchase =
        selectedEventRows.length > 0
          ? selectedEventRows.some((row) => {
              const matched = eventData.find(
                (e) => Number(e.eventId) === Number(row.eventname),
              );
              return Boolean(matched?.isPurchase ?? row.isPurchase);
            })
          : isPurchase;

      if (editData) {
        const firstRow = eventRows[0];
        const useManual = noEvents || isOpb || !firstRow?.eventname;
        const editPayload = {
          bankId:
            formData.paymentMode !== "Cash" && formData.depositTo
              ? Number(formData.depositTo)
              : null,
          cashId:
            formData.paymentMode === "Cash" && formData.cashId
              ? Number(formData.cashId)
              : null,
          eventId: Number(firstRow?.eventname) || null,
          id: editData.mainId,
          isPurchase: resolvedIsPurchase,
          isOpb: resolvedIsPurchase ? false : isOpb,
          isPayable: true,
          payAmount: useManual
            ? Number(totalPayAmount) || 0
            : Number(firstRow?.payAmount) || 0,
          paymentDate: formatDate(formData.paymentDate),
          paymentMode: formData.paymentMode,
          receivedAmount: 0,
          referenceId: formData.referenceId,
          remarks: formData.remarks,
          settlementAmount: Number(formData.settlementAmount) || 0,
          userId: Number(userId),
          vendorCat:
            formData.vendorCat ||
            editData.vendorCat ||
            accountData.find((a) => String(a.partyId) === String(formData.partyId))?.type ||
            "",
          vendorId: Number(formData.partyId) || 0,
        };

        const result = await PayvendorEdit(editPayload);

        if (result.data.success === true) {
          Swal.fire({
            icon: "success",
            title: "Payment Updated!",
            text: "Vendor payment has been updated successfully.",
            timer: 2000,
            showConfirmButton: false,
          });
          AddLogs({
            description:
              `Payment Updated — ` +
              `Vendor: ${formData.accountname} | ` +
              `Amount: ${totalPayAmount} | ` +
              `Mode: ${formData.paymentMode} | ` +
              `Date: ${formatDate(formData.paymentDate)}`,
            eventType: "Update",
            eventId: 0,
            id: 0,
            user: getUserEmail(),
          }).catch((err) => console.error("Failed to save log:", err));
          onClose();
          onSaveSuccess?.();
        } else {
          Swal.fire({
            icon: "error",
            title: "Update Failed",
            text: result.data?.msg || "Something went wrong. Please try again.",
          });
        }
      } else {
        const payload = {
          bankId:
            formData.paymentMode !== "Cash" && formData.depositTo
              ? Number(formData.depositTo)
              : null,
          cashId:
            formData.paymentMode === "Cash" && formData.cashId
              ? Number(formData.cashId)
              : null,
          isOpb: resolvedIsPurchase ? false : isOpb,
          isPayable: true,
          paymentDate: formatDate(formData.paymentDate),
          paymentMode: formData.paymentMode,
          referenceId: formData.referenceId,
          remarks: formData.remarks,
          totalPayAmount: Number(totalPayAmount) || 0,
          totalReceivedAmount: 0,
          totalSettlementAmount:
            Number(formData.settlementAmount) ||
            eventRows.reduce(
              (sum, row) => sum + (Number(row.settlementAmount) || 0),
              0,
            ),
          userId: Number(userId),
          vendorCat: formData.vendorCat,
          vendorEventsPayment: selectedEventRows.map((row) => ({
            eventId: Number(row.eventname) || null,
            isPurchase: Boolean(row.isPurchase),
            isVendorWiseBilling: Boolean(row.isVendorWiseBilling),
            payAmount: Number(row.payAmount) || 0,
            receivedAmount: 0,
            settlementAmount: Number(row.settlementAmount) || 0,
          })),
          vendorId: Number(formData.partyId) || 0,
        };

        const result = await AddVendorPayment(payload);

        if (result.data.success === true) {
          Swal.fire({
            icon: "success",
            title: "Payment Saved!",
            text: "Vendor payment has been recorded successfully.",
            timer: 2000,
            showConfirmButton: false,
          });
          AddLogs({
            description:
              `Payment Added — ` +
              `Vendor: ${formData.accountname} | ` +
              `Amount: ${totalPayAmount} | ` +
              `Mode: ${formData.paymentMode} | ` +
              `Date: ${formatDate(formData.paymentDate)}`,
            eventType: "Create",
            eventId: 0,
            id: 0,
            user: getUserEmail(),
          }).catch((err) => console.error("Failed to save log:", err));
          onClose();
          onSaveSuccess?.();
        } else {
          Swal.fire({
            icon: "error",
            title: "Payment Failed",
            text: result.data?.msg || "Something went wrong. Please try again.",
          });
        }
      }
    } catch (err) {
      console.error("Failed to save payment:", err);
      Swal.fire({
        icon: "error",
        title: isSaving ? "Update Failed" : "Payment Failed",
        text:
          err?.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────
  const ErrorMsg = ({ field }) =>
    errors[field] ? (
      <p className="mt-1 text-xs text-red-500">{errors[field]}</p>
    ) : null;

  const RequiredStar = () => <span className="text-red-500 ml-0.5">*</span>;

  const noEvents =
    !!formData.partyId && eventsLoaded && eventData.length === 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100]">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Modal */}
          <div className="absolute inset-0 pointer-events-none flex items-start justify-end p-3 sm:p-6">
            <motion.div
              role="dialog"
              aria-modal="true"
              className="pointer-events-auto w-full max-w-[1100px] h-[calc(100vh-24px)] sm:h-[calc(100vh-48px)] bg-white rounded-xl sm:rounded-2xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col"
              initial={{ x: "110%" }}
              animate={{ x: 0 }}
              exit={{ x: "110%" }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }}
            >
              {/* Header */}
              <div className="flex items-center gap-3 px-4 sm:px-8 py-4 sm:py-6 border-b border-gray-200 justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Wallet className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                    {editData ? "Edit Payment" : "Payment"}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAccountMasterModalOpen(true)}
                    className="flex items-center gap-1.5 px-3 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Account Contact
                  </button>
                  <input
                    type="text"
                    placeholder="Voucher No"
                    value={formData.voucherNo}
                    disabled
                    className="w-36 px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-4 sm:py-6">
                <div className="mb-6">
                  {/* Row 1 — Account Name, Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Name <RequiredStar />
                      </label>
                      <div className="flex items-center gap-2">
                        <Select
                          showSearch
                          placeholder="Select Account"
                          value={formData.partyId ? Number(formData.partyId) : undefined}
                          onChange={handleAccountSelect}
                          filterOption={(input, option) =>
                            option?.label?.toLowerCase().includes(input.toLowerCase())
                          }
                          options={[
                            ...new Map(accountData.map((acc) => [acc.partyId, acc])).values(),
                          ].map((account) => ({
                            value: account.partyId,
                            label: account.partyName,
                          }))}
                          style={{ width: "100%" }}
                          status={errors.partyId ? "error" : ""}
                        />
                        <button
                          type="button"
                          onClick={() => setIsVendorModalOpen(true)}
                          className="flex-shrink-0 w-[38px] h-[38px] flex items-center justify-center rounded-lg bg-primary text-white hover:opacity-90 transition-opacity"
                          title="Add Vendor"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <ErrorMsg field="partyId" />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Date <RequiredStar />
                      </label>
                      <DatePicker
                        selected={formData.paymentDate}
                        onChange={(date) => {
                          setFormData({ ...formData, paymentDate: date });
                          if (errors.paymentDate)
                            setErrors((prev) => ({
                              ...prev,
                              paymentDate: undefined,
                            }));
                        }}
                        dateFormat="dd/MM/yyyy"
                        placeholderText="Select date"
                        className={`w-full px-4 py-2.5 border rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.paymentDate
                          ? "border-red-400"
                          : "border-gray-300"
                          }`}
                        wrapperClassName="w-full"
                      />
                      <ErrorMsg field="paymentDate" />
                    </div>
                  </div>

                  {/* Row 2 — Payment Mode, Bank Name / Cash Account, Reference ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Mode <RequiredStar />
                      </label>
                      <div className="relative">
                        <select
                          value={formData.paymentMode}
                          onChange={handlePaymentModeChange}
                          className={`w-full px-4 py-2.5 pr-10 border rounded-lg text-sm text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white ${errors.paymentMode
                            ? "border-red-400"
                            : "border-gray-300"
                            }`}
                        >
                          <option value="">Select Mode</option>
                          <option>Bank Transfer</option>
                          <option>Cash</option>
                          <option>UPI</option>
                          <option>Cheque</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                      </div>
                      <ErrorMsg field="paymentMode" />
                    </div>

                    {/* Cash Account — shown only when payment mode is Cash */}
                    {/* Cash Account — shown only when payment mode is Cash */}
                    {formData.paymentMode === "Cash" && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cash Account <RequiredStar />
                        </label>
                        <div className="relative">
                          <select
                            value={formData.cashId}
                            onChange={(e) => {
                              setFormData({
                                ...formData,
                                cashId: e.target.value,
                              });
                              if (errors.cashId)
                                setErrors((prev) => ({
                                  ...prev,
                                  cashId: undefined,
                                }));
                            }}
                            className={`w-full px-4 py-2.5 pr-10 border rounded-lg text-sm text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white ${errors.cashId
                              ? "border-red-400"
                              : "border-gray-300"
                              }`}
                          >
                            <option value="">Select Cash Account</option>
                            {isCashAccounts.map((cash) => (
                              <option key={cash.id} value={String(cash.id)}>
                                {cash.accountName ??
                                  cash.name ??
                                  `Cash #${cash.id}`}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                        <ErrorMsg field="cashId" />
                      </div>
                    )}

                    {/* Bank Name — shown when payment mode is NOT Cash */}
                    {formData.paymentMode !== "Cash" &&
                      formData.paymentMode !== "" && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Bank Name <RequiredStar />
                          </label>
                          <div className="relative">
                            <select
                              value={formData.depositTo}
                              onChange={(e) => {
                                setFormData({
                                  ...formData,
                                  depositTo: e.target.value,
                                });
                                if (errors.depositTo)
                                  setErrors((prev) => ({
                                    ...prev,
                                    depositTo: undefined,
                                  }));
                              }}
                              className={`w-full px-4 py-2.5 pr-10 border rounded-lg text-sm text-gray-900 appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white ${errors.depositTo
                                ? "border-red-400"
                                : "border-gray-300"
                                }`}
                            >
                              <option value="">Select Bank</option>
                              {isBank.map((bank) => (
                                <option key={bank.id} value={bank.id}>
                                  {bank.bankName} ({bank.accountNo.slice(-4)})
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                          </div>
                          <ErrorMsg field="depositTo" />
                        </div>
                      )}

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Reference ID
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Reference ID"
                        value={formData.referenceId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            referenceId: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Row 3 — Remarks, Total Pay Amount, Settlement Amount */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Remarks
                      </label>
                      <input
                        type="text"
                        placeholder="Remarks"
                        value={formData.remarks}
                        onChange={(e) =>
                          setFormData({ ...formData, remarks: e.target.value })
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Total Pay Amount <RequiredStar />
                      </label>
                      <input
                        type="text"
                        value={totalPayAmount}
                        onChange={(e) => {
                          setTotalPayAmount(e.target.value);
                          if (errors.totalPayAmount)
                            setErrors((prev) => ({
                              ...prev,
                              totalPayAmount: undefined,
                            }));
                        }}
                        placeholder="Sum of event pay amounts"
                        className={`w-full px-4 py-2.5 border rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.totalPayAmount
                          ? "border-red-400"
                          : "border-gray-300"
                          }`}
                      />
                      <ErrorMsg field="totalPayAmount" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Total Settlement Amount
                      </label>
                      <input
                        type="text"
                        placeholder="Enter Settlement Amount"
                        value={formData.settlementAmount}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            settlementAmount: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Payable summary — display only, not sent on save */}
                  {!editData && formData.partyId && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      {[
                        ["Total Payable", payableSummary?.totalPayable],
                        ["Remaining Payable", payableSummary?.remainingPayable],
                      ].map(([label, amount]) => (
                        <div key={label}>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            {label}
                          </label>
                          <input
                            type="text"
                            readOnly
                            disabled
                            value={formatAmount(amount)}
                            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Is OPB — hidden when account type is Purchase */}
                  {!isPurchase && (
                    <div className="flex items-center gap-3 mb-4 justify-between">
                      <span className="text-sm font-medium text-gray-700">
                        Is OPB
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsOpb((prev) => !prev)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${isOpb ? "bg-blue-600" : "bg-gray-300"
                          }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${isOpb ? "translate-x-6" : "translate-x-1"
                            }`}
                        />
                      </button>
                    </div>
                  )}

                  {/* Auto Adjust — hidden when isOpb or noEvents */}
                  {!isOpb && !noEvents && (
                    <div className="flex items-center gap-3 mb-4 justify-between">
                      <div>
                        <span className="text-sm font-medium text-gray-700">
                          Auto Adjust
                        </span>
                        <p className="text-xs text-gray-400">
                          Automatically adjust Total Pay Amount across pending events / purchase orders
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAutoAdjust}
                        disabled={!formData.partyId || eventData.length === 0}
                        className="px-3.5 py-1.5 rounded-md text-sm font-medium bg-primary text-white hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                      >
                        Auto Adjust
                      </button>
                    </div>
                  )}

                  {/* Event Rows — hidden when isOpb or noEvents */}
                  {!isOpb && !noEvents && (
                    <div className="mb-4">
                      <div className="overflow-x-auto p-1 -m-1">
                        <div className="min-w-[640px]">
                          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1.3fr] gap-3 items-end mb-2">
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                              Event Name
                            </span>
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                              Actual Amount
                            </span>
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                              Pay Amount
                            </span>
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                              Remaining Amount
                            </span>
                            <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
                              Settlement Amount
                            </span>
                          </div>

                          <div className="space-y-2">
                            {eventRows.map((row) => {
                              const selectedItem = eventData.find(
                                (e) => Number(e.eventId) === Number(row.eventname),
                              );
                              return (
                                <div
                                  key={row.id}
                                  className="grid grid-cols-[2fr_1fr_1fr_1fr_1.3fr] gap-3 items-start"
                                >
                                  <div>
                                    <Select
                                      showSearch
                                      allowClear
                                      placeholder={
                                        formData.partyId
                                          ? "Select Event"
                                          : "Select Account First"
                                      }
                                      value={row.eventname || undefined}
                                      disabled={!formData.partyId}
                                      onChange={(value) =>
                                        handleEventRowChange(
                                          row.id,
                                          "eventname",
                                          value,
                                        )
                                      }
                                      filterOption={(input, option) =>
                                        option?.label
                                          ?.toLowerCase()
                                          .includes(input.toLowerCase())
                                      }
                                      options={(eventData || []).map((event) => ({
                                        value: event.eventId,
                                        label: `${event.eventName} (${event.eventDate})${event.isPurchase && event.billno ? ` - ${event.billno}` : ""}`,
                                      }))}
                                      style={{ width: "100%" }}
                                      status={
                                        errors[`eventRow_${row.id}_eventname`]
                                          ? "error"
                                          : ""
                                      }
                                    />
                                  </div>

                                  <input
                                    type="text"
                                    readOnly
                                    disabled
                                    aria-label="Actual Amount"
                                    value={formatAmount(selectedItem?.actualAmount)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                                  />

                                  <div>
                                    <input
                                      type="text"
                                      placeholder="Pay Amount"
                                      value={row.payAmount}
                                      onChange={(e) =>
                                        handleEventRowChange(
                                          row.id,
                                          "payAmount",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2.5 border rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                  </div>

                                  <input
                                    type="text"
                                    readOnly
                                    disabled
                                    aria-label="Remaining Amount"
                                    value={formatAmount(selectedItem?.remaingAmnt)}
                                    className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                                  />

                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      placeholder="Settlement Amount"
                                      value={row.settlementAmount}
                                      onChange={(e) =>
                                        handleEventRowChange(
                                          row.id,
                                          "settlementAmount",
                                          e.target.value,
                                        )
                                      }
                                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                    {eventRows.length > 1 ? (
                                      <button
                                        type="button"
                                        onClick={() => removeEventRow(row.id)}
                                        className="w-8 h-8 flex items-center justify-center rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    ) : (
                                      <div className="w-8 h-8" />
                                    )}
                                  </div>

                                  {(() => {
                                    if (!selectedItem?.isPurchase) return null;
                                    const formatDmy = (val) => {
                                      if (!val) return "-";
                                      const s = String(val).trim().split(" ")[0].split("T")[0];
                                      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
                                        const [y, m, d] = s.split("-");
                                        return `${d}/${m}/${y}`;
                                      }
                                      return s;
                                    };
                                    return (
                                      <div className="col-span-full grid grid-cols-3 gap-3 mt-1 mb-1">
                                        <div>
                                          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                            Due Date
                                          </label>
                                          <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={formatDmy(selectedItem.dueDate)}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                            Voucher
                                          </label>
                                          <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={selectedItem.voucher || "-"}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                                          />
                                        </div>
                                        <div>
                                          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wide mb-1">
                                            Bill No.
                                          </label>
                                          <input
                                            type="text"
                                            readOnly
                                            disabled
                                            value={selectedItem.billno || "-"}
                                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-gray-100 text-gray-600 cursor-not-allowed"
                                          />
                                        </div>
                                      </div>
                                    );
                                  })()}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={addEventRow}
                        disabled={!formData.partyId}
                        className="p-2 rounded-md mt-3 flex items-center gap-1.5 text-sm text-white bg-primary font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Add Event
                      </button>
                    </div>
                  )}

                  {/* Save Button */}
                  <div className="flex justify-end mt-4">
                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={isSaving}
                      className="px-4 sm:px-6 py-2.5 rounded-lg font-medium text-sm flex items-center gap-2 transition-opacity bg-primary text-white disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      <Save className="w-4 h-4" />
                      {isSaving ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>

                {/* Payment Information Table */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <h3 className="text-base font-semibold text-gray-900">
                      Payment Information
                    </h3>
                  </div>

                  <div className="border border-gray-200 rounded-lg overflow-hidden overflow-x-auto">
                    <table className="w-full min-w-[600px]">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                            Voucher No
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                            Date
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                            Total Amount
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">
                            Settlement Amount
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">
                            Payment Mode
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-semibold text-gray-700">
                            Bank / Cash
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {isVendor.length > 0 ? (
                          isVendor.map((item) => {
                            const isBankMissing = !item.bankName || item.bankName === "-";
                            const bankOrCash = isBankMissing
                              ? (item.cashName?.trim() || "-")
                              : item.bankName;

                            return (
                              <tr key={item.id} className="border-b border-gray-200 last:border-0">
                                <td className="px-4 py-3.5 text-sm text-gray-900">
                                  {item.invoiceCode}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-900">
                                  {item.date}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-900 text-center">
                                  {item.payAmount}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-red-600 text-center font-medium">
                                  {item.settlementAmount}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-900 text-center font-medium">
                                  {item.payMode}
                                </td>
                                <td className="px-4 py-3.5 text-sm text-gray-900 text-center font-medium">
                                  {bankOrCash}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-6 text-center text-sm text-gray-400"
                            >
                              No payment records found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      )}



      <AddVendor
        isModalOpen={isVendorModalOpen}
        setIsModalOpen={setIsVendorModalOpen}
        selectedCustomer={null}
        refreshData={() => {
          fetchpartyname();
        }}
      />

      {/* Add Account Contact modal — accessed via header button */}
      <AddAccountMaster
        open={isAccountMasterModalOpen}
        onClose={() => setIsAccountMasterModalOpen(false)}
        editData={null}
        onSave={() => {
          setIsAccountMasterModalOpen(false);
          fetchpartyname();
        }}
      />
    </AnimatePresence>
  );
};

export default CreateBankPayment;
