import React, { useState, useEffect, useRef, useCallback } from "react";
import { Modal, Select } from "antd";
import { Plus } from "lucide-react";
import {
  SearchRawMaterial,
  GetRawMaterialcategory,
} from "@/services/apiServices";
import AddRawMaterialModal from "@/partials/modals/add-raw-material/AddRawMaterial";
import AddRawMaterialCategory from "@/partials/modals/raw-material-category/AddRawMaterial";

const AddRawMaterial = ({
  isOpen,
  onClose,
  onSave,
  agencies,
  unit,
  eventFunctions = [],
  existingMaterials = [],
}) => {
  const existingIds = new Set(
    existingMaterials
      .filter((m) => !m.isNewRow && m.rawMaterialId)
      .map((m) => m.rawMaterialId),
  );
  const existingNames = new Set(
    existingMaterials.map((m) => (m.material || "").trim().toLowerCase()),
  );

  const isAlreadyAdded = (item) => {
    const itemName = (item.nameEnglish || item.name || "").trim().toLowerCase();
    return existingIds.has(item.id) || existingNames.has(itemName);
  };
  const userId = localStorage.getItem("userId");

  // ── Category & Search state ──
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState(null); // { id, name }
  const debounceRef = useRef(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isAddCatModalOpen, setIsAddCatModalOpen] = useState(false);
  const [isAddRawModalOpen, setIsAddRawModalOpen] = useState(false);
  // ── Form fields ──
  const [eventFunctionId, setEventFunctionId] = useState(0);
  const [qty, setQty] = useState("");
  const [unitId, setUnitId] = useState(unit[0]?.id || 1);
  const [errors, setErrors] = useState({});

  const fetchCategories = useCallback(async () => {
    try {
      const res = await GetRawMaterialcategory(userId);
      const list = res?.data?.data?.["Raw Material Category Details"] || [];
      setCategories(list);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    }
  }, [userId]);

  const fetchItems = useCallback(
    async (
      term = "",
      targetPage = 1,
      append = false,
      catId = categoryId,
    ) => {
      targetPage === 1 ? setIsSearching(true) : setLoadingMore(true);
      try {
        const res = await SearchRawMaterial(
          true,
          userId,
          targetPage,
          20,
          term.trim(),
          undefined,
          false,
          "",
          catId || 0,
        );
        const data = res?.data?.data || {};
        const items = data["Raw Material Details"] || [];
        const total = data.totalItems ?? items.length;
        setSearchResults((prev) => {
          if (!append) return items;
          const seen = new Set(prev.map((i) => i.id));
          return [...prev, ...items.filter((i) => !seen.has(i.id))];
        });
        setPage(targetPage);
        setHasMore(targetPage * 20 < total);
      } catch (err) {
        console.error("Search error:", err);
        if (!append) setSearchResults([]);
        setHasMore(false);
      } finally {
        setIsSearching(false);
        setLoadingMore(false);
      }
    },
    [userId, categoryId],
  );

  useEffect(() => {
    if (!isOpen) {
      setCategoryId(0);
      setSearchTerm("");
      setSearchResults([]);
      setPage(1);
      setHasMore(false);
      setShowDropdown(false);
      setSelectedMaterial(null);
      setEventFunctionId(0);
      setQty("");
      setUnitId(unit[0]?.id || 1);
      setErrors({});
    } else {
      fetchCategories();
      fetchItems("", 1, false, 0);
      if (eventFunctions.length === 1) {
        setEventFunctionId(eventFunctions[0].eventFunctionId);
      } else {
        setEventFunctionId(0);
      }
    }
  }, [isOpen]);


  useEffect(() => {
    if (unit.length > 0 && !unitId) {
      setUnitId(unit[0].id);
    }
  }, [unit]);


  const handleSearchInput = (value) => {
    setSearchTerm(value);
    setSelectedMaterial(null);
    setErrors((prev) => ({ ...prev, material: "" }));

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      fetchItems(value, 1, false, categoryId);
    }, 350);
  };

  const handleCategoryChange = (val) => {
    const nextCatId = val ?? 0;
    setCategoryId(nextCatId);
    setSelectedMaterial(null);
    setSearchTerm("");
    fetchItems("", 1, false, nextCatId);
  };

  const handleSelectMaterial = (item) => {
    if (isAlreadyAdded(item)) {
      setErrors((prev) => ({
        ...prev,
        material: "This material is already added.",
      }));
      setShowDropdown(false);
      return;
    }

    const nativeUnitId = item.unit?.id || item.units?.id || unitId;
    const catId = item.rawMaterialCat?.id || categoryId || 0;
    const catObj =
      item.rawMaterialCat ||
      categories.find((c) => Number(c.id) === Number(catId)) ||
      null;

    setSelectedMaterial({
      id: item.id,
      name: item.nameEnglish || item.name || "",
      unitId: nativeUnitId,
      unitName: item.unit?.nameEnglish || item.units?.nameEnglish || "",
      unitHierarchy: item.unitHierarchy || null,
      supplierRate: item.supplierRate || 0,
      categoryId: catId,
      categoryObj: catObj,
    });
    setSearchTerm(item.nameEnglish || item.name || "");

    // ✅ default the dropdown to the item's own unit, not the hierarchy's parent
    setUnitId(nativeUnitId);
    setShowDropdown(false);
    setErrors((prev) => ({ ...prev, material: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!selectedMaterial) newErrors.material = "Please select an item";
    if (!eventFunctionId)
      newErrors.eventFunctionId = "Please select a function";
    if (!qty || parseFloat(qty) <= 0)
      newErrors.qty = "Qty must be greater than 0";
    if (!unitId) newErrors.unitId = "Please select a unit";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const getRatePerUnit = (baseRate, hierarchy, nativeUnitId, targetUnitId) => {
    if (!hierarchy || nativeUnitId === targetUnitId) return baseRate;

    // price per parent unit
    let pricePerParent;
    if (nativeUnitId === hierarchy.unitId) {
      pricePerParent = baseRate;
    } else {
      const nativeChild = hierarchy.children?.find((c) => c.unitId === nativeUnitId);
      pricePerParent = nativeChild?.equivalentValue
        ? baseRate * nativeChild.equivalentValue
        : baseRate;
    }

    // price per target unit
    if (targetUnitId === hierarchy.unitId) {
      return pricePerParent;
    }
    const targetChild = hierarchy.children?.find((c) => c.unitId === targetUnitId);
    return targetChild?.equivalentValue
      ? pricePerParent / targetChild.equivalentValue
      : pricePerParent;
  };


  const convertQtyBetweenUnits = (hierarchy, qtyValue, fromUnitId, toUnitId) => {
    if (!hierarchy || fromUnitId === toUnitId) return qtyValue;

    // Step 1: convert `fromUnitId` qty into parent-unit terms
    let qtyInParent;
    if (fromUnitId === hierarchy.unitId) {
      qtyInParent = qtyValue;
    } else {
      const fromChild = hierarchy.children?.find((c) => c.unitId === fromUnitId);
      qtyInParent = fromChild?.equivalentValue
        ? qtyValue / fromChild.equivalentValue
        : qtyValue;
    }

    // Step 2: convert parent-unit terms into `toUnitId`
    if (toUnitId === hierarchy.unitId) {
      return qtyInParent;
    }
    const toChild = hierarchy.children?.find((c) => c.unitId === toUnitId);
    return toChild?.equivalentValue
      ? qtyInParent * toChild.equivalentValue
      : qtyInParent;
  };

  const getEffectiveRate = () => {
    const baseRate = selectedMaterial?.supplierRate || 0;
    const hierarchy = selectedMaterial?.unitHierarchy;
    const nativeUnitId = selectedMaterial?.unitId;

    if (!hierarchy || !nativeUnitId) return baseRate;
    return getRatePerUnit(baseRate, hierarchy, nativeUnitId, Number(unitId));
  };

  const effectiveRate = getEffectiveRate();

  const handleSave = () => {
    if (!validate()) return;

    const hierarchyUnits = selectedMaterial?.unitHierarchy
      ? [
        {
          unitId: selectedMaterial.unitHierarchy.unitId,
          nameEnglish: selectedMaterial.unitHierarchy.nameEnglish,
        },
        ...(selectedMaterial.unitHierarchy.children || []),
      ]
      : unit.map((u) => ({ unitId: u.id, nameEnglish: u.nameEnglish }));

    const selectedUnitObj = hierarchyUnits.find(
      (u) => u.unitId === Number(unitId),
    );

    const supplierRate = getEffectiveRate(); // ← was: selectedMaterial?.supplierRate || 0
    const parsedQty = parseFloat(qty) || 0;

    const newRowData = {
      rowKey: `new_${Date.now()}_${Math.random()}`,
      id: Date.now(),
      rawMaterialId: selectedMaterial.id || null,
      material: selectedMaterial.name,
      qty: parsedQty,
      finalQty: parsedQty,
      finalQtyInput: String(parsedQty),
      total: supplierRate * parsedQty,
      basePricePerUnit: supplierRate,
      unit: selectedUnitObj?.nameEnglish || selectedMaterial.unitName || "KG",
      unitId: Number(unitId),
      units: {
        id: Number(unitId),
        nameEnglish: selectedUnitObj?.nameEnglish || "",
      },
      unitHierarchyDto: selectedMaterial.unitHierarchy || null,
      agency: "",
      supplierId: 0,
      place: "",
      placeId: 0,
      date: null,
      eventFunctionId,
      rawMaterialCategoryId: selectedMaterial.categoryId || 0,
      rawMaterialCategory: selectedMaterial.categoryObj || null,
      isNewRow: true,
      eventRawMaterialFunctions: [],
    };

    onSave(newRowData);
    onClose();
  };

  return (
    <Modal
      title={
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold">Add Extra Item</span>
        </div>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={480}
      centered
    >
      <div className="space-y-5 mt-6">
        {/* ── Category Filter ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <div className="flex items-center gap-2">
            <Select
              showSearch
              allowClear
              className="flex-1"
              placeholder="All Categories"
              optionFilterProp="label"
              value={categoryId}
              onChange={handleCategoryChange}
              options={[
                { value: 0, label: "All Categories" },
                ...categories.map((cat) => ({
                  value: cat.id,
                  label: cat.nameEnglish || cat.name || "",
                })),
              ]}
            />
            <button
              type="button"
              onClick={() => setIsAddCatModalOpen(true)}
              title="Add Category"
              className="h-8 w-8 flex-shrink-0 rounded-md bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Item Name <span className="text-red-500">*</span>
          </label>
          <div className="flex items-center gap-2">
            <Select
              showSearch
              className="flex-1"
              placeholder="Search item..."
              value={selectedMaterial?.id || undefined}
              filterOption={false}
              onSearch={handleSearchInput}
              onDropdownVisibleChange={(open) => {
                if (open && searchResults.length === 0) {
                  fetchItems(searchTerm, 1, false, categoryId);
                }
              }}
              onPopupScroll={(e) => {
                const target = e.target;
                if (
                  target.scrollTop + target.offsetHeight >=
                    target.scrollHeight - 10 &&
                  hasMore &&
                  !isSearching &&
                  !loadingMore
                ) {
                  fetchItems(searchTerm, page + 1, true, categoryId);
                }
              }}
              onChange={(value) => {
                const item = searchResults.find((r) => r.id === value);
                if (item) handleSelectMaterial(item);
              }}
              notFoundContent={isSearching ? "Searching..." : "No items found"}
              status={errors.material ? "error" : ""}
              options={searchResults.map((item) => ({
                label: `${item.nameEnglish || item.name}${item.units?.nameEnglish ? ` (${item.units.nameEnglish})` : ""}${isAlreadyAdded(item) ? " - Already added" : ""}`,
                value: item.id,
                disabled: isAlreadyAdded(item),
              }))}
              dropdownRender={(menu) => (
                <>
                  {menu}
                  {loadingMore && (
                    <div className="text-center text-xs text-gray-400 py-2">
                      Loading more…
                    </div>
                  )}
                </>
              )}
            />
            <button
              type="button"
              onClick={() => setIsAddRawModalOpen(true)}
              title="Add Raw Material"
              className="h-8 w-8 flex-shrink-0 rounded-md bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700"
            >
              <Plus size={16} />
            </button>
          </div>
          {errors.material && (
            <p className="text-red-500 text-xs mt-1">{errors.material}</p>
          )}
        </div>

        {/* ── Function Name ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Function Name <span className="text-red-500">*</span>
          </label>
          <select
            className={`w-full border ${errors.eventFunctionId ? "border-red-500" : "border-gray-300"} rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400`}
            value={eventFunctionId}
            onChange={(e) => {
              setEventFunctionId(Number(e.target.value));
              setErrors((prev) => ({ ...prev, eventFunctionId: "" }));
            }}
          >
            <option value={0}>Select Function</option>
            {eventFunctions.map((func) => (
              <option key={func.eventFunctionId} value={func.eventFunctionId}>
                {func.functionName}
              </option>
            ))}
          </select>
          {errors.eventFunctionId && (
            <p className="text-red-500 text-xs mt-1">
              {errors.eventFunctionId}
            </p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Unit <span className="text-red-500">*</span>
          </label>
          <select
            className={`w-full border ${errors.unitId ? "border-red-500" : "border-gray-300"} rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400`}
            value={unitId}
            onChange={(e) => {
              const newUnitId = Number(e.target.value);
              const hierarchy = selectedMaterial?.unitHierarchy;

              if (hierarchy && qty) {
                const converted = convertQtyBetweenUnits(
                  hierarchy,
                  parseFloat(qty),
                  Number(unitId),
                  newUnitId,
                );
                setQty(String(converted));
              }

              setUnitId(newUnitId);
              setErrors((prev) => ({ ...prev, unitId: "" }));
            }}
          >
            {selectedMaterial?.unitHierarchy
              ? [
                // Parent unit
                {
                  unitId: selectedMaterial.unitHierarchy.unitId,
                  nameEnglish: selectedMaterial.unitHierarchy.nameEnglish,
                },
                // Children units
                ...(selectedMaterial.unitHierarchy.children || []),
              ].map((u) => (
                <option key={u.unitId} value={u.unitId}>
                  {u.nameEnglish}
                </option>
              ))
              : unit.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nameEnglish}
                </option>
              ))}
          </select>
          {errors.unitId && (
            <p className="text-red-500 text-xs mt-1">{errors.unitId}</p>
          )}
        </div>

        {/* ── Qty ── */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Qty <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            className={`w-full border ${errors.qty ? "border-red-500" : "border-gray-300"} rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400`}
            value={qty}
            onChange={(e) => {
              setQty(e.target.value);
              setErrors((prev) => ({ ...prev, qty: "" }));
            }}
            placeholder="Enter quantity"
          />
          {selectedMaterial && qty && parseFloat(qty) > 0 && (
            <p className="text-xs font-bold text-green-700 mt-1">
              Rate: ₹{effectiveRate.toFixed(2)} /{" "}
              {
                [
                  {
                    unitId: selectedMaterial?.unitHierarchy?.unitId,
                    nameEnglish: selectedMaterial?.unitHierarchy?.nameEnglish,
                  },
                  ...(selectedMaterial?.unitHierarchy?.children || []),
                ].find((u) => u.unitId === Number(unitId))?.nameEnglish || ""
              }
              {" — Total: ₹"}
              {(effectiveRate * parseFloat(qty)).toFixed(2)}
            </p>
          )}
          {errors.qty && (
            <p className="text-red-500 text-xs mt-1">{errors.qty}</p>
          )}
        </div>

        {/* ── Unit ── */}

        {/* ── Actions ── */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
          >
            Close
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
          >
            Add Item
          </button>
        </div>
      </div>

      <AddRawMaterialCategory
        isOpen={isAddCatModalOpen}
        onClose={() => setIsAddCatModalOpen(false)}
        refreshData={fetchCategories}
      />
      <AddRawMaterialModal
        isOpen={isAddRawModalOpen}
        onClose={() => setIsAddRawModalOpen(false)}
        setIsModalOpen={setIsAddRawModalOpen}
        refreshData={(newItem) => {
          fetchItems(searchTerm, 1, false, categoryId);
          if (newItem?.id) {
            handleSelectMaterial(newItem);
          }
        }}
      />
    </Modal>
  );
};

export default AddRawMaterial;
