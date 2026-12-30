import {
  Fragment,
  useEffect,
  useState,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { Container } from "@/components/container";
import { Select, Switch, DatePicker } from "antd";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { FormattedMessage, useIntl } from "react-intl";

dayjs.extend(customParseFormat);

import {
  GetRawMaterialcategory,
  AddOPB,
  GetOPBItems,
  DeleteOPBBatch,
  AddLogs,
  GetAllRawMaterial,
  GetStockTypeByUserId,
} from "@/services/apiServices";
import Swal from "sweetalert2";
import { Save, ChevronDown, ChevronUp, Trash2, Plus } from "lucide-react";
import { usePermission } from "../../../hooks/usePermission";
import { useModuleAccess } from "../../../hooks/useModuleAccess";
import { useStockTypePermission } from "../../../hooks/useStockTypePermission";
import { buildSpellSuggestions, extractDictWords } from "@/utils";

// ✅ Mirror exact pattern from CreateEventPage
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

const getEventType = (status) => {
  switch (status) {
    case "SAVE_OPB_SUCCESS":
      return "OPB_Save";
    case "SAVE_OPB_ERROR":
      return "OPB_Error";
    default:
      return "OPB";
  }
};

// Change the field names here if your API uses different ones
const getBatches = (raw) =>
  (raw?.batches || []).map((b) => {
    const stockTypes = Array.isArray(b.stockTypes)
      ? b.stockTypes.map((st) => ({
        id: st.id ?? 0,
        stockTypeId: st.stockTypeId ?? st.id ?? 0,
        stockTypeName: st.stockTypeName || "",
        opbStock: st.opbStock ?? 0,
        unitId: st.unitId ?? b.unitId ?? raw?.unitId ?? 0,
      }))
      : [];
    const batchOpb =
      stockTypes.length > 0
        ? stockTypes.reduce((sum, st) => sum + (parseFloat(st.opbStock) || 0), 0)
        : (parseFloat(b.opbStock) || 0);
    return {
      id: b.id ?? 0,
      batchNo: b.batchNo,
      expiryDate: b.expiryDate, // dd/mm/yyyy
      opbStock: batchOpb,
      stockTypes,
      price: b.supplierRate,
      unitId: b.unitId ?? raw?.unitId ?? 0,
    };
  });

const formatDateToDMY = (dateStr) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  if (day && month && year) {
    return `${day}/${month}/${year}`;
  }
  return dateStr;
};

const parseDateValue = (val) => {
  if (!val) return null;
  const parsed = dayjs(val, ["YYYY-MM-DD", "DD/MM/YYYY"], true);
  return parsed.isValid() ? parsed : null;
};

const getBatchSummary = (batches = [], newRows = []) => {
  const validNewRows = newRows.filter(
    (r) =>
      r.batchNo ||
      r.expiryDate ||
      (r.stockTypes && r.stockTypes.length > 0) ||
      r.opbStock !== "" ||
      r.price !== "",
  );
  const allRows = [
    ...batches.map((b) => ({
      opbStock:
        Array.isArray(b.stockTypes) && b.stockTypes.length > 0
          ? b.stockTypes.reduce((s, st) => s + (parseFloat(st.opbStock) || 0), 0)
          : parseFloat(b.opbStock) || 0,
      price: parseFloat(b.price) || 0,
    })),
    ...validNewRows.map((r) => ({
      opbStock:
        Array.isArray(r.stockTypes) && r.stockTypes.length > 0
          ? r.stockTypes.reduce((s, st) => s + (parseFloat(st.opbStock) || 0), 0)
          : parseFloat(r.opbStock) || 0,
      price: parseFloat(r.price) || 0,
    })),
  ];

  const totalOpb = allRows.reduce((sum, r) => sum + r.opbStock, 0);
  const avgPrice =
    allRows.length > 0
      ? Number(
        (
          allRows.reduce((sum, r) => sum + r.price, 0) / allRows.length
        ).toFixed(2),
      )
      : 0;

  return { totalOpb, avgPrice };
};

const BatchList = ({
  batches,
  newRows,
  unit,
  godowns = [],
  canAdd,
  canDelete,
  deletingId,
  onDeleteStockType,
  onChangeBatch,
  onChangeBatchGodowns,
  onChangeBatchGodownQty,
  onAddRow,
  onChangeRow,
  onChangeRowGodowns,
  onChangeRowGodownQty,
  onRemoveRow,
}) => {
  const showAction = canDelete || newRows.length > 0;
  const inputClass =
    "w-full rounded-lg border border-slate-200 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300";

  const getGodownLabel = (stockTypeId, fallback = "") =>
    godowns.find((g) => Number(g.value) === Number(stockTypeId))?.label ||
    fallback ||
    `Godown #${stockTypeId}`;

  const renderEditableBatchRow = ({
    rowKey,
    item,
    isSaved,
    onFieldChange,
    onGodownsChange,
    onGodownQtyChange,
    onRemove,
  }) => (
    <Fragment key={rowKey}>
      <tr className="border-t border-slate-100 align-middle">
        <td className="px-3 py-2">
          <input
            type="text"
            aria-label="Batch No."
            placeholder="Batch No."
            value={item.batchNo || ""}
            onChange={(e) => onFieldChange("batchNo", e.target.value)}
            className={inputClass}
          />
        </td>
        <td className="px-3 py-2">
          <DatePicker
            format="DD/MM/YYYY"
            placeholder="DD/MM/YYYY"
            value={parseDateValue(item.expiryDate)}
            onChange={(date) =>
              onFieldChange(
                "expiryDate",
                date ? date.format("YYYY-MM-DD") : "",
              )
            }
            className="w-full rounded-lg border border-slate-200 text-sm"
          />
        </td>
        <td className="px-3 py-2 min-w-[230px]">
          <Select
            mode="multiple"
            allowClear={!isSaved}
            showSearch
            optionFilterProp="label"
            maxTagCount="responsive"
            placeholder="Select Godowns"
            value={(item.stockTypes || []).map((st) => Number(st.stockTypeId))}
            onChange={(vals) => onGodownsChange(vals)}
            options={godowns}
            className="w-full"
          />
        </td>
        <td className="px-3 py-2 text-right whitespace-nowrap">
          <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 border border-blue-100">
            {item.opbStock || 0} {unit !== "-" ? unit : ""}
          </span>
        </td>
        <td className="px-3 py-2">
          <input
            type="number"
            min={0}
            aria-label="Price"
            placeholder="Price"
            value={item.price ?? ""}
            onChange={(e) => onFieldChange("price", e.target.value)}
            className={inputClass}
          />
        </td>
        {showAction && (
          <td className="px-3 py-2 text-center">
            {!isSaved ? (
              <button
                type="button"
                aria-label="Remove row"
                onClick={onRemove}
                className="rounded-md p-1.5 text-red-600 hover:bg-red-50"
              >
                <Trash2 size={16} />
              </button>
            ) : (
              <span className="text-xs text-slate-300">—</span>
            )}
          </td>
        )}
      </tr>

      {Array.isArray(item.stockTypes) && item.stockTypes.length > 0 && (
        <tr className="bg-slate-50/70">
          <td colSpan={showAction ? 6 : 5} className="px-3 pb-3 pt-1">
            <div className="rounded-lg border border-blue-100 bg-blue-50/40 p-2.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                  Godown Opening Balance
                </span>
                <span className="text-xs font-semibold text-blue-700">
                  Batch Total: {item.opbStock || 0} {unit !== "-" ? unit : ""}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
                {item.stockTypes.map((st) => {
                  const isSavedStockType = Number(st.id) > 0;
                  return (
                    <div
                      key={st.id || st.stockTypeId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-xs"
                    >
                      <span
                        className="text-xs font-medium text-slate-700 truncate"
                        title={getGodownLabel(st.stockTypeId, st.stockTypeName)}
                      >
                        {getGodownLabel(st.stockTypeId, st.stockTypeName)}
                      </span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={st.opbStock ?? ""}
                          onChange={(e) =>
                            onGodownQtyChange(st.stockTypeId, e.target.value)
                          }
                          className="w-20 rounded-md border border-slate-200 px-2 py-1 text-right text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                        />
                        {unit !== "-" && (
                          <span className="text-[11px] text-slate-400">
                            {unit}
                          </span>
                        )}
                        {(!isSavedStockType || canDelete) && (
                          <button
                            type="button"
                            aria-label="Delete godown stock"
                            disabled={isSavedStockType && deletingId !== null}
                            onClick={() => {
                              if (isSavedStockType) {
                                onDeleteStockType(item, st);
                              } else {
                                onGodownsChange(
                                  (item.stockTypes || [])
                                    .filter(
                                      (s) =>
                                        Number(s.stockTypeId) !==
                                        Number(st.stockTypeId),
                                    )
                                    .map((s) => Number(s.stockTypeId)),
                                );
                              }
                            }}
                            className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-40"
                            title={
                              isSavedStockType
                                ? "Delete saved godown stock"
                                : "Remove godown"
                            }
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </td>
        </tr>
      )}
    </Fragment>
  );

  return (
    <div className="m-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            <th className="px-3 py-2 text-left">Batch No.</th>
            <th className="px-3 py-2 text-left">Expiry Date</th>
            <th className="px-3 py-2 text-left">Godown</th>
            <th className="px-3 py-2 text-right">OPB</th>
            <th className="px-3 py-2 text-right">Price</th>
            {showAction && <th className="px-3 py-2 text-center">Delete</th>}
          </tr>
        </thead>
        <tbody>
          {batches.map((batch, index) =>
            renderEditableBatchRow({
              rowKey: `saved-${batch.id || batch.batchNo || index}`,
              item: batch,
              isSaved: true,
              onFieldChange: (field, val) => onChangeBatch(index, field, val),
              onGodownsChange: (vals) => onChangeBatchGodowns(index, vals),
              onGodownQtyChange: (stockTypeId, qtyVal) =>
                onChangeBatchGodownQty(index, stockTypeId, qtyVal),
            }),
          )}
          {newRows.map((item) =>
            renderEditableBatchRow({
              rowKey: `new-${item.key}`,
              item,
              isSaved: false,
              onFieldChange: (field, val) => onChangeRow(item.key, field, val),
              onGodownsChange: (vals) => onChangeRowGodowns(item.key, vals),
              onGodownQtyChange: (stockTypeId, qtyVal) =>
                onChangeRowGodownQty(item.key, stockTypeId, qtyVal),
              onRemove: () => onRemoveRow(item.key),
            }),
          )}

          {batches.length === 0 && newRows.length === 0 && (
            <tr>
              <td
                colSpan={showAction ? 6 : 5}
                className="py-4 text-center text-gray-500"
              >
                No batches found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {canAdd && (
        <div className="border-t border-slate-100 p-2">
          <button
            type="button"
            onClick={onAddRow}
            className="flex items-center gap-1 rounded-lg bg-[#005BA8] px-3 py-1.5 text-sm text-white"
          >
            <Plus size={16} />
            Add Row
          </button>
        </div>
      )}
    </div>
  );
};

const RawMaterialOPB = () => {
  const intl = useIntl();
  const Id = localStorage.getItem("userId");
  const permissions = usePermission("Raw Material OPB");
  const { hasModuleAccess } = useModuleAccess();
  const canAccessBatchWise = hasModuleAccess("BatchWise Purchase");
  const { filterStockTypes } = useStockTypePermission();
  const [godowns, setGodowns] = useState([]);

  const field = useMemo(() => {
    const lang = localStorage.getItem("lang");
    return (
      { en: "nameEnglish", hi: "nameHindi", gu: "nameGujarati" }[lang] ||
      "nameEnglish"
    );
  }, []);

  const ITEMS_PER_PAGE = 100;

  const [rawOriginalData, setRawOriginalData] = useState([]);
  const [displayData, setDisplayData] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [opbValues, setOpbValues] = useState({});
  const userId = localStorage.getItem("userId");
  const dirtyIdsRef = useRef(new Set());
  const rawMaterialsCacheRef = useRef({});

  // Batch wise view
  const [batchWise, setBatchWise] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [editedBatches, setEditedBatches] = useState({});
  const [deletingBatchId, setDeletingBatchId] = useState(null);

  // New batch rows, grouped by raw material id
  const [newBatchRows, setNewBatchRows] = useState({});
  const rowKeyRef = useRef(0);

  // Suggestions state
  const [dictWords, setDictWords] = useState([]);
  const [spellSuggestions, setSpellSuggestions] = useState([]);
  const [showSpell, setShowSpell] = useState(false);
  const [spellIndex, setSpellIndex] = useState(-1);
  const skipSuggestRef = useRef(false);
  const searchBoxRef = useRef(null);

  const sendLog = useCallback(async (status, payloadItems = []) => {
    try {
      const totalItems = payloadItems.length;
      const itemNames = payloadItems
        .map(
          (item) =>
            rawMaterialsCacheRef.current[item.rawMaterialId]?.raw_material_name,
        )
        .filter(Boolean);

      const namesPreview =
        itemNames.length > 0
          ? itemNames.slice(0, 5).join(", ") +
          (itemNames.length > 5 ? ` +${itemNames.length - 5} more` : "")
          : "N/A";

      const description =
        status === "SAVE_OPB_SUCCESS"
          ? `Raw Material Opening Balance saved — Items: ${totalItems} | Names: ${namesPreview} | Updated By: ${getUserEmail() || "Unknown User"}`
          : status === "SAVE_OPB_ERROR"
            ? `Raw Material Opening Balance save FAILED | Attempted By: ${getUserEmail() || "Unknown User"}`
            : "Raw Material OPB action performed";

      const logPayload = {
        description,
        eventType: getEventType(status),
        id: 0,
        user: getUserEmail(),
        eventId: 0,
      };
      await AddLogs(logPayload);
    } catch (logErr) {
      console.error("Failed to save log:", logErr);
    }
  }, []);

  const FetchRawMaterial = async (
    page = currentPage,
    search = searchQuery,
    isBatch = batchWise,
  ) => {
    try {
      setLoading(true);
      const res = await GetOPBItems(
        categoryFilter || 0,
        page,
        ITEMS_PER_PAGE,
        userId,
        search.trim(),
        isBatch,
      );
      const resData = res?.data || {};
      setRawOriginalData(resData.data || []);
      setTotalRecords(resData.totalRecords || 0);
    } catch {
      setRawOriginalData([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  };

  const FetchCategories = () => {
    GetRawMaterialcategory(Id)
      .then((res) => {
        const list = res?.data?.data?.["Raw Material Category Details"] || [];
        setCategories(list);
      })
      .catch(console.error);
  };

  useEffect(() => {
    FetchCategories();
  }, []);

  useEffect(() => {
    if (!userId) return;
    GetStockTypeByUserId(userId, "")
      .then((res) => {
        const rawList = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
            ? res.data
            : [];
        const filtered = filterStockTypes(
          rawList.filter((t) => (t.mainType ?? t.maintype) === 0),
        );
        setGodowns(
          filtered.map((t) => ({
            value: t.stocktypeid ?? t.stockTypeId ?? t.id,
            label: t.nameEnglish,
          })),
        );
      })
      .catch((err) => console.error("Failed to fetch godowns:", err));
  }, [userId]);

  // Pre-load raw materials to populate dictionary
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await GetAllRawMaterial(true, Id, 1, 1000);
        if (cancelled) return;
        const list = res?.data?.data?.["Raw Material Details"] || [];
        const words = extractDictWords(list, [
          "nameEnglish",
          "nameHindi",
          "nameGujarati",
          "rawMaterialName",
        ]);
        setDictWords(words);
      } catch (err) {
        console.error("Failed to load spelling dictionary:", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [Id]);

  useEffect(() => {
    if (rawOriginalData && rawOriginalData.length > 0) {
      const words = extractDictWords(rawOriginalData, [
        "rawMaterialName",
        "categoryName",
      ]);
      if (words.length > 0) {
        setDictWords((prev) => Array.from(new Set([...prev, ...words])));
      }
    }
  }, [rawOriginalData]);

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryFilter, searchQuery]);

  // Debounce search + category changes
  useEffect(() => {
    const timer = setTimeout(() => {
      FetchRawMaterial(currentPage, searchQuery, batchWise);
    }, 400);
    return () => clearTimeout(timer);
  }, [currentPage, categoryFilter, searchQuery, batchWise]);

  // Suggestions generation
  useEffect(() => {
    if (skipSuggestRef.current) {
      skipSuggestRef.current = false;
      return;
    }
    const q = (searchQuery || "").trim().toLowerCase();
    if (q.length < 2 || dictWords.length === 0) {
      setSpellSuggestions([]);
      setShowSpell(false);
      return;
    }
    const timer = setTimeout(() => {
      const suggestions = buildSpellSuggestions(q, dictWords, 6);
      setSpellSuggestions(suggestions);
      setShowSpell(suggestions.length > 0);
      setSpellIndex(-1);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery, dictWords]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleOutside = (e) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setShowSpell(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const applySpellSuggestion = (word) => {
    skipSuggestRef.current = true;
    setSearchQuery(word);
    setShowSpell(false);
  };

  const handleSearchKeyDown = (e) => {
    if (!showSpell || spellSuggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSpellIndex((prev) =>
        prev < spellSuggestions.length - 1 ? prev + 1 : 0,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSpellIndex((prev) =>
        prev > 0 ? prev - 1 : spellSuggestions.length - 1,
      );
    } else if (e.key === "Enter" || e.key === "Tab") {
      if (spellIndex >= 0 && spellIndex < spellSuggestions.length) {
        e.preventDefault();
        applySpellSuggestion(spellSuggestions[spellIndex]);
      }
    } else if (e.key === "Escape") {
      setShowSpell(false);
    }
  };

  useEffect(() => {
    if (rawOriginalData.length === 0) return;

    rawOriginalData.forEach((raw) => {
      rawMaterialsCacheRef.current[raw.rawMaterialId] = {
        raw_material_name: raw.rawMaterialName || "-",
        raw_material_category: raw.categoryName || "-",
        unit: raw.unitName || "-",
        unitId: raw.unitId || raw.unit?.id || 0,
        batches: raw.batches || [],
      };
    });

    setOpbValues((prev) => {
      const updated = { ...prev };
      rawOriginalData.forEach((raw) => {
        const id = raw.rawMaterialId;
        if (dirtyIdsRef.current.has(id)) return;
        if (updated[id]) return;

        let expiryDate = "";
        if (raw.expiryDate) {
          const [day, month, year] = raw.expiryDate.split("/");
          if (day && month && year) {
            expiryDate = `${year}-${month}-${day}`;
          }
        }

        updated[id] = {
          opening_bal: raw.opbStock ?? "",
          min_qty: raw.minStock ?? "",
          expiry_date: expiryDate,
          supplier_rate: raw.supplierRate ?? "",
        };
      });
      return updated;
    });
  }, [rawOriginalData]);

  useEffect(() => {
    let filtered = [...rawOriginalData];

    if (searchQuery.trim()) {
      const lower = searchQuery.toLowerCase();
      filtered = filtered.filter((item) =>
        item.rawMaterialName?.toLowerCase().includes(lower),
      );
    }

    const mapped = filtered.map((raw, index) => ({
      sr_no: (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
      raw_material_id: raw.rawMaterialId,
      raw_material_name: raw.rawMaterialName || "-",
      raw_material_category: raw.categoryName || "-",
      unit: raw.unitName || "-",
      opbStock: raw.opbStock,
      minStock: raw.minStock,
      expiryDate: raw.expiryDate,
      createdAt: raw.createdAt,
      supplierRate: raw.supplierRate,
      batches: getBatches(raw),
    }));

    setDisplayData(mapped);
  }, [rawOriginalData, searchQuery, currentPage, field]);

  const totalPages = Math.ceil(totalRecords / ITEMS_PER_PAGE);

  const handleOPBChange = (id, key, value) => {
    dirtyIdsRef.current.add(id);
    setOpbValues((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  };

  const handleBatchToggle = (checked) => {
    setBatchWise(checked);
    setExpandedId(null);
  };

  const handleDeleteStockType = async (rawMaterialId, batch, st) => {
    const godownLabel =
      godowns.find((g) => Number(g.value) === Number(st.stockTypeId))?.label ||
      st.stockTypeName ||
      `Godown #${st.stockTypeId}`;

    const { isConfirmed } = await Swal.fire({
      icon: "warning",
      title: "Delete godown stock?",
      text: `${godownLabel} from batch ${batch.batchNo || "-"} will be deleted.`,
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#d33",
    });
    if (!isConfirmed) return;

    try {
      setDeletingBatchId(st.id);

      const response = await DeleteOPBBatch(st.id);
      if (response?.data?.success !== true && response?.success !== true) {
        throw new Error(response?.data?.msg || "Failed to delete godown stock.");
      }

      setEditedBatches((prev) => {
        if (!prev[rawMaterialId]) return prev;
        const nextList = prev[rawMaterialId].map((b) => {
          if (b.batchNo !== batch.batchNo) return b;
          const nextStockTypes = (b.stockTypes || []).filter(
            (s) => Number(s.id) !== Number(st.id),
          );
          const sumOpb = nextStockTypes.reduce(
            (sum, s) => sum + (parseFloat(s.opbStock) || 0),
            0,
          );
          return { ...b, stockTypes: nextStockTypes, opbStock: sumOpb };
        });
        return { ...prev, [rawMaterialId]: nextList };
      });

      await FetchRawMaterial(currentPage, searchQuery, batchWise);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to delete godown stock.",
        confirmButtonColor: "#d33",
      });
    } finally {
      setDeletingBatchId(null);
    }
  };

  const updateSavedBatches = (rawMaterialId, fallbackBatches, updater) => {
    dirtyIdsRef.current.add(rawMaterialId);
    setEditedBatches((prev) => {
      const current = prev[rawMaterialId] ?? fallbackBatches ?? [];
      return { ...prev, [rawMaterialId]: updater(current) };
    });
  };

  const handleChangeSavedBatch = (
    rawMaterialId,
    fallbackBatches,
    batchIdx,
    name,
    value,
  ) => {
    updateSavedBatches(rawMaterialId, fallbackBatches, (list) =>
      list.map((b, idx) => (idx === batchIdx ? { ...b, [name]: value } : b)),
    );
  };

  const handleChangeSavedBatchGodowns = (
    rawMaterialId,
    fallbackBatches,
    batchIdx,
    selectedIds = [],
  ) => {
    updateSavedBatches(rawMaterialId, fallbackBatches, (list) =>
      list.map((b, idx) => {
        if (idx !== batchIdx) return b;
        const prevMap = new Map(
          (b.stockTypes || []).map((st) => [Number(st.stockTypeId), st]),
        );
        // Keep saved stockTypes (id > 0) intact unless deleted via DeleteOPBBatch
        const savedKept = (b.stockTypes || []).filter(
          (st) => Number(st.id) > 0 && !selectedIds.includes(Number(st.stockTypeId)),
        );
        const selectedMapped = selectedIds.map((gid) => {
          const existing = prevMap.get(Number(gid));
          return existing || { id: 0, stockTypeId: Number(gid), opbStock: "" };
        });
        const nextStockTypes = [...savedKept, ...selectedMapped];
        const sumOpb = nextStockTypes.reduce(
          (sum, st) => sum + (parseFloat(st.opbStock) || 0),
          0,
        );
        return {
          ...b,
          stockTypes: nextStockTypes,
          opbStock: sumOpb,
        };
      }),
    );
  };

  const handleChangeSavedBatchGodownQty = (
    rawMaterialId,
    fallbackBatches,
    batchIdx,
    stockTypeId,
    qtyValue,
  ) => {
    updateSavedBatches(rawMaterialId, fallbackBatches, (list) =>
      list.map((b, idx) => {
        if (idx !== batchIdx) return b;
        const nextStockTypes = (b.stockTypes || []).map((st) =>
          Number(st.stockTypeId) === Number(stockTypeId)
            ? { ...st, opbStock: qtyValue }
            : st,
        );
        const sumOpb = nextStockTypes.reduce(
          (sum, st) => sum + (parseFloat(st.opbStock) || 0),
          0,
        );
        return {
          ...b,
          stockTypes: nextStockTypes,
          opbStock: sumOpb,
        };
      }),
    );
  };

  const updateRows = (id, update) => {
    setNewBatchRows((prev) => ({ ...prev, [id]: update(prev[id] || []) }));
  };

  const handleAddRow = (id) => {
    rowKeyRef.current += 1;
    const blank = {
      key: rowKeyRef.current,
      batchNo: "",
      expiryDate: "",
      stockTypes: [],
      opbStock: "",
      price: "",
    };
    updateRows(id, (rows) => [...rows, blank]);
  };

  const handleChangeRow = (id, key, name, value) => {
    updateRows(id, (rows) =>
      rows.map((r) => (r.key === key ? { ...r, [name]: value } : r)),
    );
  };

  const handleChangeRowGodowns = (id, key, selectedIds = []) => {
    updateRows(id, (rows) =>
      rows.map((r) => {
        if (r.key !== key) return r;
        const prevMap = new Map(
          (r.stockTypes || []).map((st) => [Number(st.stockTypeId), st]),
        );
        const nextStockTypes = selectedIds.map((gid) => {
          const existing = prevMap.get(Number(gid));
          return existing || { stockTypeId: Number(gid), opbStock: "" };
        });
        const sumOpb = nextStockTypes.reduce(
          (sum, st) => sum + (parseFloat(st.opbStock) || 0),
          0,
        );
        return {
          ...r,
          stockTypes: nextStockTypes,
          opbStock: nextStockTypes.length > 0 ? sumOpb : "",
        };
      }),
    );
  };

  const handleChangeRowGodownQty = (id, key, stockTypeId, qtyValue) => {
    updateRows(id, (rows) =>
      rows.map((r) => {
        if (r.key !== key) return r;
        const nextStockTypes = (r.stockTypes || []).map((st) =>
          Number(st.stockTypeId) === Number(stockTypeId)
            ? { ...st, opbStock: qtyValue }
            : st,
        );
        const sumOpb = nextStockTypes.reduce(
          (sum, st) => sum + (parseFloat(st.opbStock) || 0),
          0,
        );
        return {
          ...r,
          stockTypes: nextStockTypes,
          opbStock: sumOpb,
        };
      }),
    );
  };

  const handleRemoveRow = (id, key) => {
    updateRows(id, (rows) => rows.filter((r) => r.key !== key));
  };

  const columnCount = 8;

  const handleSave = async () => {
    const idsToSave = new Set(dirtyIdsRef.current);

    if (batchWise) {
      Object.entries(newBatchRows).forEach(([rawMaterialId, rows]) => {
        const hasValidRow = (rows || []).some(
          (r) =>
            r.batchNo ||
            r.expiryDate ||
            (r.stockTypes && r.stockTypes.length > 0) ||
            r.opbStock !== "" ||
            r.price !== "",
        );
        if (hasValidRow) {
          idsToSave.add(Number(rawMaterialId));
        }
      });
    }

    const payload = Array.from(idsToSave).map((rawMaterialId) => {
      const vals = opbValues[rawMaterialId] || {};
      const expiryDate = batchWise ? "" : formatDateToDMY(vals.expiry_date);

      let batches = [];
      let opbStock = parseFloat(vals.opening_bal) || 0;
      let supplierRate = parseFloat(vals.supplier_rate) || 0;

      if (batchWise) {
        const rawItem =
          rawOriginalData.find(
            (r) => Number(r.rawMaterialId) === Number(rawMaterialId),
          ) || rawMaterialsCacheRef.current[rawMaterialId];
        const fallbackUnitId = rawItem?.unitId || rawItem?.unit?.id || 0;
        const currentExisting =
          editedBatches[rawMaterialId] ?? getBatches(rawItem);
        const existingBatches = currentExisting.map((b) => ({
          batchNo: b.batchNo || "",
          expiryDate: formatDateToDMY(b.expiryDate),
          stockTypes: Array.isArray(b.stockTypes)
            ? b.stockTypes.map((st) => ({
              id: st.id || 0,
              opbStock: parseFloat(st.opbStock) || 0,
              stockTypeId: Number(st.stockTypeId) || 0,
              unitId: st.unitId || b.unitId || fallbackUnitId,
            }))
            : [],
          supplierRate: parseFloat(b.price) || 0,
        }));
        const addedBatches = (newBatchRows[rawMaterialId] || [])
          .filter(
            (r) =>
              r.batchNo ||
              r.expiryDate ||
              (r.stockTypes && r.stockTypes.length > 0) ||
              r.opbStock !== "" ||
              r.price !== "",
          )
          .map((r) => ({
            batchNo: r.batchNo || "",
            expiryDate: formatDateToDMY(r.expiryDate),
            stockTypes: (r.stockTypes || []).map((st) => ({
              id: 0,
              opbStock: parseFloat(st.opbStock) || 0,
              stockTypeId: Number(st.stockTypeId) || 0,
              unitId: fallbackUnitId,
            })),
            supplierRate: parseFloat(r.price) || 0,
          }));
        batches = [...existingBatches, ...addedBatches];

        const { totalOpb, avgPrice } = getBatchSummary(
          currentExisting,
          newBatchRows[rawMaterialId] || [],
        );
        opbStock = totalOpb;
        supplierRate = avgPrice;
      }

      return {
        batches,
        expiryDate,
        minStock: parseFloat(vals.min_qty) || 0,
        opbStock,
        rawMaterialId: Number(rawMaterialId),
        supplierRate,
      };
    });

    if (payload.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Nothing to Save",
        text: "Please edit at least one field for any item.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    try {
      setSaving(true);
      const response = await AddOPB({
        isBatchwise: batchWise,
        items: payload,
        userId: Number(userId) || 0,
      });

      if (response?.data?.success === true || response?.success === true) {
        await sendLog("SAVE_OPB_SUCCESS", payload);

        Swal.fire({
          icon: "success",
          title: "Saved!",
          text: `Opening balances saved for ${payload.length} item(s).`,
          timer: 1800,
          showConfirmButton: false,
        });

        dirtyIdsRef.current.clear();
        setNewBatchRows({});
        setEditedBatches({});
        FetchRawMaterial(currentPage, searchQuery, batchWise);
      } else {
        throw new Error(response?.data?.msg || "Save failed");
      }
    } catch (error) {
      await sendLog("SAVE_OPB_ERROR", payload);

      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message || "Failed to save. Please try again.",
        confirmButtonColor: "#d33",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Fragment>
      <Container>
        <div className="pb-2 mb-3">
          <h1 className="text-xl text-gray-900">
            <FormattedMessage
              id="RAW_MATERIAL.OPB_TITLE"
              defaultMessage="Raw Material Opening Balance (OPB)"
            />
          </h1>{" "}
        </div>

        <div className="filters flex flex-wrap items-end justify-between gap-3 mb-3">
          {/* LEFT SIDE */}
          <div className="flex flex-wrap items-end gap-3">
            {/* Search */}
            <div className="relative w-[240px]" ref={searchBoxRef}>
              <input
                className="input w-full h-[40px] pl-10"
                placeholder={intl.formatMessage({
                  id: "RAW_MATERIAL.SEARCH",
                  defaultMessage: "Raw Material Search...",
                })}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() =>
                  spellSuggestions.length > 0 && setShowSpell(true)
                }
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                spellCheck={false}
              />
              <i className="ki-filled ki-magnifier text-md text-primary absolute top-1/2 left-3 -translate-y-1/2"></i>
              {showSpell && spellSuggestions.length > 0 && (
                <div className="absolute left-0 top-full mt-1 w-[260px] bg-white border border-gray-200 rounded-md shadow-lg z-50">
                  <div className="px-3 pt-2 pb-1 text-xs text-gray-400">
                    Suggestions:
                  </div>
                  <ul>
                    {spellSuggestions.map((s, i) => (
                      <li
                        key={s}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          applySpellSuggestion(s);
                        }}
                        onMouseEnter={() => setSpellIndex(i)}
                        className={`px-3 py-2 cursor-pointer text-sm text-primary capitalize ${i === spellIndex ? "bg-gray-100" : "hover:bg-gray-50"
                          }`}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Category */}
            <div className="flex flex-col">
              <label>
                <FormattedMessage
                  id="RAW_MATERIAL.CATEGORY"
                  defaultMessage="Category"
                />
              </label>

              <Select
                className="w-[240px]"
                showSearch
                allowClear
                placeholder="All Categories"
                optionFilterProp="label"
                value={categoryFilter}
                onChange={(value) => {
                  setCategoryFilter(value ?? 0);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 0, label: "All Categories" },
                  ...categories.map((cat) => ({
                    value: cat.id,
                    label: cat[field],
                  })),
                ]}
                style={{ height: 40 }}
              />
            </div>
          </div>

          {/* RIGHT SIDE */}

          <div className="flex items-end gap-4 me-3">
            {canAccessBatchWise && (
              <label className="flex h-[40px] items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                <Switch checked={batchWise} onChange={handleBatchToggle} />
                <FormattedMessage
                  id="RAW_MATERIAL.BATCH_WISE"
                  defaultMessage="Batch Wise"
                />
              </label>
            )}
            {permissions.add && (
              <button
                className="btn btn-success h-[40px] px-4 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleSave}
                disabled={saving || loading}
              >
                <Save size={16} />
                {saving ? (
                  <FormattedMessage
                    id="COMMON.SAVING"
                    defaultMessage="Saving..."
                  />
                ) : (
                  <FormattedMessage id="COMMON.SAVE" defaultMessage="Save" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* ── Table ── */}
        <div className="card">
          <div className="table-responsive">
            <div className="relative">
              {/* Loading overlay */}
              {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
                    <div className="w-16 h-16 border-4 border-[#005BA8] border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
                  </div>
                </div>
              )}

              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>
                      <FormattedMessage
                        id="TABLE.CATEGORY"
                        defaultMessage="Category"
                      />
                    </th>
                    <th>
                      <FormattedMessage
                        id="TABLE.ITEM_NAME"
                        defaultMessage="Item Name"
                      />
                    </th>
                    <th>
                      <FormattedMessage id="TABLE.UNIT" defaultMessage="Unit" />
                    </th>
                    <th>
                      <FormattedMessage
                        id="TABLE.OPENING_BAL"
                        defaultMessage="Opening Balance"
                      />
                    </th>
                    <th>
                      <FormattedMessage
                        id="TABLE.MIN_QTY"
                        defaultMessage="Min Qty"
                      />
                    </th>
                    <th>
                      <FormattedMessage
                        id="TABLE.PRICE"
                        defaultMessage="Price"
                      />
                    </th>

                    {!batchWise && (
                      <th>
                        <FormattedMessage
                          id="TABLE.EXPIRY_DATE"
                          defaultMessage="Expiry Date"
                        />
                      </th>
                    )}
                    {batchWise && <th className="text-center">Batch</th>}
                  </tr>
                </thead>
                <tbody>
                  {displayData.length === 0 && !loading ? (
                    <tr>
                      <td
                        colSpan={columnCount}
                        className="text-center py-10 text-gray-500"
                      >
                        No data available
                      </td>
                    </tr>
                  ) : (
                    displayData.map((row) => {
                      const vals = opbValues[row.raw_material_id] || {};
                      const isOpen =
                        batchWise && expandedId === row.raw_material_id;
                      const currentBatches =
                        editedBatches[row.raw_material_id] ?? row.batches;
                      const { totalOpb, avgPrice } = batchWise
                        ? getBatchSummary(
                          currentBatches,
                          newBatchRows[row.raw_material_id] || [],
                        )
                        : { totalOpb: 0, avgPrice: 0 };
                      return (
                        <Fragment key={row.raw_material_id}>
                          <tr>
                            <td>{row.sr_no}</td>
                            <td>{row.raw_material_category}</td>
                            <td className="font-semibold">
                              {row.raw_material_name}
                            </td>
                            <td>{row.unit}</td>

                            {/* Opening Balance */}
                            <td>
                              <input
                                type="tel"
                                min={0}
                                placeholder="0"
                                disabled={batchWise}
                                value={
                                  batchWise ? totalOpb : (vals.opening_bal ?? "")
                                }
                                onChange={(e) =>
                                  handleOPBChange(
                                    row.raw_material_id,
                                    "opening_bal",
                                    e.target.value,
                                  )
                                }
                                className={`w-24 text-center px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all ${batchWise
                                  ? "bg-slate-100 cursor-not-allowed"
                                  : ""
                                  }`}
                              />
                            </td>

                            {/* Min Qty */}
                            <td>
                              <input
                                type="tel"
                                min={0}
                                placeholder="0"
                                value={vals.min_qty ?? ""}
                                onChange={(e) =>
                                  handleOPBChange(
                                    row.raw_material_id,
                                    "min_qty",
                                    e.target.value,
                                  )
                                }
                                className="w-28 text-center px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-transparent transition-all"
                              />
                            </td>

                            {/* Price */}
                            <td>
                              <input
                                type="tel"
                                min={0}
                                placeholder="0"
                                disabled={batchWise}
                                value={
                                  batchWise
                                    ? avgPrice
                                    : (vals.supplier_rate ?? "")
                                }
                                onChange={(e) =>
                                  handleOPBChange(
                                    row.raw_material_id,
                                    "supplier_rate",
                                    e.target.value,
                                  )
                                }
                                className={`w-28 text-center px-2 py-1.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-300 focus:border-transparent transition-all ${batchWise
                                  ? "bg-slate-100 cursor-not-allowed"
                                  : ""
                                  }`}
                              />
                            </td>

                            {/* Expiry Date */}
                            {!batchWise && (
                              <td>
                                <DatePicker
                                  format="DD/MM/YYYY"
                                  placeholder="DD/MM/YYYY"
                                  value={parseDateValue(vals.expiry_date)}
                                  onChange={(date) =>
                                    handleOPBChange(
                                      row.raw_material_id,
                                      "expiry_date",
                                      date ? date.format("YYYY-MM-DD") : "",
                                    )
                                  }
                                  className="w-36 rounded-lg border border-slate-200 text-sm text-slate-700"
                                />
                              </td>
                            )}

                            {/* Batch dropdown */}
                            {batchWise && (
                              <td className="text-center">
                                <button
                                  type="button"
                                  aria-label="Show batches"
                                  aria-expanded={isOpen}
                                  onClick={() =>
                                    setExpandedId(
                                      isOpen ? null : row.raw_material_id,
                                    )
                                  }
                                  className="rounded-md border border-slate-200 p-1.5 text-[#005BA8] hover:bg-blue-50"
                                >
                                  {isOpen ? (
                                    <ChevronUp size={16} />
                                  ) : (
                                    <ChevronDown size={16} />
                                  )}
                                </button>
                              </td>
                            )}
                          </tr>

                          {isOpen && (
                            <tr>
                              <td colSpan={columnCount} className="bg-slate-50">
                                <BatchList
                                  batches={currentBatches}
                                  unit={row.unit}
                                  godowns={godowns}
                                  canDelete={permissions.delete}
                                  canAdd={permissions.add}
                                  newRows={
                                    newBatchRows[row.raw_material_id] || []
                                  }
                                  onChangeBatch={(batchIdx, name, value) =>
                                    handleChangeSavedBatch(
                                      row.raw_material_id,
                                      row.batches,
                                      batchIdx,
                                      name,
                                      value,
                                    )
                                  }
                                  onChangeBatchGodowns={(batchIdx, vals) =>
                                    handleChangeSavedBatchGodowns(
                                      row.raw_material_id,
                                      row.batches,
                                      batchIdx,
                                      vals,
                                    )
                                  }
                                  onChangeBatchGodownQty={(
                                    batchIdx,
                                    stockTypeId,
                                    qtyVal,
                                  ) =>
                                    handleChangeSavedBatchGodownQty(
                                      row.raw_material_id,
                                      row.batches,
                                      batchIdx,
                                      stockTypeId,
                                      qtyVal,
                                    )
                                  }
                                  onAddRow={() =>
                                    handleAddRow(row.raw_material_id)
                                  }
                                  onChangeRow={(key, name, value) =>
                                    handleChangeRow(
                                      row.raw_material_id,
                                      key,
                                      name,
                                      value,
                                    )
                                  }
                                  onChangeRowGodowns={(key, vals) =>
                                    handleChangeRowGodowns(
                                      row.raw_material_id,
                                      key,
                                      vals,
                                    )
                                  }
                                  onChangeRowGodownQty={(
                                    key,
                                    stockTypeId,
                                    qtyVal,
                                  ) =>
                                    handleChangeRowGodownQty(
                                      row.raw_material_id,
                                      key,
                                      stockTypeId,
                                      qtyVal,
                                    )
                                  }
                                  onRemoveRow={(key) =>
                                    handleRemoveRow(row.raw_material_id, key)
                                  }
                                  deletingId={deletingBatchId}
                                  onDeleteStockType={(batch, st) =>
                                    handleDeleteStockType(
                                      row.raw_material_id,
                                      batch,
                                      st,
                                    )
                                  }
                                />
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })
                  )}
                </tbody>
              </table>

              {/* ── Pagination ── */}
              <div className="flex justify-end gap-2 p-3">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="py-1 px-3 rounded-lg bg-[#005BA8] text-white disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="text-sm flex items-center">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <button
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="py-1 px-3 rounded-lg bg-[#005BA8] text-white disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Fragment>
  );
};

export default RawMaterialOPB;