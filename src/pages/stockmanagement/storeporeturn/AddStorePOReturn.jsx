import { Fragment, useState, useEffect } from "react";
import {
  ArrowLeft,
  Save,
  Package,
  FileText,
  Hash,
  Calendar,
  Tag,
  AlignLeft,
  Trash2,
  ShoppingCart,
  Plus,
  User,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Select, Switch } from "antd";
import { useNavigate, useLocation } from "react-router";
import {
  GetAllStoreIssueReturnPOCode,
  GetIssueDetailbyPOCode,
  GetDatewiseStoreIssueData,
  AddStoreIssueReturn,
  AddDatewiseStoreIssueReturn,
  addOrUpdateBatchWisestoreissue,
  addOrUpdateKitchenWisestoreissue,
  GetSIRById,
  GetStockTypeByUserId,
  AddLogs,
} from "../../../services/apiServices";
import Swal from "sweetalert2";
import DatePicker from "react-datepicker";
import { FormattedMessage, useIntl } from "react-intl";
import { useModuleAccess } from "../../../hooks/useModuleAccess";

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

const getLogDescription = (status, form, items, isEdit, sirId) => {
  const action = isEdit
    ? "Store Issue Return Updated"
    : "Store Issue Return Saved";
  const party = form.party_name || "-";
  const voucher = form.voucher_no || "-";
  const totalQty = items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
  const itemsPreview =
    items.length > 0
      ? items
        .slice(0, 5)
        .map((i) => `${i.item_name}(x${i.qty})`)
        .join(", ") + (items.length > 5 ? ` +${items.length - 5} more` : "")
      : "N/A";

  switch (status) {
    case "SAVE_SUCCESS":
      return (
        `${action} — Voucher: ${voucher} (ID: ${sirId || 0}) | Party: ${party} | ` +
        `Items: ${items.length} | Total Return Qty: ${totalQty} | Details: ${itemsPreview} | ` +
        `Updated By: ${getUserEmail() || "Unknown User"}`
      );
    case "SAVE_ERROR":
      return (
        `${action} FAILED — Voucher: ${voucher} | Party: ${party} | ` +
        `Attempted By: ${getUserEmail() || "Unknown User"}`
      );
    default:
      return `${action} performed`;
  }
};

const getEventType = (status, isEdit) => {
  const prefix = isEdit ? "StoreIssueReturn_Edit" : "StoreIssueReturn_Add";
  return status === "SAVE_SUCCESS" ? `${prefix}_Success` : `${prefix}_Error`;
};

// factor = how many base units (gram / ml) in 1 of this unit
const UNIT_TABLE = {
  mg: { group: "w", f: 0.001 },
  milligram: { group: "w", f: 0.001 },
  g: { group: "w", f: 1 },
  gm: { group: "w", f: 1 },
  gram: { group: "w", f: 1 },
  grams: { group: "w", f: 1 },
  kg: { group: "w", f: 1000 },
  kilo: { group: "w", f: 1000 },
  kilogram: { group: "w", f: 1000 },
  quintal: { group: "w", f: 100000 },
  ton: { group: "w", f: 1000000 },
  tonne: { group: "w", f: 1000000 },

  ml: { group: "v", f: 1 },
  millilitre: { group: "v", f: 1 },
  l: { group: "v", f: 1000 },
  ltr: { group: "v", f: 1000 },
  litre: { group: "v", f: 1000 },
  liter: { group: "v", f: 1000 },
};

const normUnit = (u) => UNIT_TABLE[String(u || "").trim().toLowerCase()];

// same unit, missing unit, or incompatible units -> qty unchanged
const convertQty = (qty, fromUnit, toUnit) => {
  const from = normUnit(fromUnit);
  const to = normUnit(toUnit);
  if (!from || !to || from.group !== to.group) return qty;
  return (qty * from.f) / to.f;
};

const sumRowsQty = (rows = [], parentUnit = "") => {
  const total = rows.reduce(
    (s, r) => s + convertQty(parseFloat(r.qty) || 0, r.unit, parentUnit),
    0,
  );
  return total > 0 ? String(Number(total.toFixed(6))) : "";
};

const computeCombinedQty = (item, overrides = {}) => {
  const next = { ...item, ...overrides };
  const batchSum = parseFloat(sumRowsQty(next.detailRows || [], next.unit)) || 0;
  const kitchenSum = parseFloat(sumRowsQty(next.kitchenRows || [], next.unit)) || 0;
  const storeSum =
    parseFloat(
      sumRowsQty(
        (next.storeIssueRows || []).map((r) => ({
          qty: r.returnQty,
          unit: r.unitName || next.unit,
        })),
        next.unit,
      ),
    ) || 0;
  const total = batchSum + kitchenSum + storeSum;
  return total > 0 ? String(Number(total.toFixed(6))) : "";
};

const buildNewItem = (sel) => {
  const hasStoreDetails =
    Array.isArray(sel.storeIssueDetails) && sel.storeIssueDetails.length > 0;
  if (sel.isBatchWise || sel.isKitchenWise || hasStoreDetails) {
    const storeIssueRows = hasStoreDetails
      ? sel.storeIssueDetails.map((si) => ({
        ...si,
        returnQty:
          !sel.isBatchWise && !sel.isKitchenWise ? (si.remainingQty ?? 0) : "",
      }))
      : undefined;
    const baseItem = {
      ...sel,
      ...(sel.isBatchWise ? { detailRows: [] } : {}),
      ...(sel.isKitchenWise ? { kitchenRows: [] } : {}),
      ...(storeIssueRows ? { storeIssueRows } : {}),
    };
    const combinedQty = computeCombinedQty(baseItem);
    return {
      ...baseItem,
      qty: combinedQty,
      total_price: ((parseFloat(combinedQty) || 0) * sel.price_per_unit).toFixed(2),
    };
  }
  return {
    ...sel,
    qty: sel.remainingQty,
    total_price: (sel.remainingQty * sel.price_per_unit).toFixed(2),
  };
};

const AddStorePOReturn = () => {
  const intl = useIntl();
  const location = useLocation();
  const editData = location.state?.editData;
  const isEdit = Boolean(editData);

  const [POCode, setPOCode] = useState([]);
  const [availableItems, setAvailableItems] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [stockTypes, setStockTypes] = useState([]);
  const [loadingPO, setLoadingPO] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isDateWise, setIsDateWise] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loadingDatewise, setLoadingDatewise] = useState(false);
  const [poDate, setPoDate] = useState(null);
  const [expandedItemIndex, setExpandedItemIndex] = useState(null);
  const [batchAddSelection, setBatchAddSelection] = useState({});
  const [kitchenAddSelection, setKitchenAddSelection] = useState({});
  const [form, setForm] = useState({
    voucher_no: "",
    date: null,
    poId: "",
    stock_type_id: "",
    kitchen_type_id: "",
    party_id: "",
    party_name: "",
    event_id: "",
    remark: "",
  });
  const getPODetails = (data) => {
    if (data?.isBatchWise) return data.batchWiseDetails || [];
    if (
      data?.isKitchenWise ||
      (Array.isArray(data?.kitchenDetails) && data.kitchenDetails.length > 0) ||
      (Array.isArray(data?.kitchenWiseDetails) && data.kitchenWiseDetails.length > 0)
    ) {
      return data.kitchenDetails || data.kitchenWiseDetails || [];
    }
    return data?.details || [];
  };

  const getKitchenName = (kitchenId, fallbackName = "") => {
    if (fallbackName) return fallbackName;
    const found = stockTypes.find(
      (st) => String(st.stocktypeid ?? st.stockTypeId ?? st.id) === String(kitchenId),
    );
    return found?.nameEnglish || `Kitchen #${kitchenId}`;
  };
  const navigate = useNavigate();
  const { hasModuleAccess } = useModuleAccess();
  const userId = localStorage.getItem("userId");
  const canAccessbatchwise = hasModuleAccess("BatchWise Purchase");

  const canDateWise = hasModuleAccess("Date-wise Store Issue Return");
  const isBatchWisePO = (po) => {
    if (!po) return false;

    const values = [
      po?.isBatchWise,
      po?.batch,
      po?.batchWise,
      po?.isBatchwise,
      po?.batchwise,
    ];

    return values.some((value) => {
      if (value === null || value === undefined) return false;
      if (typeof value === "string") {
        return value.toLowerCase() === "true" || value === "1";
      }
      return value === true || value === 1;
    });
  };

  const sendLog = async (status, currentItems = [], sirId = 0) => {
    try {
      await AddLogs({
        description: getLogDescription(
          status,
          form,
          currentItems,
          isEdit,
          sirId,
        ),
        eventType: getEventType(status, isEdit),
        id: 0,
        eventId: 0,
        user: getUserEmail(),
      });
    } catch (logErr) {
      console.error("Failed to save log:", logErr);
    }
  };

  // ── Fetch stock types ──
  useEffect(() => {
    GetStockTypeByUserId(JSON.parse(userId), "")
      .then((res) => {
        const data = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : [];
        setStockTypes(data);
      })
      .catch((err) => console.error("Failed to fetch stock types:", err));
  }, []);
  // ── Fetch PO codes ──
  useEffect(() => {
    const fetchPOCode = async () => {
      try {
        setLoadingPO(true);
        const data = await GetAllStoreIssueReturnPOCode(userId);
        const poList = data?.data?.data?.pocodes || [];
        setPOCode(poList);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingPO(false);
      }
    };
    fetchPOCode();
  }, [userId]);

  // ── Fetch edit data ──
  useEffect(() => {
    if (isEdit) fetchEditData(editData.id);
  }, []);

  const mapDetail = (detail) => ({
    rawMaterialId: detail.rawMaterialId,
    item_name: detail.rawMaterialName || "",
    hsc_sac: detail.hsccode || "",
    cgst: detail.cgst ?? 0,
    sgst: detail.sgst ?? 0,
    igst: detail.igst ?? 0,
    totalqty: detail.qty ?? 0,
    qty: detail.returnedQty ?? 0,
    returnedQty: detail.returnedQty ?? 0,
    remainingQty: detail.remainingQty ?? 0,
    maxQty: (detail.returnedQty ?? 0),
    unit: detail.unitName || "",
    unitId: detail.unitId ?? 0,
    price_per_unit: detail.price ?? 0,
    total_price: ((detail.returnedQty ?? 0) * (detail.price ?? 0)).toFixed(2),
  });

  const fetchEditData = async (id) => {
    try {
      setLoading(true);
      const res = await GetSIRById(id);
      const raw = res?.data?.data;
      const data = Array.isArray(raw)
        ? raw.find((r) => Number(r.id) === Number(id))
        : raw;
      if (!data) return;

      setForm({
        voucher_no: data.voucher || data.sircode || "",
        date: data.returndate
          ? (() => {
            if (data.returndate.includes("/")) {
              const [day, month, year] = data.returndate.split("/");
              return new Date(`${year}-${month}-${day}T00:00:00`);
            }
            return new Date(data.returndate + "T00:00:00");
          })()
          : null,
        poId: data.storeIssueId || "",
        stock_type_id: data.stockTypeId || "",
        kitchen_type_id: data.kitchenTypeId || "",
        party_id: data.partyId || "",
        party_name: data.partyName || "",
        event_id: data.eventId || "",
        remark: data.remarks || "",
      });

      const batchSource = data.batchDetails ?? data.batchWiseDetails ?? [];
      const isBatch = !!data.isBatchWise || batchSource.length > 0;
      const kitchenSource = data.kitchenDetails ?? data.kitchenWiseDetails ?? [];
      const isKitchen =
        !isBatch && (!!data.isKitchenWise || kitchenSource.length > 0);
      const issuedDetails = isBatch
        ? batchSource
        : isKitchen && kitchenSource.length > 0
          ? kitchenSource
          : (data.details ?? []);

      const returnedItems = issuedDetails.map((detail) => {
        const batchList = detail.batchList || [];
        const kitchenList = detail.kitchenList || [];

        let detailRows = [];
        if (isBatch) {
          const withReturn = batchList.filter((b) => Number(b.returnedQty) > 0);
          if (withReturn.length > 0) {
            detailRows = withReturn.map((b) => ({
              batchNo: b.batchNo || "",
              date: b.expiryDate || "",
              qty: String(b.returnedQty),
              availableQty: Number(b.availableQty ?? 0),
              maxQty: Number(b.returnedQty || 0),
              unit: b.unitName || detail.unitName || "",
              unitId: b.unitId ?? detail.unitId ?? 0,
            }));
          } else if (batchList.length === 1 && Number(detail.returnedQty) > 0) {
            // only one batch, so the whole returned qty belongs to it
            const b = batchList[0];
            detailRows = [
              {
                batchNo: b.batchNo || "",
                date: b.expiryDate || "",
                qty: String(detail.returnedQty),
                availableQty: Number(b.availableQty ?? b.remainingQty ?? detail.remainingQty ?? 0),
                maxQty: Number(b.remainingQty ?? b.availableQty ?? detail.remainingQty ?? 0),
                unit: b.unitName || detail.unitName || "",
              },
            ];
          }
        }

        let kitchenRows = [];
        if (isKitchen && kitchenList.length > 0) {
          const withReturn = kitchenList.filter(
            (k) => Number(k.returnedQty ?? k.qty) > 0,
          );
          kitchenRows = withReturn.map((k) => {
            const kId = k.kitchenId ?? k.kitchenTypeId;
            return {
              kitchenId: kId,
              kitchenName: k.kitchenName || k.kitchenTypeName || "",
              qty: String(k.returnedQty ?? k.qty ?? ""),
              issuedQty: Number(k.qty ?? detail.qty ?? 0),
              unit: k.unitName || detail.unitName || "",
              unitId: k.unitId ?? detail.unitId ?? 0,
            };
          });
        }

        return {
          rawMaterialId: detail.rawMaterialId,
          item_name: detail.rawMaterialName || "",
          hsc_sac: "",
          cgst: 0,
          sgst: 0,
          igst: 0,
          totalqty: detail.qty ?? 0,
          qty: isBatch
            ? sumRowsQty(detailRows, detail.unitName || "")
            : isKitchen && kitchenRows.length > 0
              ? sumRowsQty(kitchenRows, detail.unitName || "")
              : (detail.returnedQty ?? detail.qty ?? 0),
          returnedQty: detail.returnedQty ?? 0,
          remainingQty: detail.remainingQty ?? 0,
          maxQty: (detail.returnedQty ?? 0),
          unit: detail.unitName || "",
          unitId: detail.unitId ?? 0,
          price_per_unit: 0,
          total_price: "0.00",
          isBatchWise: isBatch,
          batchList,
          detailRows,
          isKitchenWise: isKitchen,
          kitchenList,
          kitchenRows,
        };
      });
      setItems(returnedItems);

      const poCode = data.storeIssuePocode || data.pocode || data.voucher;
      if (poCode) {
        const poRes = await GetIssueDetailbyPOCode(poCode, userId);
        const poData = poRes?.data?.data;
        const poDetails = getPODetails(poData);
        const poIsKitchen =
          !poData?.isBatchWise &&
          (!!poData?.isKitchenWise ||
            (Array.isArray(poData?.kitchenDetails) && poData.kitchenDetails.length > 0) ||
            (Array.isArray(poData?.kitchenWiseDetails) && poData.kitchenWiseDetails.length > 0));

        if (poDetails.length > 0) {
          const allPOItems = poDetails.map((detail) => ({
            rawMaterialId: detail.rawMaterialId,
            item_name: detail.rawMaterialName || "",
            hsc_sac: "",
            cgst: 0,
            sgst: 0,
            igst: 0,
            totalqty: detail.qty ?? 0,
            qty: detail.remainingQty ?? 0,
            returnedQty: detail.returnedQty ?? 0,
            remainingQty: detail.remainingQty ?? 0,
            maxQty: (detail.returnedQty ?? 0),
            unit: detail.unitName || "",
            unitId: detail.unitId ?? 0,
            price_per_unit: 0,
            total_price: "0.00",
            isBatchWise: !!poData.isBatchWise,
            batchList: detail.batchList || [],
            isKitchenWise: poIsKitchen,
            kitchenList: detail.kitchenList || [],
          }));
          setAvailableItems(allPOItems);

          // give edit items the full batch / kitchen list from the PO
          setItems((prev) =>
            prev.map((it) => {
              const po = allPOItems.find(
                (p) => p.rawMaterialId === it.rawMaterialId,
              );
              if (it.isBatchWise) {
                const merged = [...(po?.batchList || [])];
                (it.batchList || []).forEach((b) => {
                  if (!merged.some((m) => m.batchNo === b.batchNo))
                    merged.push(b);
                });
                return {
                  ...it,
                  batchList: merged,
                  detailRows: it.detailRows || [],
                };
              }
              if (it.isKitchenWise || po?.isKitchenWise) {
                const mergedKitchens = [...(po?.kitchenList || [])];
                (it.kitchenList || []).forEach((k) => {
                  const kId = k.kitchenId ?? k.kitchenTypeId;
                  if (!mergedKitchens.some((m) => String(m.kitchenId ?? m.kitchenTypeId) === String(kId)))
                    mergedKitchens.push(k);
                });
                let nextKitchenRows = it.kitchenRows || [];
                if (
                  nextKitchenRows.length === 0 &&
                  mergedKitchens.length === 1 &&
                  Number(it.returnedQty || it.qty) > 0
                ) {
                  const k = mergedKitchens[0];
                  nextKitchenRows = [
                    {
                      kitchenId: k.kitchenId ?? k.kitchenTypeId,
                      kitchenName: k.kitchenName || k.kitchenTypeName || "",
                      qty: String(it.returnedQty || it.qty),
                      issuedQty: Number(k.qty ?? it.totalqty ?? 0),
                      unit: k.unitName || it.unit || "",
                      unitId: k.unitId ?? it.unitId ?? 0,
                    },
                  ];
                }
                return {
                  ...it,
                  isKitchenWise: true,
                  kitchenList: mergedKitchens,
                  kitchenRows: nextKitchenRows,
                };
              }
              return it;
            }),
          );
        }
      }
    } catch (error) {
      console.error("fetchEditData error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDateWiseToggle = (checked) => {
    setIsDateWise(checked);
    setStartDate(null);
    setEndDate(null);
    setAvailableItems([]);
    setItems([]);
    setSelectedItems([]);
    setPoDate(null);
    setForm({
      voucher_no: "",
      date: null,
      poId: "",
      stock_type_id: "",
      kitchen_type_id: "",
      party_id: "",
      party_name: "",
      event_id: "",
      remark: "",
    });
  };

  useEffect(() => {
    if (!isDateWise || !startDate || !endDate || !userId) {
      if (isDateWise) {
        setAvailableItems([]);
        setItems([]);
        setSelectedItems([]);
      }
      return;
    }

    let cancelled = false;
    const fetchDatewise = async () => {
      try {
        setLoadingDatewise(true);
        const res = await GetDatewiseStoreIssueData(
          formatDate(startDate),
          formatDate(endDate),
          userId,
        );
        if (cancelled) return;
        const resData = res?.data?.data;
        if (!resData) {
          setAvailableItems([]);
          return;
        }

        const list = Array.isArray(resData)
          ? resData
          : getPODetails(resData);

        const mapped = list.map((entry) => {
          const hasBatch =
            Array.isArray(entry.batchWiseDetails) &&
            entry.batchWiseDetails.length > 0;
          const hasKitchen =
            Array.isArray(entry.kitchenWiseDetails) &&
            entry.kitchenWiseDetails.length > 0;
          const firstStoreIssue = Array.isArray(entry.storeIssueDetails)
            ? entry.storeIssueDetails[0]
            : null;
          const rem = entry.totalRemainingQty ?? entry.remainingQty ?? entry.qty ?? 0;
          const total = entry.totalQty ?? entry.qty ?? 0;
          const returned = entry.totalReturnedQty ?? entry.returnedQty ?? 0;
          const price = firstStoreIssue?.rate ?? entry.rate ?? entry.price ?? 0;

          return {
            rawMaterialId: entry.rawMaterialId,
            item_name: entry.rawMaterialName || "",
            hsc_sac: entry.hsccode || "",
            cgst: entry.cgst ?? 0,
            sgst: entry.sgst ?? 0,
            igst: entry.igst ?? 0,
            totalqty: total,
            qty: rem,
            returnedQty: returned,
            remainingQty: rem,
            maxQty: rem,
            unit: entry.unitName || "",
            unitId: entry.unitId ?? 0,
            price_per_unit: price,
            total_price: (rem * price).toFixed(2),
            isBatchWise: hasBatch,
            batchList: hasBatch ? entry.batchWiseDetails : [],
            isKitchenWise: hasKitchen,
            kitchenList: hasKitchen ? entry.kitchenWiseDetails : [],
            storeIssueDetails: entry.storeIssueDetails || [],
          };
        });

        setAvailableItems(mapped.filter((item) => item.remainingQty > 0));
        setItems([]);
        setSelectedItems([]);
        setForm((prev) => ({
          ...prev,
          date: prev.date || endDate || new Date(),
        }));
      } catch (err) {
        if (!cancelled) {
          console.error("GetDatewiseStoreIssueData error:", err);
          setAvailableItems([]);
        }
      } finally {
        if (!cancelled) setLoadingDatewise(false);
      }
    };

    fetchDatewise();
    return () => {
      cancelled = true;
    };
  }, [isDateWise, startDate, endDate, userId]);

  const handlePOSelect = async (pocode) => {
    if (!pocode) {
      setAvailableItems([]);
      setItems([]);
      setSelectedItems([]);
      setForm((prev) => ({
        ...prev,
        voucher_no: "",
        poId: "",
        stock_type_id: "",
        remark: "",
        date: null,
        event_id: "",
      }));
      setPoDate(null);
      return;
    }

    try {
      const res = await GetIssueDetailbyPOCode(pocode, userId);
      const data = res?.data?.data;
      if (!data) return;

      const parsedPoDate = data.podate
        ? (() => {
          const [day, month, year] = data.podate.split("/");
          return new Date(`${year}-${month}-${day}T00:00:00`);
        })()
        : null;

      setPoDate(parsedPoDate);

      setForm((prev) => ({
        ...prev,
        voucher_no: data.pocode || pocode,
        poId: data.id,
        stock_type_id: data.stockTypeId || "",
        kitchen_type_id: data.kitchenTypeId || "",
        party_id: data.partyId || "",
        party_name: data.partyName || "",
        event_id: data.eventId || "",
        remark: data.remarks || "",
        date: parsedPoDate,
      }));

      const isKitchen =
        !data.isBatchWise &&
        (!!data.isKitchenWise ||
          (Array.isArray(data.kitchenDetails) && data.kitchenDetails.length > 0) ||
          (Array.isArray(data.kitchenWiseDetails) && data.kitchenWiseDetails.length > 0));

      const mapped = getPODetails(data).map((detail) => ({
        rawMaterialId: detail.rawMaterialId,
        item_name: detail.rawMaterialName || "",
        hsc_sac: detail.hsccode || "",
        cgst: detail.cgst ?? 0,
        sgst: detail.sgst ?? 0,
        igst: detail.igst ?? 0,
        totalqty: detail.qty ?? 0,
        qty: detail.remainingQty ?? 0,
        returnedQty: detail.returnedQty ?? 0,
        remainingQty: detail.remainingQty ?? 0,
        maxQty: detail.remainingQty ?? 0,
        unit: detail.unitName || "",
        unitId: detail.unitId ?? 0,
        price_per_unit: detail.price ?? 0,
        total_price: ((detail.remainingQty ?? 0) * (detail.price ?? 0)).toFixed(
          2,
        ),
        isBatchWise: !!data.isBatchWise,
        batchList: detail.batchList || [],
        isKitchenWise: isKitchen,
        kitchenList: detail.kitchenList || [],
      }));
      console.log("mapped:", mapped);
      const filtered = mapped.filter((item) => item.remainingQty > 0);
      console.log("filtered:", filtered);
      setAvailableItems(filtered);
      setItems([]);
      setSelectedItems([]);
    } catch (error) {
      console.log("handlePOSelect error:", error);
    }
  };

  // ── Add selected items to table ──
  const handleAddItems = () => {
    if (selectedItems.length === 0) return;

    const newItems = selectedItems
      .filter(
        (sel) => !items.some((i) => i.rawMaterialId === sel.rawMaterialId),
      )
      .map(buildNewItem);

    if (newItems.length === 0) {
      Swal.fire({
        icon: "info",
        title: "Already Added",
        text: "All selected items are already in the table.",
        timer: 1500,
        showConfirmButton: false,
      });
      return;
    }

    setItems((prev) => [...prev, ...newItems]);
    setSelectedItems([]);
  };

  const handleQtyChange = (index, value) => {
    const item = items[index];

    if (!/^\d*\.?\d*$/.test(value)) return;

    if (value === "") {
      setItems((prev) =>
        prev.map((it, i) => (i === index ? { ...it, qty: "" } : it)),
      );
      return;
    }

    // ✅ Allow trailing dot while user is still typing "0." → "0.5"
    if (value.endsWith(".")) {
      setItems((prev) =>
        prev.map((it, i) => (i === index ? { ...it, qty: value } : it)),
      );
      return;
    }

    const parsed = parseFloat(value);

    if (isNaN(parsed) || parsed < 0) return;

    if (parsed > item.maxQty) {
      Swal.fire({
        icon: "warning",
        title: "Quantity Exceeded",
        text: `Max allowed qty is ${item.maxQty}`,
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    setItems((prev) =>
      prev.map((it, i) =>
        i === index
          ? {
            ...it,
            qty: value,
            total_price: (parsed * it.price_per_unit).toFixed(2),
          }
          : it,
      ),
    );
  };
  // ── Delete item ──
  const handleDeleteItem = (index) => {
    const removed = items[index];
    setItems((prev) => prev.filter((_, i) => i !== index));
    setSelectedItems((prev) =>
      prev.filter((i) => i.rawMaterialId !== removed.rawMaterialId),
    );
  };
  const addBatchRows = (index, batchNos = []) => {
    if (!Array.isArray(batchNos) || batchNos.length === 0) return;
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== index) return it;
        const rows = it.detailRows || [];
        const already = new Set(rows.map((r) => r.batchNo));
        const newRows = batchNos
          .filter((no) => !already.has(no))
          .map((no) => {
            const src =
              (it.batchList || []).find((b) => b.batchNo === no) || {};
            return {
              batchNo: no,
              date: src.expiryDate || "",
              qty: "",
              availableQty: Number(src.availableQty ?? src.qty) || 0,
              maxQty: Number(src.availableQty ?? src.qty) || 0,
              unit: src.unitName || it.unit || "",
              unitId: src.unitId ?? it.unitId ?? 0,
              storeIssueDetailId:
                src.storeIssueDetailId ??
                it.storeIssueDetails?.[0]?.storeIssueDetailId ??
                0,
              storeIssueId:
                src.storeIssueId ??
                it.storeIssueDetails?.[0]?.storeIssueId ??
                0,
            };
          });
        const next = [...rows, ...newRows];
        return {
          ...it,
          detailRows: next,
          qty: computeCombinedQty(it, { detailRows: next }),
        };
      }),
    );
    setBatchAddSelection((p) => ({ ...p, [index]: [] }));
  };

  const updateBatchRowQty = (itemIdx, rowIdx, value) => {
    if (!/^\d*\.?\d*$/.test(value)) return;

    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const rows = it.detailRows.map((r, idx) =>
          idx === rowIdx ? { ...r, qty: value } : r,
        );
        return {
          ...it,
          detailRows: rows,
          qty: computeCombinedQty(it, { detailRows: rows }),
        };
      }),
    );
  };

  const removeBatchRow = (itemIdx, rowIdx) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const rows = it.detailRows.filter((_, idx) => idx !== rowIdx);
        return {
          ...it,
          detailRows: rows,
          qty: computeCombinedQty(it, { detailRows: rows }),
        };
      }),
    );
  };

  const updateStoreIssueRowQty = (itemIdx, rowIdx, value) => {
    if (!/^\d*\.?\d*$/.test(value)) return;
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const rows = it.storeIssueRows || [];
        const target = rows[rowIdx];
        const maxAllowed = Number(target?.remainingQty ?? target?.qty ?? 0);
        if (value !== "" && parseFloat(value) > maxAllowed) {
          Swal.fire({
            icon: "warning",
            title: "Quantity Exceeded",
            text: `Return qty cannot exceed remaining qty (${maxAllowed}).`,
            timer: 2000,
            showConfirmButton: false,
          });
          return it;
        }
        const nextRows = rows.map((r, idx) =>
          idx === rowIdx ? { ...r, returnQty: value } : r,
        );
        const totalQty = computeCombinedQty(it, { storeIssueRows: nextRows });
        return {
          ...it,
          storeIssueRows: nextRows,
          qty: totalQty || 0,
          total_price: ((parseFloat(totalQty) || 0) * it.price_per_unit).toFixed(2),
        };
      }),
    );
  };

  const addKitchenRows = (index, kitchenIds = []) => {
    if (!Array.isArray(kitchenIds) || kitchenIds.length === 0) return;
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== index) return it;
        const rows = it.kitchenRows || [];
        const already = new Set(rows.map((r) => String(r.kitchenId)));
        const newRows = kitchenIds
          .filter((kid) => !already.has(String(kid)))
          .map((kid) => {
            const src =
              (it.kitchenList || []).find(
                (k) => String(k.kitchenId ?? k.kitchenTypeId) === String(kid),
              ) || {};
            return {
              kitchenId: kid,
              kitchenName: getKitchenName(kid, src.kitchenName || src.kitchenTypeName),
              qty: "",
              issuedQty: Number(src.qty) || 0,
              unit: src.unitName || it.unit || "",
              unitId: src.unitId ?? it.unitId ?? 0,
              storeIssueDetailId:
                src.storeIssueDetailId ??
                it.storeIssueDetails?.[0]?.storeIssueDetailId ??
                0,
              storeIssueId:
                src.storeIssueId ??
                it.storeIssueDetails?.[0]?.storeIssueId ??
                0,
            };
          });
        const next = [...rows, ...newRows];
        return {
          ...it,
          kitchenRows: next,
          qty: computeCombinedQty(it, { kitchenRows: next }),
        };
      }),
    );
    setKitchenAddSelection((p) => ({ ...p, [index]: [] }));
  };

  const updateKitchenRowQty = (itemIdx, rowIdx, value) => {
    if (!/^\d*\.?\d*$/.test(value)) return;
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const target = (it.kitchenRows || [])[rowIdx];
        const num = parseFloat(value);
        if (target?.issuedQty > 0 && !isNaN(num) && num > Number(target.issuedQty)) {
          Swal.fire({
            icon: "warning",
            title: "Quantity Exceeded",
            text: `Return qty cannot exceed issued qty (${target.issuedQty}) for ${target.kitchenName}.`,
            timer: 2000,
            showConfirmButton: false,
          });
          return it;
        }
        const rows = (it.kitchenRows || []).map((r, idx) =>
          idx === rowIdx ? { ...r, qty: value } : r,
        );
        return {
          ...it,
          kitchenRows: rows,
          qty: computeCombinedQty(it, { kitchenRows: rows }),
        };
      }),
    );
  };

  const removeKitchenRow = (itemIdx, rowIdx) => {
    setItems((prev) =>
      prev.map((it, i) => {
        if (i !== itemIdx) return it;
        const rows = (it.kitchenRows || []).filter((_, idx) => idx !== rowIdx);
        return {
          ...it,
          kitchenRows: rows,
          qty: computeCombinedQty(it, { kitchenRows: rows }),
        };
      }),
    );
  };
  const formatDate = (date) => {
    if (!date) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    return `${day}/${month}/${date.getFullYear()}`;
  };

  // ── Save ──
  const handleSave = async () => {
    if (!isDateWise && !form.poId) {
      Swal.fire({
        icon: "warning",
        title: "Missing PO",
        text: "Please select a voucher/PO code.",
      });
      return;
    }
    if (items.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "No Items",
        text: "Please add at least one item.",
      });
      return;
    }

    if (isDateWise) {
      const emptyItem = items.find((item) => {
        const hasBatchQty = (item.detailRows || []).some(
          (r) => r.batchNo && Number(r.qty || 0) > 0,
        );
        const hasKitchenQty = (item.kitchenRows || []).some(
          (r) => r.kitchenId != null && Number(r.qty || 0) > 0,
        );
        const hasStoreQty = (item.storeIssueRows || []).some(
          (r) => Number(r.returnQty || 0) > 0,
        );
        return !hasBatchQty && !hasKitchenQty && !hasStoreQty && !(Number(item.qty || 0) > 0);
      });
      if (emptyItem) {
        Swal.fire({
          icon: "warning",
          title: "Quantity Required",
          text: `Enter at least one return quantity for "${emptyItem.item_name}".`,
        });
        return;
      }
    }

    const shouldUseBatchSave =
      !isDateWise &&
      canAccessbatchwise &&
      (Array.isArray(items)
        ? items.some((item) => Boolean(item.isBatchWise))
        : false);

    if (shouldUseBatchSave) {
      const invalidBatchItem = items.find(
        (item) =>
          Boolean(item.isBatchWise) &&
          !(item.detailRows || []).some(
            (row) => row.batchNo && Number(row.qty || 0) > 0,
          ),
      );

      if (invalidBatchItem) {
        Swal.fire({
          icon: "warning",
          title: "Batch Qty Required",
          text: `Add at least one batch quantity for "${invalidBatchItem.item_name}".`,
        });
        return;
      }
    }

    const shouldUseKitchenSave =
      !isDateWise && !shouldUseBatchSave && items.some((item) => Boolean(item.isKitchenWise));

    if (shouldUseKitchenSave) {
      const invalidKitchenItem = items.find(
        (item) =>
          Boolean(item.isKitchenWise) &&
          !(item.kitchenRows || []).some(
            (row) => row.kitchenId != null && Number(row.qty || 0) > 0,
          ),
      );
      if (invalidKitchenItem) {
        Swal.fire({
          icon: "warning",
          title: "Kitchen Qty Required",
          text: `Add at least one kitchen quantity for "${invalidKitchenItem.item_name}".`,
        });
        return;
      }
    }



    try {
      const details = items.map((item) => ({
        rawMaterialId: item.rawMaterialId || 0,
        hsccode: item.hsc_sac || "",
        cgst: Number(item.cgst) || 0,
        sgst: Number(item.sgst) || 0,
        igst: Number(item.igst) || 0,
        qty: Number(item.qty) || 0,
        price: Number(item.price_per_unit) || 0,
        othercharge: 0,
        total: Number(item.total_price) || 0,
      }));

      const batchPayload = {
        id: isEdit ? Number(editData.id) : 0,
        storeIssueId: form.poId || 0,
        stockTypeId: Number(form.stock_type_id) || null,
        kitchenTypeId: Number(form.kitchen_type_id) || null,   // add if the batch API also takes it
        voucher: form.voucher_no || "",
        invoicetype: "",
        partyId: form.party_id || null,
        eventId: form.event_id || null,
        remarks: form.remark || "",
        returndate: formatDate(form.date),
        userId: Number(userId),
        details: items
          .filter((item) => Boolean(item.isBatchWise) || isBatchWisePO(item))
          .map((item) => ({
            rawMaterialId: item.rawMaterialId || 0,
            qty: Number(item.qty) || 0,
            unitId: Number(item.unitId) || 0,
            batchList: (item.detailRows || [])
              .filter((row) => row.batchNo && Number(row.qty || 0) > 0)
              .map((row) => ({
                batchNo: row.batchNo,
                qty: Number(row.qty || 0),
                unitId: Number(row.unitId ?? item.unitId) || 0,
              })),
          }))
          .filter((item) => item.batchList.length > 0),
      };

      const kitchenPayload = {
        id: isEdit ? Number(editData.id) : 0,
        storeIssueId: form.poId || 0,
        stockTypeId: Number(form.stock_type_id) || null,
        voucher: form.voucher_no || "",
        invoicetype: "",
        partyId: form.party_id || null,
        eventId: form.event_id || null,
        remarks: form.remark || "",
        returndate: formatDate(form.date),
        userId: Number(userId),
        details: items
          .filter((item) => Boolean(item.isKitchenWise))
          .map((item) => ({
            rawMaterialId: item.rawMaterialId || 0,
            kitchenList: (item.kitchenRows || [])
              .filter((row) => row.kitchenId != null && Number(row.qty || 0) > 0)
              .map((row) => ({
                kitchenTypeId: Number(row.kitchenId || 0),
                qty: Number(row.qty || 0),
                unitId: Number(row.unitId ?? item.unitId) || 0,
              })),
          }))
          .filter((item) => item.kitchenList.length > 0),
      };

      const payload = {
        id: isEdit ? Number(editData.id) : 0,
        storeIssueId: form.poId || 0,
        stockTypeId: Number(form.stock_type_id) || null,
        kitchenTypeId: Number(form.kitchen_type_id) || null,
        voucher: form.voucher_no || "",
        invoicetype: "",
        partyId: form.party_id || null,
        eventId: form.event_id || null,
        remarks: form.remark || "",
        returndate: formatDate(form.date),
        userId: Number(userId),
        details: items.map((item) => {
          const src = availableItems.find((a) => a.rawMaterialId === item.rawMaterialId);
          return {
            rawMaterialId: item.rawMaterialId || 0,
            unitId: Number(item.unitId ?? src?.unitId) || 0,
            qty: Number(item.qty) || 0,
          };
        }),
      };
      console.log("items before save:", items.map((i) => ({ id: i.rawMaterialId, unitId: i.unitId })));
      console.log("payload:", payload);

      const datewisePayload = {
        rawMaterialDetails: items.map((item) => {
          const batchWiseDetails = item.isBatchWise
            ? (item.detailRows || [])
              .filter((row) => row.batchNo && Number(row.qty || 0) > 0)
              .map((row) => ({
                batchNo: row.batchNo,
                isBatchWise: true,
                isKitchenWise: false,
                qty: Number(row.qty || 0),
                storeIssueDetailId:
                  Number(
                    row.storeIssueDetailId ??
                    item.storeIssueDetails?.[0]?.storeIssueDetailId,
                  ) || 0,
                storeIssueId:
                  Number(
                    row.storeIssueId ??
                    item.storeIssueDetails?.[0]?.storeIssueId,
                  ) || 0,
                unitId: Number(row.unitId ?? item.unitId) || 0,
              }))
            : [];

          const kitchenWiseDetails = item.isKitchenWise
            ? (item.kitchenRows || [])
              .filter(
                (row) => row.kitchenId != null && Number(row.qty || 0) > 0,
              )
              .map((row) => ({
                isBatchWise: false,
                isKitchenWise: true,
                kitchenId: Number(row.kitchenId || 0),
                qty: Number(row.qty || 0),
                storeIssueDetailId:
                  Number(
                    row.storeIssueDetailId ??
                    item.storeIssueDetails?.[0]?.storeIssueDetailId,
                  ) || 0,
                storeIssueId:
                  Number(
                    row.storeIssueId ??
                    item.storeIssueDetails?.[0]?.storeIssueId,
                  ) || 0,
                unitId: Number(row.unitId ?? item.unitId) || 0,
              }))
            : [];

          const storeIssueDetails = (item.storeIssueRows || item.storeIssueDetails || [])
            .filter((row) => Number(row.returnQty ?? row.qty ?? 0) > 0)
            .map((row) => ({
              isBatchWise: Boolean(row.isBatchWise),
              isKitchenWise: Boolean(row.isKitchenWise),
              qty: Number(row.returnQty ?? row.qty ?? 0),
              storeIssueDetailId: Number(row.storeIssueDetailId) || 0,
              storeIssueId: Number(row.storeIssueId) || 0,
              unitId: Number(row.unitId ?? item.unitId) || 0,
            }));

          return {
            batchWiseDetails,
            kitchenWiseDetails,
            rawMaterialId: Number(item.rawMaterialId) || 0,
            storeIssueDetails,
          };
        }),
        returndate: formatDate(form.date),
        userId: Number(userId),
      };

      const response = isDateWise
        ? await AddDatewiseStoreIssueReturn(datewisePayload)
        : shouldUseBatchSave
          ? await addOrUpdateBatchWisestoreissue(batchPayload)
          : shouldUseKitchenSave
            ? await addOrUpdateKitchenWisestoreissue(kitchenPayload)
            : await AddStoreIssueReturn(payload);

      if (response?.data?.success) {
        const savedSirId = isEdit ? editData.id : response?.data?.data?.id || 0;
        await sendLog("SAVE_SUCCESS", items, savedSirId);

        Swal.fire({
          icon: "success",
          title: "Success",
          text: isEdit
            ? "Store Issue Return Updated Successfully"
            : "Store Issue Return Saved Successfully",
          timer: 2000,
          showConfirmButton: false,
        });
        setTimeout(() => navigate("/stock-management/store-po-return"), 2000);
      } else {
        await sendLog("SAVE_ERROR", items, isEdit ? editData.id : 0);

        Swal.fire({
          icon: "error",
          title: "Error",
          text: response?.data?.msg || "Something went wrong",
        });
      }
    } catch (error) {
      console.error("Save Error:", error);

      await sendLog("SAVE_ERROR", items, isEdit ? editData?.id : 0);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save. Please try again.",
      });
    }
  };

  const handleFormChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const totalAmount = items.reduce(
    (sum, item) => sum + parseFloat(item.total_price || 0),
    0,
  );

  const typeOptions = stockTypes.map((t) => ({
    label: t.nameEnglish,
    value: t.stocktypeid ?? t.stockTypeId ?? t.id,
  }));

  const fieldClass =
    "w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all";
  const labelClass =
    "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5";

  if (loading)
    return (
      <div className="flex justify-center items-center min-h-screen text-gray-400 gap-2">
        <i className="ki-filled ki-arrows-circle animate-spin text-2xl"></i>{" "}
        Loading…
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100 p-6 font-sans">
      <div className="mx-auto space-y-5">
        {/* ── Information Card ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-visible">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 rounded-t-2xl overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-green-700">
                <FileText size={17} className="text-white" />
              </div>
              <h2 className="text-green-900 font-bold text-base tracking-tight">
                {isEdit ? (
                  <FormattedMessage
                    id="STORE_RETURN.EDIT"
                    defaultMessage="Edit Store Issue Return"
                  />
                ) : (
                  <FormattedMessage
                    id="STORE_RETURN.ADD"
                    defaultMessage="Add Store Issue Return"
                  />
                )}{" "}
              </h2>
            </div>
            <div className="flex items-center gap-4">
              {!isEdit && canDateWise && (
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <Switch
                    size="small"
                    checked={isDateWise}
                    onChange={handleDateWiseToggle}
                  />
                  Date Wise
                </label>
              )}
              <button
                onClick={() => navigate("/stock-management/store-po-return")}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition-colors shadow-sm"
              >
                <ArrowLeft size={16} />
                <FormattedMessage id="COMMON.BACK" defaultMessage="Back" />
              </button>
            </div>
          </div>

          <div className="p-6 grid grid-cols-3 gap-x-6 gap-y-4">
            {isDateWise ? (
              <>
                <div>
                  <label className={labelClass}>
                    <Calendar size={16} /> Start Date
                  </label>
                  <DatePicker
                    selected={startDate}
                    onChange={(date) => setStartDate(date)}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    maxDate={endDate || undefined}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    <Calendar size={16} /> End Date
                  </label>
                  <DatePicker
                    selected={endDate}
                    onChange={(date) => setEndDate(date)}
                    dateFormat="dd/MM/yyyy"
                    placeholderText="DD/MM/YYYY"
                    minDate={startDate || undefined}
                    className={fieldClass}
                  />
                </div>
              </>
            ) : (
              /* Voucher / PO Code */
              <div>
                <label className={labelClass}>
                  <Hash size={16} /> Voucher / PO Code
                </label>
                <Select
                  showSearch
                  allowClear
                  placeholder="Select PO code"
                  style={{ width: "100%", height: "38px" }}
                  value={form.voucher_no || undefined}
                  onChange={handlePOSelect}
                  disabled={isEdit}
                  loading={loadingPO}
                  filterOption={(input, option) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                  }
                  options={POCode.map((po) => ({
                    value: po.pocode,
                    label: po.pocode,
                    returned: po.returned,
                    isBatchWise: !!po.isBatchWise,
                    isKitchenWise: !!po.isKitchenWise,
                    disabled: po.returned,
                  }))}
                  optionRender={(option) => (
                    <div className="flex items-center justify-between gap-2 w-full py-0.5">
                      <span
                        style={{
                          color: option.data.returned ? "#94a3b8" : "#1e293b",
                          fontWeight: 500,
                          fontSize: "14px",
                          opacity: option.data.returned ? 0.5 : 1,
                        }}
                      >
                        {option.data.label}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {option.data.isKitchenWise && (
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 600,
                              padding: "2px 7px",
                              borderRadius: "999px",
                              whiteSpace: "nowrap",
                              backgroundColor: "#f3e8ff",
                              color: "#7c3aed",
                            }}
                          >
                            Kitchen Wise
                          </span>
                        )}
                        {option.data.isBatchWise && (
                          <span
                            style={{
                              fontSize: "10px",
                              fontWeight: 600,
                              padding: "2px 7px",
                              borderRadius: "999px",
                              whiteSpace: "nowrap",
                              backgroundColor: "#dbeafe",
                              color: "#2563eb",
                            }}
                          >
                            Batch Wise
                          </span>
                        )}
                        {option.data.returned && (
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: "999px",
                              whiteSpace: "nowrap",
                              backgroundColor: "#fee2e2",
                              color: "#ef4444",
                            }}
                          >
                            Already Returned
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                />
                {!isEdit && POCode.length === 0 && !loadingPO && (
                  <p className="text-xs text-gray-400 mt-1">
                    No PO Codes available
                  </p>
                )}
              </div>
            )}

            {/* Return Date */}
            <div>
              <label className={labelClass}>
                <Calendar size={16} /> Return Date
              </label>
              <DatePicker
                selected={form.date}
                onChange={(date) => setForm((prev) => ({ ...prev, date }))}
                dateFormat="dd/MM/yyyy"
                placeholderText={
                  isDateWise || form.voucher_no
                    ? "DD/MM/YYYY"
                    : "Select PO code first…"
                }
                disabled={!isDateWise && !form.voucher_no}
                minDate={poDate || undefined}
                className={`${fieldClass} ${!isDateWise && !form.voucher_no ? "bg-slate-50 cursor-not-allowed" : ""}`}
              />
            </div>

            {/* Stock Type & Party — only for single PO mode */}
            {!isDateWise && (
              <>
                <div>
                  <label className={labelClass}>
                    <Tag size={16} /> Type
                  </label>
                  <Select
                    showSearch
                    allowClear
                    disabled
                    placeholder="Select Type"
                    style={{ width: "100%", height: "38px" }}
                    options={typeOptions}
                    value={form.stock_type_id || undefined}
                    onChange={(value) =>
                      setForm((prev) => ({ ...prev, stock_type_id: value }))
                    }
                    filterOption={(input, option) =>
                      (option?.label ?? "")
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    }
                  />
                </div>

                <div className="col-span-2">
                  <label className={labelClass}>
                    <User size={16} /> Party
                  </label>
                  <input
                    value={form.party_name || ""}
                    disabled
                    placeholder="Auto-filled from PO"
                    className={`${fieldClass} bg-slate-50`}
                  />
                </div>
              </>
            )}

            {/* Remark */}
            <div className="col-span-3">
              <label className={labelClass}>
                <AlignLeft size={16} /> Remark
              </label>
              <input
                name="remark"
                value={form.remark}
                onChange={handleFormChange}
                placeholder="Optional remark..."
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        {/* ── Details Card ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary">
                <ShoppingCart size={17} className="text-white" />
              </div>
              <h2 className="text-blue-900 font-bold text-base tracking-tight">
                Store Issue Return Details
              </h2>
            </div>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-white text-xs font-bold transition-all hover:opacity-90 shadow-sm bg-green-700"
            >
              <Save size={16} /> {isEdit ? "Update" : "Save"}
            </button>
          </div>

          {/* ── Item selector row ── */}
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/60 flex items-end gap-3">
            <div className="flex-1">
              <label className={labelClass}>
                <Package size={14} /> Select Items to Add
              </label>
              <Select
                mode="multiple"
                showSearch
                allowClear
                placeholder={
                  availableItems.length === 0
                    ? isDateWise
                      ? loadingDatewise
                        ? "Loading items…"
                        : "Select start & end date first…"
                      : "Select a PO code first…"
                    : "Search and select items…"
                }
                style={{ width: "100%", minHeight: "38px" }}
                value={selectedItems.map((i) => i.rawMaterialId)}
                disabled={availableItems.length === 0}
                onChange={(vals) => {
                  const found = vals
                    .map((val) =>
                      availableItems.find((i) => i.rawMaterialId === val),
                    )
                    .filter(Boolean);
                  setSelectedItems(found);
                }}
                filterOption={(input, option) =>
                  option?.label?.toLowerCase().includes(input.toLowerCase())
                }
                options={availableItems.map((i) => ({
                  value: i.rawMaterialId,
                  label: i.item_name,
                  remainingQty: i.remainingQty,
                  disabled: items.some(
                    (t) => t.rawMaterialId === i.rawMaterialId,
                  ),
                }))}
                // ── Enter key: confirm selection and trigger Add ──
                onInputKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setTimeout(() => {
                      setSelectedItems((current) => {
                        if (current.length > 0) {
                          const newItems = current
                            .filter(
                              (sel) =>
                                !items.some(
                                  (i) => i.rawMaterialId === sel.rawMaterialId,
                                ),
                            )
                            .map(buildNewItem);

                          if (newItems.length > 0) {
                            setItems((prev) => [...prev, ...newItems]);
                          }
                          return []; // clear selection after adding
                        }
                        return current;
                      });
                    }, 100);
                  }
                }}
                optionRender={(option) => {
                  const isDisabled = option.data.disabled;
                  const remaining = option.data.remainingQty ?? 0;
                  const isSelected = selectedItems.some(
                    (s) => s.rawMaterialId === option.data.value,
                  );
                  return (
                    <div className="flex items-center justify-between w-full py-0.5">
                      <span
                        style={{
                          color: isSelected
                            ? "#ffffff"
                            : isDisabled
                              ? "#94a3b8"
                              : "#1e293b",
                          fontSize: "14px",
                          fontWeight: 500,
                        }}
                      >
                        {option.data.label}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 600,
                          padding: "2px 8px",
                          borderRadius: "999px",
                          marginLeft: "8px",
                          whiteSpace: "nowrap",
                          backgroundColor: isSelected
                            ? "rgba(255,255,255,0.25)"
                            : isDisabled
                              ? "#f1f5f9"
                              : remaining === 0
                                ? "#fee2e2"
                                : remaining <= 3
                                  ? "#ffedd5"
                                  : "#dcfce7",
                          color: isSelected
                            ? "#ffffff"
                            : isDisabled
                              ? "#94a3b8"
                              : remaining === 0
                                ? "#ef4444"
                                : remaining <= 3
                                  ? "#ea580c"
                                  : "#16a34a",
                        }}
                      >
                        {isDisabled
                          ? "Already Added"
                          : `${remaining} remaining`}
                      </span>
                    </div>
                  );
                }}
              />
            </div>
            <button
              onClick={handleAddItems}
              disabled={selectedItems.length === 0}
              className="flex items-center gap-2 px-5 py-2 rounded-xl text-white text-xs font-bold bg-primary transition-all hover:opacity-90 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ height: "38px" }}
            >
              <Plus size={15} /> Add{" "}
              {selectedItems.length > 0 ? `(${selectedItems.length})` : "Items"}
            </button>
          </div>

          {/* ── Table ── */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  {[
                    "#",
                    "Item Name",
                    "Issue Qty",
                    "Returned",
                    "Return Qty",
                    "Unit",
                    "",
                  ].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-14 text-center text-slate-400 text-sm"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Package size={32} className="text-slate-300" />
                        <p className="font-medium">No items added yet.</p>
                        <p className="text-xs text-slate-300">
                          {availableItems.length === 0
                            ? "Select a PO code above to load items."
                            : "Pick an item from the dropdown and click Add Items."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  items.map((item, i) => {
                    const detailRows = item.detailRows || [];
                    return (
                      <Fragment key={item.rawMaterialId}>
                        <tr className="border-b border-slate-50 hover:bg-blue-50/30 transition-colors group">
                          <td className="px-4 py-3 text-slate-400 text-xs">
                            {i + 1}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-800 whitespace-nowrap">
                            {item.item_name}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-orange-50 text-orange-600 whitespace-nowrap">
                              {item.totalqty} Qty
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full bg-orange-50 text-orange-600 whitespace-nowrap">
                              {item.returnedQty} returned
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              inputMode="decimal"
                              readOnly={
                                item.isBatchWise ||
                                item.isKitchenWise ||
                                (isDateWise &&
                                  Array.isArray(item.storeIssueRows) &&
                                  item.storeIssueRows.length > 0)
                              }
                              value={item.qty}
                              onChange={(e) =>
                                handleQtyChange(i, e.target.value)
                              }
                              onBlur={() => {
                                if (
                                  item.isBatchWise ||
                                  item.isKitchenWise ||
                                  (isDateWise &&
                                    Array.isArray(item.storeIssueRows) &&
                                    item.storeIssueRows.length > 0)
                                )
                                  return; // qty comes from sub-rows
                                const parsed = parseFloat(item.qty);
                                if (
                                  item.qty === "" ||
                                  item.qty === "." ||
                                  isNaN(parsed) ||
                                  parsed <= 0
                                ) {
                                  setItems((prev) =>
                                    prev.map((it, idx) =>
                                      idx === i
                                        ? {
                                          ...it,
                                          qty: 1,
                                          total_price: (
                                            1 * it.price_per_unit
                                          ).toFixed(2),
                                        }
                                        : it,
                                    ),
                                  );
                                } else if (String(item.qty).endsWith(".")) {
                                  setItems((prev) =>
                                    prev.map((it, idx) =>
                                      idx === i
                                        ? {
                                          ...it,
                                          qty: parsed,
                                          total_price: (
                                            parsed * it.price_per_unit
                                          ).toFixed(2),
                                        }
                                        : it,
                                    ),
                                  );
                                }
                              }}
                              className={`w-[100px] text-center px-1 py-1 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 ${item.isBatchWise ||
                                item.isKitchenWise ||
                                (isDateWise &&
                                  Array.isArray(item.storeIssueRows) &&
                                  item.storeIssueRows.length > 0)
                                ? "bg-slate-50"
                                : ""
                                }`}
                            />
                          </td>
                          <td className="px-4 py-3 text-slate-500">
                            {item.unit}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-2">
                              {(item.isBatchWise ||
                                item.isKitchenWise ||
                                (item.storeIssueDetails &&
                                  item.storeIssueDetails.length > 0)) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedItemIndex((p) =>
                                        p === i ? null : i,
                                      )
                                    }
                                    className="w-7 h-7 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 flex items-center justify-center"
                                    title={
                                      expandedItemIndex === i
                                        ? "Hide details"
                                        : "View details"
                                    }
                                  >
                                    {expandedItemIndex === i ? (
                                      <ChevronUp size={13} />
                                    ) : (
                                      <ChevronDown size={13} />
                                    )}
                                  </button>
                                )}
                              <button
                                onClick={() => handleDeleteItem(i)}
                                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center transition-colors"
                              >
                                <Trash2 size={13} className="text-red-500" />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {item.isBatchWise && expandedItemIndex === i && (
                          <tr className="bg-blue-50/40">
                            <td colSpan={7} className="px-4 py-4">
                              <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-blue-150 to-blue-50 p-3 shadow-inner">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-700">
                                    Batch Details
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Select
                                      mode="multiple"
                                      showSearch
                                      allowClear
                                      maxTagCount="responsive"
                                      placeholder="Select batches"
                                      value={batchAddSelection[i] || []}
                                      onChange={(vals) =>
                                        setBatchAddSelection((p) => ({
                                          ...p,
                                          [i]: vals,
                                        }))
                                      }
                                      style={{ width: 360 }}
                                      options={(item.batchList || []).map(
                                        (b) => {
                                          const used = detailRows.some(
                                            (r) => r.batchNo === b.batchNo,
                                          );
                                          const text = `${b.batchNo}${b.expiryDate ? ` (${b.expiryDate})` : ""} • Qty: ${b.qty ?? 0}`;
                                          return {
                                            value: b.batchNo,
                                            searchLabel: text,
                                            disabled: used,
                                            label: (
                                              <div className="flex justify-between items-center">
                                                <span
                                                  className={
                                                    used ? "text-gray-400" : ""
                                                  }
                                                >
                                                  {text}
                                                </span>
                                                {used && (
                                                  <span className="text-xs text-green-600 font-semibold">
                                                    Added
                                                  </span>
                                                )}
                                              </div>
                                            ),
                                          };
                                        },
                                      )}
                                      filterOption={(input, option) =>
                                        (option?.searchLabel ?? "")
                                          .toLowerCase()
                                          .includes(input.toLowerCase())
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        addBatchRows(i, batchAddSelection[i])
                                      }
                                      disabled={!batchAddSelection[i]?.length}
                                      className="px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white text-[10px] font-bold uppercase tracking-wide text-blue-700 shadow-sm hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      + Add{" "}
                                      {batchAddSelection[i]?.length > 1
                                        ? `(${batchAddSelection[i].length})`
                                        : "Row"}
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="grid grid-cols-[minmax(0,1fr)_100px_110px_110px_120px_36px] gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700">
                                    <div className="px-2">Batch Number</div>
                                    <div className="px-2">Unit</div>
                                    <div className="px-2">Available</div>
                                    <div className="px-2">Returned</div>
                                    <div className="px-2">Return Qty</div>
                                    <div />
                                  </div>

                                  {detailRows.length === 0 && (
                                    <div className="text-xs text-slate-400 px-2 py-2">
                                      Select batches above and click "+ Add
                                      Row".
                                    </div>
                                  )}

                                  {detailRows.map((row, rowIdx) => {
                                    const src = (item.batchList || []).find((b) => b.batchNo === row.batchNo);
                                    const available = src?.availableQty ?? row.availableQty ?? row.maxQty ?? "—";
                                    const returned = src?.returnedQty ?? row.returnedQty ?? 0;

                                    return (
                                      <div
                                        key={`${i}-${row.batchNo}-${rowIdx}`}
                                        className="grid grid-cols-[minmax(0,1fr)_100px_110px_110px_120px_36px] gap-2 items-center"
                                      >
                                        {/* Batch Number */}
                                        <div className="rounded-xl border border-blue-200 bg-slate-50 px-3 py-2 shadow-sm">
                                          <span className="text-xs font-medium text-slate-700">
                                            {`${row.batchNo}${row.date ? ` (${row.date})` : ""}`}
                                          </span>
                                        </div>

                                        {/* Unit */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 cursor-not-allowed">
                                          <span className="text-xs font-medium text-slate-600">
                                            {row.unit || item.unit || "—"}
                                          </span>
                                        </div>

                                        {/* Available */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 cursor-not-allowed">
                                          <span className="text-xs font-semibold text-slate-600">{available}</span>
                                        </div>

                                        {/* Returned (read-only) */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 cursor-not-allowed">
                                          <span className="text-xs font-semibold text-orange-600">{returned}</span>
                                        </div>

                                        {/* Return Qty (input) */}
                                        {/* <div className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 shadow-sm">
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.qty ?? ""}
                                            onChange={(e) => updateBatchRowQty(i, rowIdx, e.target.value)}
                                            placeholder="Qty"
                                            className="w-full bg-transparent text-xs text-slate-700 focus:outline-none"
                                          />
                                        </div> */}

                                        {/* Delete */}
                                        <button
                                          type="button"
                                          onClick={() => removeBatchRow(i, rowIdx)}
                                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                          title="Delete row"
                                        >
                                          <Trash2 size={13} className="text-red-500" />
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}

                        {item.isKitchenWise && expandedItemIndex === i && (
                          <tr className="bg-blue-50/40">
                            <td colSpan={7} className="px-4 py-4">
                              <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-blue-100/40 to-blue-50 p-3 shadow-inner">
                                <div className="flex items-center justify-between gap-3 mb-3">
                                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-700">
                                    Kitchen Details
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <Select
                                      mode="multiple"
                                      showSearch
                                      allowClear
                                      maxTagCount="responsive"
                                      placeholder="Select kitchens"
                                      value={kitchenAddSelection[i] || []}
                                      onChange={(vals) =>
                                        setKitchenAddSelection((p) => ({
                                          ...p,
                                          [i]: vals,
                                        }))
                                      }
                                      style={{ width: 360 }}
                                      options={(item.kitchenList || []).map((k) => {
                                        const kId = k.kitchenId ?? k.kitchenTypeId;
                                        const used = (item.kitchenRows || []).some(
                                          (r) => String(r.kitchenId) === String(kId),
                                        );
                                        const kName = getKitchenName(
                                          kId,
                                          k.kitchenName || k.kitchenTypeName,
                                        );
                                        const text = `${kName} • Issued: ${k.qty ?? 0} ${k.unitName || item.unit || ""}`;
                                        return {
                                          value: kId,
                                          searchLabel: text,
                                          disabled: used,
                                          label: (
                                            <div className="flex justify-between items-center">
                                              <span className={used ? "text-gray-400" : ""}>
                                                {text}
                                              </span>
                                              {used && (
                                                <span className="text-xs text-green-600 font-semibold">
                                                  Added
                                                </span>
                                              )}
                                            </div>
                                          ),
                                        };
                                      })}
                                      filterOption={(input, option) =>
                                        (option?.searchLabel ?? "")
                                          .toLowerCase()
                                          .includes(input.toLowerCase())
                                      }
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        addKitchenRows(i, kitchenAddSelection[i])
                                      }
                                      disabled={!kitchenAddSelection[i]?.length}
                                      className="px-2.5 py-1.5 rounded-lg border border-blue-300 bg-white text-[10px] font-bold uppercase tracking-wide text-blue-700 shadow-sm hover:bg-blue-100 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                      + Add{" "}
                                      {kitchenAddSelection[i]?.length > 1
                                        ? `(${kitchenAddSelection[i].length})`
                                        : "Row"}
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <div className="grid grid-cols-[minmax(0,1fr)_100px_110px_120px_36px] gap-2 text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700">
                                    <div className="px-2">Kitchen Name</div>
                                    <div className="px-2">Unit</div>
                                    <div className="px-2">Issued</div>
                                    {/* <div className="px-2">Return Qty</div> */}
                                    <div />
                                  </div>

                                  {(item.kitchenRows || []).length === 0 && (
                                    <div className="text-xs text-slate-400 px-2 py-2">
                                      Select kitchens above and click "+ Add Row".
                                    </div>
                                  )}

                                  {(item.kitchenRows || []).map((row, rowIdx) => {
                                    const src = (item.kitchenList || []).find(
                                      (k) => String(k.kitchenId ?? k.kitchenTypeId) === String(row.kitchenId),
                                    );
                                    const issued = src?.qty ?? row.issuedQty ?? "—";
                                    const kName = getKitchenName(
                                      row.kitchenId,
                                      row.kitchenName || src?.kitchenName || src?.kitchenTypeName,
                                    );

                                    return (
                                      <div
                                        key={`${i}-kitchen-${row.kitchenId}-${rowIdx}`}
                                        className="grid grid-cols-[minmax(0,1fr)_100px_110px_120px_36px] gap-2 items-center"
                                      >
                                        <div className="rounded-xl border border-blue-200 bg-slate-50 px-3 py-2 shadow-sm">
                                          <span className="text-xs font-medium text-slate-700">
                                            {kName}
                                          </span>
                                        </div>

                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 cursor-not-allowed">
                                          <span className="text-xs font-medium text-slate-600">
                                            {row.unit || item.unit || "—"}
                                          </span>
                                        </div>

                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 cursor-not-allowed">
                                          <span className="text-xs font-semibold text-slate-600">
                                            {issued}
                                          </span>
                                        </div>

                                        <div className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 shadow-sm">
                                          <input
                                            type="text"
                                            inputMode="decimal"
                                            value={row.qty ?? ""}
                                            onChange={(e) =>
                                              updateKitchenRowQty(i, rowIdx, e.target.value)
                                            }
                                            placeholder="Qty"
                                            className="w-full bg-transparent text-xs text-slate-700 focus:outline-none"
                                          />
                                        </div>

                                        <button
                                          type="button"
                                          onClick={() => removeKitchenRow(i, rowIdx)}
                                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center"
                                          title="Delete row"
                                        >
                                          <Trash2 size={13} className="text-red-500" />
                                        </button>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}

                        {expandedItemIndex === i &&
                          Array.isArray(item.storeIssueDetails) &&
                          item.storeIssueDetails.length > 0 && (
                            <tr className="bg-blue-50/40">
                              <td colSpan={7} className="px-4 py-2.5">
                                <div className="rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-blue-150 to-blue-50 p-3 shadow-inner">
                                  <div className="flex items-center justify-between gap-3 mb-3">
                                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-blue-700">
                                      Store Issue Details
                                    </span>
                                  </div>
                                  <div className="space-y-2">
                                    <div className="grid grid-cols-[1.2fr_0.85fr_1.3fr_1.1fr_0.65fr_0.65fr_0.75fr_0.85fr] gap-2 px-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                                      <span>PO Code</span>
                                      <span>Date</span>
                                      <span>Party / Event</span>
                                      <span>Godown / Kitchen</span>
                                      <span>Unit</span>
                                      <span>Qty</span>
                                      <span>Remaining</span>
                                      <span>Return Qty</span>
                                    </div>
                                    {(item.storeIssueRows || item.storeIssueDetails).map((si, siIdx) => (
                                      <div
                                        key={si.storeIssueDetailId ?? siIdx}
                                        className="grid grid-cols-[1.2fr_0.85fr_1.3fr_1.1fr_0.65fr_0.65fr_0.75fr_0.85fr] gap-2 items-center"
                                      >
                                        <div className="rounded-xl border border-slate-200 bg-white px-3 py-2">
                                          <span className="text-xs font-semibold text-slate-700">
                                            {si.pocode || "—"}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2">
                                          <span className="text-xs font-medium text-slate-600">
                                            {si.podate || "—"}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 truncate">
                                          <span className="text-xs font-medium text-slate-600">
                                            {[si.partyName, si.eventName]
                                              .filter(Boolean)
                                              .join(" - ") || "—"}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 truncate">
                                          <span className="text-xs font-medium text-slate-600">
                                            {[si.stockTypeName, si.kitchenTypeName]
                                              .filter(Boolean)
                                              .join(" / ") || "—"}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2">
                                          <span className="text-xs font-medium text-slate-600">
                                            {si.unitName || item.unit || "—"}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2">
                                          <span className="text-xs font-semibold text-slate-700">
                                            {si.qty ?? 0}
                                          </span>
                                        </div>
                                        <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2">
                                          <span className="text-xs font-semibold text-green-700">
                                            {si.remainingQty ?? 0}
                                          </span>
                                        </div>
                                        {isDateWise &&
                                          Array.isArray(item.storeIssueRows) ? (
                                          <div className="rounded-xl border border-blue-200 bg-white px-2 py-1.5 shadow-sm">
                                            <input
                                              type="text"
                                              inputMode="decimal"
                                              value={si.returnQty ?? ""}
                                              onChange={(e) =>
                                                updateStoreIssueRowQty(
                                                  i,
                                                  siIdx,
                                                  e.target.value,
                                                )
                                              }
                                              placeholder="Qty"
                                              className="w-full bg-transparent text-xs text-slate-700 focus:outline-none"
                                            />
                                          </div>
                                        ) : (
                                          <div className="rounded-xl border border-slate-200 bg-slate-100 px-3 py-2">
                                            <span className="text-xs font-semibold text-orange-600">
                                              {si.returnedQty ?? 0}
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                      </Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddStorePOReturn;

