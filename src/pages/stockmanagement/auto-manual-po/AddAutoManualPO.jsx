import { useState, useEffect, useRef, Fragment } from "react";
import {
  ArrowLeft,
  Plus,
  Save,
  X,
  Package,
  FileText,
  Hash,
  Calendar,
  User,
  Receipt,
  Tag,
  AlignLeft,
  Trash2,
  ShoppingCart,
  Percent,
  DollarSign,
  BarChart2,
  Search,
  Pencil,
} from "lucide-react";
import { Select, Switch } from "antd";
import { useLocation, useNavigate } from "react-router";
import {
  GetAllRawMaterial,
  OutsideContactName,
  AddAutoManualPOApi,
  GetAllApprovedPurchase,
  getautomanualpurchsaseid,
  GetAllCrCodes,
  GetMaterialByCrcode,
  GetAllChefReq,
  GetAllSrCodes,
  GetStoreReqById,
} from "@/services/apiServices";
import AddContactName from "@/pages/master/MenuItemMaster/components/AddContactName";
import Swal from "sweetalert2";
import AddRawMaterial from "@/partials/modals/add-raw-material/AddRawMaterial";
import { Container } from "@/components/container";
import { SearchRawMaterial } from "@/services/apiServices";
import { usePermission } from "../../../hooks/usePermission";
import { useModuleAccess } from "../../../hooks/useModuleAccess";




const AddAutoManualPO = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [supplier, setSupplier] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    voucher_no: "",
    date: "",
    bill_no: "",
    supplier_id: "",
    account_name: "",
    invoice_type: "Tax Invoice",
    remark: "",
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [menuItems, setMenuItems] = useState([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [dropdownPage, setDropdownPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [discountType, setDiscountType] = useState("percent");
  const DROPDOWN_PAGE_SIZE = 100;

  const [isPurchaseApproved, setIsPurchaseApproved] = useState(false);
  const [selectedApprovedPurchaseId, setSelectedApprovedPurchaseId] = useState(null);
  const [approvedPurchaseList, setApprovedPurchaseList] = useState([]);
  const [approvedPurchaseLoading, setApprovedPurchaseLoading] = useState(false);
  const [approvedPurchasePage, setApprovedPurchasePage] = useState(1);
  const [approvedPurchaseHasMore, setApprovedPurchaseHasMore] = useState(false);
  const [approvedPurchaseLoadingMore, setApprovedPurchaseLoadingMore] = useState(false);
  const APPROVED_PURCHASE_PAGE_SIZE = 50;

  const { hasModuleAccess } = useModuleAccess();
  const canAccessPurchaseApprove = hasModuleAccess("Purchase Approve");

  const navigate = useNavigate();
  const [discount, setDiscount] = useState(0);
  const [adjustment, setAdjustment] = useState(0);
  const userId = localStorage.getItem("userId");

  const location = useLocation();
  const editId = location.state?.editId || location.state?.editData?.id || null;
  const isEdit = !!editId;
  const [editData, setEditData] = useState(null);
  const isStoreGenerated = Boolean(
    editData?.isStoreGenerated ?? editData?.isStoreGenrated,
  );
  const [loadingEdit, setLoadingEdit] = useState(false);
  const backDatePermission = usePermission("Lock Back Date Entry");
  const isBackDateLocked = backDatePermission.add || backDatePermission.edit;
  const todayStr = new Date().toISOString().split("T")[0];
  const [crCodes, setCrCodes] = useState([]);
  const [loadingCR, setLoadingCR] = useState(false);
  const [selectedCrCode, setSelectedCrCode] = useState(null);
  const [selectedCrId, setSelectedCrId] = useState(0);
  const [loadingCRItems, setLoadingCRItems] = useState(false);
  const [srCodes, setSrCodes] = useState([]);
  const [loadingSR, setLoadingSR] = useState(false);
  const [selectedSrId, setSelectedSrId] = useState(null);
  const [loadingSRItems, setLoadingSRItems] = useState(false);

  // Fetch full PO detail when editing
  useEffect(() => {
    if (!editId) return;
    setLoadingEdit(true);
    getautomanualpurchsaseid(editId)
      .then((res) => {
        const data = res?.data?.data || res?.data;
        setEditData(data || null);
      })
      .catch((err) => {
        console.error("Failed to fetch PO detail:", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Failed to load purchase order details.",
          confirmButtonColor: "#d33",
        });
      })
      .finally(() => setLoadingEdit(false));
  }, [editId]);

  // Prefill form/items once detail arrives
  useEffect(() => {
    if (!editData) return;

    setForm({
      voucher_no: editData.voucherNo || "",
      date: editData.voucherDate
        ? editData.voucherDate.split("/").reverse().join("-") // dd/mm/yyyy → yyyy-mm-dd
        : "",
      bill_no: editData.billno || "",
      supplier_id: editData.partyId || "",
      account_name: editData.partyName || "",
      invoice_type: editData.invoicetype || "Tax Invoice",
      remark: editData.remarks || "",
    });

    setDiscount(editData.discountper || 0);
    setAdjustment(editData.adjustamount || 0);

    setIsPurchaseApproved(!!editData.isPurchaseApprove);
    setSelectedApprovedPurchaseId(editData.purchaseApproveRequestId || null);
    setSelectedCrId(editData.crId || 0);
    setSelectedSrId(editData.storeRequisitionId || null);
    if (editData.crCode || editData.crcode) {
      setSelectedCrCode(editData.crCode || editData.crcode);
    }

    const prefilledItems = (editData.details || []).map((d) => ({
      id: d.id || 0,              // ← add this
      rawMaterialId: d.rawMaterialId || 0,
      rawMaterialCatId: d.rawMaterialCatId || 0,
      unitId: d.unitId || 0,
      item_name: d.rawMaterialName || "",
      hsc_sac: d.hsccode || "",
      cgst: d.cgst || 0,
      sgst: d.sgst || 0,
      igst: d.igst || 0,
      qty: d.qty ?? "",
      extraQty: d.extraQty ?? 0,
      remainingChefRequestedQty: d.remainingChefRequestedQty ?? 0,
      unit: d.unitName || "",
      price_per_unit: d.price ?? "",
      other_charges: d.othercharge || 0,
      total_price: String(d.total || 0),
      originalQty: d.qty || 0,
    }));

    setItems(prefilledItems);
  }, [editData]);

  useEffect(() => {
    if (!editData?.crId) return;
    const matched = crCodes.find(
      (cr) => Number(cr.id) === Number(editData.crId),
    );
    if (matched?.crcode) {
      setSelectedCrCode(matched.crcode);
      return;
    }
    if (loadingCR) return;

    let cancelled = false;
    GetAllChefReq(userId)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res?.data?.data) ? res.data.data : [];
        const found = list.find(
          (cr) => Number(cr.id) === Number(editData.crId),
        );
        if (found?.crcode) {
          setCrCodes((prev) =>
            prev.some((p) => Number(p.id) === Number(found.id))
              ? prev
              : [...prev, { id: found.id, crcode: found.crcode }],
          );
          setSelectedCrCode(found.crcode);
        }
      })
      .catch((err) => console.error("Fallback GetAllChefReq error:", err));

    return () => {
      cancelled = true;
    };
  }, [editData, crCodes, loadingCR, userId]);



  useEffect(() => {
    fetchSupplier();
    fetchCrCodes();
    fetchSrCodes();
  }, []);

  const fetchSrCodes = async () => {
    try {
      setLoadingSR(true);
      const res = await GetAllSrCodes(userId);
      setSrCodes(res?.data?.data || []);
    } catch (error) {
      console.log("fetchSrCodes error:", error);
    } finally {
      setLoadingSR(false);
    }
  };

  const fetchCrCodes = async () => {
    try {
      setLoadingCR(true);
      const res = await GetAllCrCodes(userId);
      setCrCodes(res?.data?.data || []);
    } catch (error) {
      console.log("fetchCrCodes error:", error);
    } finally {
      setLoadingCR(false);
    }
  };

  const fetchSupplier = async () => {
    try {
      const data = await OutsideContactName(3, userId);
      setSupplier(data?.data?.data["Party Details"] || []);
    } catch (error) {
      console.log(error);
    }
  };

  const handleFormChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };



  const mergeSourceItems = (prevItems, sourceKey, incomingItems = []) => {
    // 1. Remove previous contribution of sourceKey
    const cleaned = [];
    for (const item of prevItems) {
      if (item.sources?.[sourceKey]) {
        const nextSources = { ...item.sources };
        delete nextSources[sourceKey];
        const remainingKeys = Object.keys(nextSources);
        if (remainingKeys.length === 0) continue;

        const qty = remainingKeys.reduce(
          (s, k) => s + (parseFloat(nextSources[k].qty) || 0),
          0,
        );
        const extraQty = remainingKeys.reduce(
          (s, k) => s + (parseFloat(nextSources[k].extraQty) || 0),
          0,
        );
        const remainingChefRequestedQty = remainingKeys.reduce(
          (s, k) => s + (parseFloat(nextSources[k].remainingChefRequestedQty) || 0),
          0,
        );
        cleaned.push({
          ...item,
          source: remainingKeys[0],
          sources: nextSources,
          qty,
          extraQty,
          remainingChefRequestedQty,
          originalQty: qty,
          total_price: calcTotal(
            qty,
            item.price_per_unit,
            item.other_charges,
            item.cgst,
            item.sgst,
            item.igst,
          ),
        });
      } else if (item.source === sourceKey) {
        continue;
      } else {
        cleaned.push(item);
      }
    }

    // 2. Merge incomingItems by rawMaterialId
    const result = [...cleaned];
    for (const inc of incomingItems) {
      const incContrib = {
        qty: parseFloat(inc.qty) || 0,
        extraQty: parseFloat(inc.extraQty) || 0,
        remainingChefRequestedQty:
          parseFloat(inc.remainingChefRequestedQty) || 0,
      };
      const existingIdx =
        inc.rawMaterialId > 0
          ? result.findIndex(
              (r) => Number(r.rawMaterialId) === Number(inc.rawMaterialId),
            )
          : -1;

      if (existingIdx !== -1) {
        const existing = result[existingIdx];
        const nextQty = (parseFloat(existing.qty) || 0) + incContrib.qty;
        const nextExtra =
          (parseFloat(existing.extraQty) || 0) + incContrib.extraQty;
        const nextRem =
          (parseFloat(existing.remainingChefRequestedQty) || 0) +
          incContrib.remainingChefRequestedQty;
        const nextPrice = existing.price_per_unit || inc.price_per_unit;
        result[existingIdx] = {
          ...existing,
          qty: nextQty,
          extraQty: nextExtra,
          remainingChefRequestedQty: nextRem,
          originalQty: nextQty,
          price_per_unit: nextPrice,
          total_price: calcTotal(
            nextQty,
            nextPrice,
            existing.other_charges,
            existing.cgst,
            existing.sgst,
            existing.igst,
          ),
          sources: {
            ...(existing.sources ||
              (existing.source
                ? {
                    [existing.source]: {
                      qty: parseFloat(existing.qty) || 0,
                      extraQty: parseFloat(existing.extraQty) || 0,
                      remainingChefRequestedQty:
                        parseFloat(existing.remainingChefRequestedQty) || 0,
                    },
                  }
                : {})),
            [sourceKey]: incContrib,
          },
        };
      } else {
        result.push({
          ...inc,
          source: sourceKey,
          sources: { [sourceKey]: incContrib },
        });
      }
    }

    return result;
  };

  const handleCrCodeSelect = async (crcode) => {
    setSelectedCrCode(crcode || null);

    if (!crcode) {
      setSelectedCrId(0);
      setItems((prev) => mergeSourceItems(prev, "cr", []));
      return;
    }

    const matchedCr = crCodes.find((item) => item.crcode === crcode);
    setSelectedCrId(matchedCr?.id || 0);

    try {
      setLoadingCRItems(true);
      const res = await GetMaterialByCrcode(crcode, userId);
      const data = res?.data?.data;
      if (!data) return;

      const cr = Array.isArray(data) ? null : data;
      if (cr?.id) {
        setSelectedCrId(cr.id);
      }

      if (cr?.remarks) {
        setForm((prev) => ({ ...prev, remark: cr.remarks }));
      }

      const rawList = Array.isArray(data) ? data : data.details || [];
      const mapped = rawList.map((d) => {
        const qty = d.qty ?? "";
        const price = d.price ?? d.supplierRate ?? "";
        const cgst = d.cgst ?? 0;
        const sgst = d.sgst ?? 0;
        const igst = d.igst ?? 0;
        return {
          id: 0,
          source: "cr",
          rawMaterialId: d.rawMaterialId || d.materialId || 0,
          rawMaterialCatId: d.rawMaterialCatId || d.categoryId || 0,
          unitId: d.unitId || d.unit?.id || 0,
          item_name: d.rawMaterialName || d.materialName || "",
          hsc_sac: d.hsccode || d.hsc_sac || "",
          cgst,
          sgst,
          igst,
          qty,
          unit: d.unitName || d.unit?.nameEnglish || "",
          price_per_unit: price,
          other_charges: 0,
          total_price: calcTotal(qty, price, 0, cgst, sgst, igst),
          originalQty: d.qty ?? 0,
        };
      });

      setItems((prev) => mergeSourceItems(prev, "cr", mapped));
    } catch (error) {
      console.log("handleCrCodeSelect error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load materials for selected CR code.",
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setLoadingCRItems(false);
    }
  };

  const handleSrCodeSelect = async (srId) => {
    setSelectedSrId(srId || null);

    if (!srId) {
      setItems((prev) => mergeSourceItems(prev, "sr", []));
      return;
    }

    try {
      setLoadingSRItems(true);
      const res = await GetStoreReqById(srId);
      const data = res?.data?.data;
      if (!data) return;

      const sr = Array.isArray(data) ? null : data;
      if (sr?.remarks) {
        setForm((prev) => ({ ...prev, remark: sr.remarks }));
      }
      if (sr?.partyId) {
        setForm((prev) => ({
          ...prev,
          supplier_id: sr.partyId,
          account_name: sr.partyName || prev.account_name,
        }));
      }

      const rawList = Array.isArray(data) ? data : data.details || [];
      const mapped = rawList.map((d) => {
        const qty = d.qty ?? "";
        const price = d.price ?? d.supplierRate ?? "";
        const cgst = d.cgst ?? 0;
        const sgst = d.sgst ?? 0;
        const igst = d.igst ?? 0;
        return {
          id: 0,
          source: "sr",
          rawMaterialId: d.rawMaterialId || d.materialId || 0,
          rawMaterialCatId: d.rawMaterialCatId || d.categoryId || 0,
          unitId: d.unitId || d.unit?.id || 0,
          item_name: d.rawMaterialName || d.materialName || "",
          hsc_sac: d.hsccode || d.hsc_sac || "",
          cgst,
          sgst,
          igst,
          qty,
          extraQty: d.extraQty ?? 0,
          remainingChefRequestedQty:
            d.remainingChefReqQty ?? d.remainingChefRequestedQty ?? 0,
          unit: d.unitName || d.unit?.nameEnglish || "",
          price_per_unit: price,
          other_charges: 0,
          total_price: calcTotal(qty, price, 0, cgst, sgst, igst),
          originalQty: d.qty ?? 0,
        };
      });

      setItems((prev) => mergeSourceItems(prev, "sr", mapped));
    } catch (error) {
      console.log("handleSrCodeSelect error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load materials for selected SR code.",
        timer: 2000,
        showConfirmButton: false,
      });
    } finally {
      setLoadingSRItems(false);
    }
  };


  const fetchApprovedPurchases = (page = 0, append = false) => {
    page === 0 ? setApprovedPurchaseLoading(true) : setApprovedPurchaseLoadingMore(true);
    GetAllApprovedPurchase(userId, page, APPROVED_PURCHASE_PAGE_SIZE)
      .then((res) => {
        const data = res?.data?.data || {};
        const list = data.content || [];
        setApprovedPurchaseList((prev) => (append ? [...prev, ...list] : list));
        setApprovedPurchasePage(page);

        setApprovedPurchaseHasMore(data.last === false);
      })
      .catch(() => {
        setApprovedPurchaseList([]);
        setApprovedPurchaseHasMore(false);
      })
      .finally(() => {
        setApprovedPurchaseLoading(false);
        setApprovedPurchaseLoadingMore(false);
      });
  };


  useEffect(() => {
    if (isPurchaseApproved && approvedPurchaseList.length === 0) {
      fetchApprovedPurchases(0, false);
    }
  }, [isPurchaseApproved]);

  const handleTogglePurchaseApproved = (checked) => {
    setIsPurchaseApproved(checked);
    setSelectedApprovedPurchaseId(null);

    setDropdownPage(0);
    setMenuItems([]);
    setHasMore(false);
    FetchSearchDropdown(searchQuery, 1, false, checked);
  };



  const FetchSearchDropdown = (
    searchTerm = "",
    page = 1,
    append = false,
    purchaseApprovedOverride = isPurchaseApproved,
    purchaseApproveIdOverride = selectedApprovedPurchaseId,
  ) => {
    page === 1 ? setLoadingItems(true) : setLoadingMore(true);
    SearchRawMaterial(
      true,
      userId,
      page,
      DROPDOWN_PAGE_SIZE,
      searchTerm,
      undefined,
      purchaseApprovedOverride,
      purchaseApprovedOverride ? purchaseApproveIdOverride || "" : "",
    )
      .then((res) => {
        const data = res?.data?.data || {};
        const items = data["Raw Material Details"] || [];
        const total = data.totalItems || 0;
        setMenuItems((prev) => (append ? [...prev, ...items] : items));
        setDropdownPage(page);
        setHasMore(page * DROPDOWN_PAGE_SIZE < total);
      })
      .catch(() => { setMenuItems([]); setHasMore(false); })
      .finally(() => { setLoadingItems(false); setLoadingMore(false); });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        setDropdownPage(0); setMenuItems([]); setHasMore(false);
        FetchSearchDropdown(searchQuery, 1, false, isPurchaseApproved);
      } else {
        setMenuItems([]); setHasMore(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery, isPurchaseApproved]);


  useEffect(() => {
    if (!isPurchaseApproved) return;
    setDropdownPage(0);
    setMenuItems([]);
    setHasMore(false);
    FetchSearchDropdown(searchQuery, 1, false, true, selectedApprovedPurchaseId);
  }, [selectedApprovedPurchaseId]);


  const calcTotal = (qty, price, other, cgst, sgst, igst) => {
    const base = (parseFloat(qty) || 0) * (parseFloat(price) || 0);
    const otherAmt = parseFloat(other) || 0;
    const gstRate = (parseFloat(cgst) || 0) + (parseFloat(sgst) || 0) + (parseFloat(igst) || 0);
    return (base + otherAmt + (base * gstRate) / 100).toFixed(2);
  };

  const mapRawItemToRow = (rawItem, approved = isPurchaseApproved) => {
    const qty = approved ? (rawItem.closingStock ?? "") : "";
    const price = rawItem.supplierRate || rawItem.price || "";
    const cgst = rawItem.cgst || 0;
    const sgst = rawItem.sgst || 0;
    const igst = rawItem.igst || 0;
    return {
      rawMaterialId: rawItem.id || rawItem.rawMaterialId || 0,
      rawMaterialCatId:
        rawItem.rawMaterialCat?.id ||
        rawItem.rawMaterialCatId ||
        rawItem.categoryId ||
        0,
      item_name: rawItem.nameEnglish || "",
      hsc_sac: rawItem.hsc_sac || rawItem.hsn_sac || "",
      cgst,
      sgst,
      igst,
      qty,
      unit: rawItem.unit?.nameEnglish || rawItem.unit || "",
      unitId: rawItem.unitId || rawItem.unit?.id || 0,
      price_per_unit: price,
      other_charges: 0,
      total_price: calcTotal(qty, price, 0, cgst, sgst, igst),
    };
  };

  const handleSelectItem = (rawItem) => {
    setItems((prev) => [...prev, mapRawItemToRow(rawItem)]);
  };

  const handleApprovedPurchaseChange = async (val) => {
    setSelectedApprovedPurchaseId(val);
    if (!val) return;
    try {
      setLoadingItems(true);
      const res = await SearchRawMaterial(
        true,
        userId,
        1,
        1000,
        "",
        undefined,
        true,
        val,
      );
      const list = res?.data?.data?.["Raw Material Details"] || [];
      setMenuItems(list);
      setDropdownPage(1);
      setHasMore(false);
      setItems(list.map((rawItem) => mapRawItemToRow(rawItem, true)));
    } catch {
      setItems([]);
    } finally {
      setLoadingItems(false);
    }
  };
  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const updated = { ...item, [field]: value };
        if (field === "extraQty" && isStoreGenerated) {
          const baseQty = Number(
            item.remainingChefRequestedQty ?? item.originalQty ?? 0,
          );
          updated.qty = baseQty + (parseFloat(value) || 0);
        }
        updated.total_price = calcTotal(
          updated.qty, updated.price_per_unit, updated.other_charges,
          updated.cgst, updated.sgst, updated.igst,
        );
        return updated;
      }),
    );
  };

  const handleAddItem = (item, index = null) => {
    if (!item) return;
    if (index !== null) {
      setItems((prev) =>
        prev.map((it, i) =>
          i === index ? { ...item, originalQty: it.originalQty ?? it.qty } : it,
        ),
      );
    } else {
      setItems((prev) => [...prev, item]);
    }
    setEditingIndex(null);
    setEditingItem(null);
  };

  const handleDeleteItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + parseFloat(item?.total_price || 0),
    0,
  );
  const discountAmount =
    discountType === "percent"
      ? (totalAmount * (parseFloat(discount) || 0)) / 100
      : parseFloat(discount) || 0;
  const finalAmount =
    totalAmount - discountAmount + (parseFloat(adjustment) || 0);

  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!form.supplier_id) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Please select a supplier.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }


    if (isBackDateLocked && form.date && form.date < todayStr) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Back-dated entries are not allowed.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    if (items.length === 0) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Please add at least one item.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }

    if (isPurchaseApproved && !selectedApprovedPurchaseId) {
      Swal.fire({
        icon: "warning",
        title: "Validation",
        text: "Please select an approved purchase request.",
        confirmButtonColor: "#3085d6",
      });
      return;
    }


    try {
      setSaving(true);

      const payload = {
        id: isEdit ? (editData?.id ?? editId) : -1,
        crId: selectedCrId || 0,
        userId: parseInt(userId),
        partyId: form.supplier_id,
        voucherDate: form.date
          ? form.date.split("-").reverse().join("/")
          : "",
        billno: form.bill_no,
        invoicetype: form.invoice_type,
        remarks: form.remark,
        subamount: totalAmount,
        discountper: parseFloat(discount) || 0,
        discountval: discountAmount,
        adjustamount: parseFloat(adjustment) || 0,
        finalamount: finalAmount,
        status: isEdit ? (editData?.status || "PENDING") : "PENDING",
        sotId: null,
        eventId: null,
        isPurchaseApprove: isPurchaseApproved,
        isStoreGenerated,
        purchaseApproveRequestId: isPurchaseApproved ? selectedApprovedPurchaseId : 0,
        storeRequisitionId: selectedSrId || 0,
        details: items.map((item) => ({
          id: item.id || 0,           // ← was hardcoded 0
          rawMaterialId: item.rawMaterialId || 0,
          rawMaterialCatId: item.rawMaterialCatId || 0,
          unitId: item.unitId || 0,
          partyId: form.supplier_id,
          hsccode: item.hsc_sac || "",
          cgst: parseFloat(item.cgst) || 0,
          sgst: parseFloat(item.sgst) || 0,
          igst: parseFloat(item.igst) || 0,
          qty: parseFloat(item.qty) || 0,
          extraQty: isStoreGenerated ? parseFloat(item.extraQty) || 0 : 0,
          remainingChefRequestedQty: isStoreGenerated
            ? parseFloat(item.remainingChefRequestedQty) || 0
            : 0,
          price: parseFloat(item.price_per_unit) || 0,
          othercharge: parseFloat(item.other_charges) || 0,
          total: parseFloat(item.total_price) || 0,
        })),
      };

      const response = await AddAutoManualPOApi(payload);

      if (response?.data?.success === true) {
        await Swal.fire({
          icon: "success",
          title: "Success!",
          text: response?.data?.message || (isEdit
            ? "Auto Manual PO updated successfully."
            : "Auto Manual PO saved successfully."),
          confirmButtonColor: "#16a34a",
        });
        navigate("/stock-management/automanualpo");
      } else {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: response?.data?.message || "Something went wrong. Please try again.",
          confirmButtonColor: "#d33",
        });
      }
    } catch (error) {
      console.error("Save failed:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save auto manual PO. Please try again.",
        confirmButtonColor: "#d33",
      });
    } finally {
      setSaving(false);
    }
  };

  const fieldClass =
    "w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all";
  const labelClass =
    "text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 flex items-center gap-1.5";

  return (
    <Fragment>

      <Container>


        <div className="mx-auto space-y-5">

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-visible">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 rounded-t-2xl overflow-hidden">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-green-700">
                  <FileText size={17} className="text-white" />
                </div>
                <h2 className="text-green-900 font-bold text-base tracking-tight">
                  {isEdit ? (loadingEdit ? "Loading PO…" : "Edit Auto Manual PO") : "Auto manual PO Information"}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAccountModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <User size={16} /> Add Account
                </button>
                <button
                  onClick={() => setIsAddItemModalOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs font-bold transition-all hover:opacity-90 shadow-sm bg-primary"
                >
                  <Plus size={16} /> Add Item
                </button>
                <button
                  onClick={() => navigate("/stock-management/automanualpo")}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 transition-colors shadow-sm"
                >
                  <ArrowLeft size={16} /> Back
                </button>
              </div>
            </div>

            <div className="p-6 grid grid-cols-3 gap-x-6 gap-y-4">
              {isEdit && (
                <div>
                  <label className={labelClass}>
                    <Hash size={16} /> Voucher No.
                  </label>
                  <input
                    name="voucher_no"
                    disabled
                    value={form.voucher_no}
                    onChange={handleFormChange}
                    className={fieldClass}
                  />
                </div>
              )}
              <div>
                <label className={labelClass}>
                  <Calendar size={16} /> Date
                </label>
                <input
                  name="date"
                  type="date"
                  min={isBackDateLocked ? todayStr : undefined}
                  value={form.date}
                  onChange={handleFormChange}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  <Receipt size={16} /> Bill No.
                </label>
                <input
                  name="bill_no"
                  value={form.bill_no}
                  onChange={handleFormChange}
                  placeholder="Enter bill number"
                  className={fieldClass}
                />
              </div>

              {/* ── Account Name (Supplier) ── */}
              <div className="col-span-2">
                <label className={labelClass}>
                  <User size={16} /> Account Name (Supplier)
                </label>
                <Select
                  showSearch
                  allowClear
                  placeholder="Search supplier..."
                  style={{ width: "100%", height: "38px" }}
                  value={form.supplier_id || undefined}
                  onChange={(val, option) =>
                    setForm((prev) => ({
                      ...prev,
                      supplier_id: val,
                      account_name: option?.label || "",
                    }))
                  }
                  filterOption={(input, option) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                  }
                  options={supplier.map((s) => ({
                    value: s.id,
                    label: s.nameEnglish,
                  }))}
                  dropdownRender={(menu) => <>{menu}</>}
                />
              </div>

              <div>
                <label className={labelClass}>
                  <Tag size={16} /> Invoice Type
                </label>
                <select
                  name="invoice_type"
                  value={form.invoice_type}
                  onChange={handleFormChange}
                  className={fieldClass}
                >
                  <option>Tax Invoice</option>
                  <option>Retail Invoice</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>
                  <Hash size={16} /> Chef Requisition
                </label>
                <Select
                  showSearch
                  allowClear
                  placeholder="Select CR code"
                  style={{ width: "100%", height: "38px" }}
                  value={selectedCrCode || undefined}
                  onChange={handleCrCodeSelect}
                  disabled={isEdit}
                  loading={loadingCR}
                  filterOption={(input, option) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                  }
                  options={crCodes.map((cr) => ({
                    value: cr.crcode,
                    label: cr.crcode,
                  }))}
                />
                {loadingCRItems && (
                  <p className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                    <span className="inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                    Loading materials…
                  </p>
                )}
                {!isEdit && crCodes.length === 0 && !loadingCR && (
                  <p className="text-xs text-gray-400 mt-1">No CR Codes available</p>
                )}
              </div>
              <div>
                <label className={labelClass}>
                  <Hash size={16} /> Store Requisition
                </label>
                <Select
                  showSearch
                  allowClear
                  placeholder="Select SR code"
                  style={{ width: "100%", height: "38px" }}
                  value={selectedSrId || undefined}
                  onChange={handleSrCodeSelect}
                  disabled={isEdit}
                  loading={loadingSR}
                  filterOption={(input, option) =>
                    option?.label?.toLowerCase().includes(input.toLowerCase())
                  }
                  options={srCodes.map((sr) => ({
                    value: sr.id,
                    label: sr.crcode,
                  }))}
                />
                {loadingSRItems && (
                  <p className="text-xs text-blue-500 mt-1 flex items-center gap-1">
                    <span className="inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                    Loading materials…
                  </p>
                )}
              </div>
              <div>
                {canAccessPurchaseApprove && (
                  <div>

                    <label className={labelClass}>
                      <Tag size={16} /> Purchase Approved
                    </label>
                    <div className="flex items-center h-9">
                      <Switch
                        checked={isPurchaseApproved}
                        disabled={isStoreGenerated}
                        onChange={handleTogglePurchaseApproved}
                      />
                      <span className="ml-2 text-xs text-slate-500">
                        {isPurchaseApproved ? "On" : "Off"}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {isPurchaseApproved && (
                <div className="col-span-2">
                  <label className={labelClass}>
                    <FileText size={16} /> Approved Purchase Request
                    <span className="text-red-500">*</span>
                  </label>
                  <Select
                    showSearch={false}
                    placeholder="Select approved purchase request..."
                    style={{ width: "100%", height: "38px" }}
                    value={selectedApprovedPurchaseId || undefined}
                    loading={approvedPurchaseLoading}
                    status={!selectedApprovedPurchaseId ? "warning" : ""}
                    onChange={handleApprovedPurchaseChange}

                    options={approvedPurchaseList.map((p) => ({
                      value: p.id,
                      label: `${p.requestCode || `Request #${p.id}`}${p.startDate ? ` (${p.startDate}${p.endDate && p.endDate !== p.startDate ? " – " + p.endDate : ""})` : ""
                        }`,
                    }))}

                    onPopupScroll={(e) => {
                      const target = e.target;
                      if (
                        target.scrollTop + target.offsetHeight >= target.scrollHeight - 10 &&
                        approvedPurchaseHasMore &&
                        !approvedPurchaseLoadingMore
                      ) {
                        FetchSearchDropdown(searchQuery, dropdownPage + 1, true, isPurchaseApproved, selectedApprovedPurchaseId);
                      }
                    }}
                    notFoundContent={
                      approvedPurchaseLoading
                        ? "Loading..."
                        : "No approved requests found"
                    }
                    dropdownRender={(menu) => (
                      <>
                        {menu}
                        {approvedPurchaseLoadingMore && (
                          <div className="text-center text-xs text-slate-400 py-2">
                            Loading more…
                          </div>
                        )}
                      </>
                    )}
                  />
                </div>
              )}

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

          {/* ── Purchase Details Card ── */}
          {/* ── Purchase Details Card ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary">
                  <ShoppingCart size={17} className="text-white" />
                </div>
                <h2 className="text-primary font-bold text-base tracking-tight">
                  Auto Manual PO Details
                </h2>
                {items.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">
                    {items.length} item{items.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-white text-xs font-bold transition-all hover:opacity-90 shadow-sm disabled:opacity-60"
                style={{ background: "linear-gradient(135deg, #16a34a, #15803d)" }}
              >
                <Save size={15} />
                {saving ? "Saving…" : isEdit ? "Update" : "Save"}
              </button>
            </div>

            {/* Search Bar */}
            <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-100 flex items-center gap-3">
              <div className="relative w-full max-w-md">
                <Select
                  showSearch
                  placeholder="Search & add item..."
                  value={undefined}
                  filterOption={false}
                  onSearch={(val) => setSearchQuery(val)}
                  onDropdownVisibleChange={(open) => {
                    if (open && menuItems.length === 0) FetchSearchDropdown("", 1, false, isPurchaseApproved);
                  }}
                  onSelect={(value, option) => {
                    handleSelectItem(option.raw);
                    setSearchQuery("");
                  }}
                  notFoundContent={loadingItems ? "Loading..." : searchQuery ? "No items found" : "Start typing or select item"}
                  style={{ width: "100%", maxWidth: "400px" }}
                  options={menuItems.map((item) => ({
                    value: item.id,
                    label: (
                      <div className="flex justify-between">
                        <span>{item.nameEnglish}</span>
                        {item.supplierRate > 0 && <span className="text-xs text-gray-400">₹{item.supplierRate}</span>}
                      </div>
                    ),
                    raw: item,
                  }))}
                  onPopupScroll={(e) => {
                    const target = e.target;
                    if (target.scrollTop + target.offsetHeight >= target.scrollHeight - 10 && hasMore && !loadingMore) {
                      FetchSearchDropdown(searchQuery, dropdownPage + 1, true);
                    }
                  }}
                />
                {loadingItems && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="w-3.5 h-3.5 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    {[
                      "#",
                      "Item Name",
                      "HSC/SAC",
                      "CGST%",
                      "SGST%",
                      "IGST%",
                      ...(isStoreGenerated ? ["Chef Req. Qty", "Extra Qty"] : []),
                      "total Qty",
                      "Unit",
                      "Price/Unit",
                      "Other ₹",
                      "GST Amt",
                      "Total",
                      "",
                    ].map((h) => (
                      <th key={h} className="px-3 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={isStoreGenerated ? 15 : 13} className="px-4 py-14 text-center text-slate-400 text-sm">
                        <div className="flex flex-col items-center gap-2">
                          <Package size={36} className="text-slate-200" />
                          <p className="font-medium text-slate-400">No items added yet</p>
                          <p className="text-xs text-slate-300">Use the search bar above to add items</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    items.map((item, i) => {
                      if (!item) return null; // skip any corrupted/undefined row entirely
                      const base = (parseFloat(item.qty) || 0) * (parseFloat(item.price_per_unit) || 0);
                      const gstRate = (parseFloat(item.cgst) || 0) + (parseFloat(item.sgst) || 0) + (parseFloat(item.igst) || 0);
                      const gstAmt = (base * gstRate) / 100;
                      return (
                        <tr key={i} className="border-b border-slate-50 hover:bg-blue-50/20 transition-colors group">
                          <td className="px-3 py-2 text-xs text-slate-400 font-medium w-8">{i + 1}</td>
                          <td className="px-3 py-2 min-w-[160px]"><span className="font-semibold text-slate-800 text-sm">{item.item_name}</span></td>
                          <td className="px-1 py-2 w-24">
                            <input type="text" value={item.hsc_sac} onChange={(e) => updateItem(i, "hsc_sac", e.target.value)} placeholder="—"
                              className="w-full px-2 py-1.5 text-sm border border-transparent rounded-lg bg-transparent hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-1 focus:ring-blue-300 transition-all text-left" />
                          </td>
                          {["cgst", "sgst", "igst"].map((tax) => (
                            <td key={tax} className="px-1 py-2 w-16">
                              <input type="number" value={item[tax]} onChange={(e) => updateItem(i, tax, e.target.value)} placeholder="0"
                                className="w-full px-2 py-1.5 text-sm border border-transparent rounded-lg bg-transparent hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-1 focus:ring-blue-300 transition-all text-center" />
                            </td>
                          ))}

                          {isStoreGenerated && (
                            <>
                              <td className="px-2 py-2 w-24 text-center">
                                <span className="inline-block px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700">
                                  {item.remainingChefRequestedQty ?? 0}
                                </span>
                              </td>
                              <td className="px-1 py-2 w-20">
                                <input
                                  type="tel"
                                  value={item.extraQty ?? ""}
                                  onChange={(e) => updateItem(i, "extraQty", e.target.value)}
                                  placeholder="0"
                                  className="w-full px-2 py-1.5 text-sm border border-slate-200 rounded-lg bg-white hover:border-slate-300 focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-300 transition-all text-center"
                                />
                              </td>
                            </>
                          )}
                          <td className="px-1 py-2 w-20">
                            <input type="tel" value={item.qty} readOnly={isStoreGenerated} disabled={isStoreGenerated} onChange={(e) => updateItem(i, "qty", e.target.value)} placeholder="0"
                              className={`w-full px-2 py-1.5 text-sm border rounded-lg text-center transition-all focus:outline-none focus:ring-1 ${isStoreGenerated ? "border-slate-200 bg-slate-100 text-slate-500 cursor-not-allowed" : !item.qty ? "border-amber-300 bg-amber-50 text-amber-700 placeholder-amber-400" : "border-transparent bg-transparent hover:border-slate-200 hover:bg-slate-50 focus:border-blue-400 focus:bg-white focus:ring-blue-300"}`} />
                          </td>
                          <td className="px-3 py-2 w-20"><span className="text-xs text-slate-500 font-medium">{item.unit || "—"}</span></td>
                          <td className="px-1 py-2 w-28">
                            <input type="tel" value={item.price_per_unit} onChange={(e) => updateItem(i, "price_per_unit", e.target.value)} placeholder="0.00"
                              className={`w-full px-2 py-1.5 text-sm border rounded-lg text-center transition-all focus:outline-none focus:ring-1 ${!item.price_per_unit ? "border-amber-300 bg-amber-50 text-amber-700 placeholder-amber-400" : "border-transparent bg-transparent hover:border-slate-200 hover:bg-slate-50 focus:border-blue-400 focus:bg-white focus:ring-blue-300"}`} />
                          </td>
                          <td className="px-1 py-2 w-24">
                            <input type="number" value={item.other_charges} onChange={(e) => updateItem(i, "other_charges", e.target.value)} placeholder="0"
                              className="w-full px-2 py-1.5 text-sm border border-transparent rounded-lg bg-transparent hover:border-slate-200 hover:bg-slate-50 focus:outline-none focus:border-blue-400 focus:bg-white focus:ring-1 focus:ring-blue-300 transition-all text-center" />
                          </td>
                          <td className="px-3 py-2 w-24">
                            <span className={`text-xs font-semibold ${gstAmt > 0 ? "text-orange-500" : "text-slate-300"}`}>
                              {gstAmt > 0 ? `₹ ${gstAmt.toFixed(2)}` : "—"}
                            </span>
                          </td>
                          <td className="px-3 py-2 w-28">
                            <span className={`text-sm font-bold ${parseFloat(item.total_price) > 0 ? "text-blue-700" : "text-slate-300"}`}>
                              ₹ {parseFloat(item.total_price || 0).toFixed(2)}
                            </span>
                          </td>
                          <td className="px-3 py-2 w-10">
                            <button onClick={() => handleDeleteItem(i)}
                              className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                              <Trash2 size={13} className="text-red-500" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>

                {/* Table footer totals row */}
                {items.length > 0 && (() => {
                  const totalGst = items.reduce((s, item) => {
                    const base = (parseFloat(item.qty) || 0) * (parseFloat(item.price_per_unit) || 0);
                    const gstRate = (parseFloat(item.cgst) || 0) + (parseFloat(item.sgst) || 0) + (parseFloat(item.igst) || 0);
                    return s + (base * gstRate) / 100;
                  }, 0);
                  const totalOther = items.reduce((s, item) => s + (parseFloat(item?.other_charges) || 0), 0);
                  return (
                    <tfoot>
                      <tr className="bg-slate-50/80 border-t border-slate-200">
                        <td colSpan={9} className="px-3 py-2 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Totals</td>
                        <td className="px-3 py-2 text-xs font-bold text-slate-700 text-center">₹ {totalOther.toFixed(2)}</td>
                        <td className="px-3 py-2 text-xs font-bold text-orange-500">₹ {totalGst.toFixed(2)}</td>
                        <td className="px-3 py-2 text-sm font-bold text-blue-700">₹ {totalAmount.toFixed(2)}</td>
                        <td />
                      </tr>
                    </tfoot>
                  );
                })()}
              </table>
            </div>

            {/* Summary Footer */}
            {items.length > 0 && (
              <div className="border-t border-slate-100 bg-slate-50/50">
                <div className="flex justify-end">
                  <div className="w-80 divide-y divide-slate-100">
                    <div className="flex items-center justify-between px-6 py-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sub Total</span>
                      <span className="text-sm font-bold text-slate-800">₹ {totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="flex flex-col gap-2 px-6 py-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Discount</span>
                      <div className="flex items-center w-full gap-2">
                        <div className="flex rounded-lg border border-slate-200 overflow-hidden text-xs font-semibold">
                          <button onClick={() => { setDiscountType("percent"); setDiscount(0); }}
                            className={`px-2 py-1 transition-colors ${discountType === "percent" ? "bg-blue-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}>%</button>
                          <button onClick={() => { setDiscountType("amount"); setDiscount(0); }}
                            className={`px-2 py-1 transition-colors ${discountType === "amount" ? "bg-blue-500 text-white" : "bg-white text-slate-500 hover:bg-slate-50"}`}>₹</button>
                        </div>
                        <input type="tel" value={discount} onChange={(e) => setDiscount(e.target.value)}
                          className="w-24 px-2 py-1 text-xs text-start rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400" />
                        <span className="text-sm font-semibold text-red-500">- ₹ {discountAmount.toFixed(2)}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between px-6 py-3">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Adjustment</span>
                      <input type="tel" value={adjustment} onChange={(e) => setAdjustment(e.target.value)}
                        className="w-24 px-2 py-1 text-xs text-right rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400" />
                    </div>
                    <div className="flex items-center justify-between px-6 py-4 rounded-b-2xl"
                      style={{ background: "linear-gradient(135deg, #0f766e 0%, #0d9488 100%)" }}>
                      <span className="text-xs font-bold text-white uppercase tracking-wider">Final Amount</span>
                      <span className="text-lg font-black text-white">₹ {finalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Add New Supplier Modal */}
        <AddContactName
          isModalOpen={isAccountModalOpen}
          setIsModalOpen={setIsAccountModalOpen}
          contactTypeId={3}
          onClose={() => setIsAccountModalOpen(false)}
          refreshData={fetchSupplier}
          concatId={3}
        />

        <AddRawMaterial
          isOpen={isAddItemModalOpen}
          onClose={() => setIsAddItemModalOpen(false)}
          setIsModalOpen={setIsAddItemModalOpen}
          refreshData={handleAddItem}
        />

      </Container>

    </Fragment>

  );
};

export default AddAutoManualPO;
