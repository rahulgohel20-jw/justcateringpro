import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Container } from "@/components/container";
import { FormattedMessage } from "react-intl";
import { InputNumber, Modal, Select, Table, message } from "antd";
import {
  SearchRawMaterial,
  GetMenuItemsByRawMaterial,
  ChangeMenuItemRawMaterial,
} from "@/services/apiServices";
import NoData from "../../../components/Nodata";

const RAW_MATERIAL_PAGE_SIZE = 100;
const SEARCH_DEBOUNCE_MS = 350;

// Set to true only if testing offline without backend
const USE_STATIC_MENU_ITEM_DATA = false;

const STATIC_MENU_ITEMS = [
  { menuItemId: 101, menuItemName: "Dal Tadka", qty: 0.25, unitName: "KG", rate: 25 },
  { menuItemId: 102, menuItemName: "Paneer Butter Masala", qty: 0.15, unitName: "KG", rate: 25 },
  { menuItemId: 103, menuItemName: "Jeera Rice", qty: 0.2, unitName: "KG", rate: 25 },
  { menuItemId: 104, menuItemName: "Veg Biryani", qty: 0.3, unitName: "KG", rate: 25 },
  { menuItemId: 105, menuItemName: "Gulab Jamun", qty: 50, unitName: "GM", rate: 0.05 },
  { menuItemId: 106, menuItemName: "Chole Masala", qty: 0.18, unitName: "KG", rate: 25 },
  { menuItemId: 107, menuItemName: "Mix Veg Curry", qty: 0.22, unitName: "KG", rate: 25 },
  { menuItemId: 108, menuItemName: "Tomato Soup", qty: 100, unitName: "ML", rate: 0.2 },
];

const isAbortError = (err) =>
  err?.name === "CanceledError" ||
  err?.name === "AbortError" ||
  err?.code === "ERR_CANCELED";

const mapRawMaterialResponse = (res) => {
  const data = res?.data?.data || {};
  const list =
    data["Raw Material Details"] ||
    (Array.isArray(data) ? data : []);
  const total = data.totalItems ?? res?.data?.totalItems ?? null;
  const options = list.map((item) => ({
    value: item.id,
    label: item.nameEnglish?.trim() || item.name?.trim() || `RM #${item.id}`,
  }));
  return { options, total };
};

const dedupeOptions = (prev, next) => {
  const seen = new Set(prev.map((o) => o.value));
  return [...prev, ...next.filter((o) => !seen.has(o.value))];
};

const mergeSelectedOption = (options, selectedOption) => {
  if (!selectedOption) return options;
  if (options.some((opt) => opt.value === selectedOption.value)) return options;
  return [selectedOption, ...options];
};

const ChangeMenuItemRawMaterialPage = () => {
  const userId = localStorage.getItem("userId");

  const [fromOption, setFromOption] = useState(null);
  const [toOption, setToOption] = useState(null);

  const [fromOptions, setFromOptions] = useState([]);
  const [toOptions, setToOptions] = useState([]);
  const [fromLoading, setFromLoading] = useState(false);
  const [toLoading, setToLoading] = useState(false);
  const [fromLoadingMore, setFromLoadingMore] = useState(false);
  const [toLoadingMore, setToLoadingMore] = useState(false);
  const [fromPage, setFromPage] = useState(1);
  const [toPage, setToPage] = useState(1);
  const [fromHasMore, setFromHasMore] = useState(false);
  const [toHasMore, setToHasMore] = useState(false);
  const [fromSearch, setFromSearch] = useState("");
  const [toSearch, setToSearch] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [committedSearch, setCommittedSearch] = useState("");

  const [tableData, setTableData] = useState([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [staticItems, setStaticItems] = useState(STATIC_MENU_ITEMS);

  const fromAbortRef = useRef(null);
  const toAbortRef = useRef(null);
  const tableAbortRef = useRef(null);
  const fromDebounceRef = useRef(null);
  const toDebounceRef = useRef(null);

  const fetchRawMaterialOptions = useCallback(
    async (searchText, target, pageNum = 1, append = false) => {
      if (!userId) return;

      const isFrom = target === "from";
      const abortRef = isFrom ? fromAbortRef : toAbortRef;
      const setLoading = isFrom ? setFromLoading : setToLoading;
      const setLoadingMore = isFrom ? setFromLoadingMore : setToLoadingMore;
      const setOptions = isFrom ? setFromOptions : setToOptions;
      const setTargetPage = isFrom ? setFromPage : setToPage;
      const setHasMore = isFrom ? setFromHasMore : setToHasMore;

      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const res = await SearchRawMaterial(
          true,
          userId,
          pageNum,
          RAW_MATERIAL_PAGE_SIZE,
          searchText || "",
          controller.signal,
          false,
          "",
          0,
          false,
          false,
          true,
        );
        const { options, total } = mapRawMaterialResponse(res);
        setOptions((prev) => (append ? dedupeOptions(prev, options) : options));
        setTargetPage(pageNum);
        setHasMore(
          total !== null
            ? pageNum * RAW_MATERIAL_PAGE_SIZE < total
            : options.length === RAW_MATERIAL_PAGE_SIZE,
        );
      } catch (err) {
        if (!isAbortError(err)) {
          console.error("Error fetching raw materials:", err);
          message.error(
            err?.response?.data?.msg || "Failed to load raw materials",
          );
        }
      } finally {
        if (abortRef.current === controller) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [userId],
  );

  useEffect(() => {
    fetchRawMaterialOptions("", "from", 1, false);
    fetchRawMaterialOptions("", "to", 1, false);

    return () => {
      fromAbortRef.current?.abort();
      toAbortRef.current?.abort();
      tableAbortRef.current?.abort();
      if (fromDebounceRef.current) clearTimeout(fromDebounceRef.current);
      if (toDebounceRef.current) clearTimeout(toDebounceRef.current);
    };
  }, [fetchRawMaterialOptions]);

  const handleDropdownSearch = (value, target) => {
    const trimmed = value.trim();
    if (target === "from") {
      setFromSearch(trimmed);
    } else {
      setToSearch(trimmed);
    }
    const timerRef = target === "from" ? fromDebounceRef : toDebounceRef;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      fetchRawMaterialOptions(trimmed, target, 1, false);
    }, SEARCH_DEBOUNCE_MS);
  };

  const handleDropdownScroll = (e, target) => {
    const { scrollTop, clientHeight, scrollHeight } = e.target;
    if (scrollTop + clientHeight < scrollHeight - 24) return;

    if (target === "from") {
      if (!fromLoading && !fromLoadingMore && fromHasMore) {
        fetchRawMaterialOptions(fromSearch, "from", fromPage + 1, true);
      }
    } else {
      if (!toLoading && !toLoadingMore && toHasMore) {
        fetchRawMaterialOptions(toSearch, "to", toPage + 1, true);
      }
    }
  };

  const fetchMenuItems = useCallback(
    async (fromId, currentPage, currentPageSize, searchText) => {
      if (!fromId || !userId) {
        setTableData([]);
        setTotalCount(0);
        return;
      }

      if (tableAbortRef.current) {
        tableAbortRef.current.abort();
      }
      const controller = new AbortController();
      tableAbortRef.current = controller;

      setTableLoading(true);
      try {
        if (USE_STATIC_MENU_ITEM_DATA) {
          const q = (searchText || "").toLowerCase();
          const filtered = staticItems.filter((item) =>
            !q || item.menuItemName.toLowerCase().includes(q),
          );
          const start = (currentPage - 1) * currentPageSize;
          setTableData(filtered.slice(start, start + currentPageSize));
          setTotalCount(filtered.length);
          return;
        }

        const res = await GetMenuItemsByRawMaterial(
          fromId,
          userId,
          currentPage,
          currentPageSize,
          searchText,
          controller.signal,
        );

        if (res?.data?.success === false) {
          message.error(res?.data?.msg || "Failed to load menu items");
          setTableData([]);
          setTotalCount(0);
          return;
        }

        const payload = res?.data?.data;
        const rawList = Array.isArray(payload)
          ? payload
          : payload?.["Menu Item Details"] ||
          payload?.items ||
          payload?.menuItems ||
          payload?.list ||
          [];

        const total =
          res?.data?.totalItems ??
          res?.data?.totalCount ??
          payload?.totalItems ??
          payload?.totalCount ??
          rawList.length;

        const mapped = rawList.map((item, idx) => {
          const qty = Number(item.manuItemQty ?? item.qty ?? item.quantity ?? 0) || 0;
          const rate = Number(item.rate ?? item.supplierRate ?? 0) || 0;
          return {
            menuItemId: item.manuItemId ?? item.menuItemId ?? item.id ?? idx,
            menuItemName:
              item.manuItemEnglishName?.trim() ||
              item.menuItemName ||
              item.nameEnglish?.trim() ||
              item.name?.trim() ||
              "-",
            qty,
            unitId: item.unitId ?? item.unit?.id ?? null,
            unitName: item.unitName || (typeof item.unit === "string" ? item.unit : item.unit?.nameEnglish) || "-",
            rate,
          };
        });

        setTableData(mapped);
        setTotalCount(total);
      } catch (err) {
        if (!isAbortError(err)) {
          console.error("Error fetching menu items:", err);
          message.error(
            err?.response?.data?.msg || "Failed to load menu items",
          );
          setTableData([]);
          setTotalCount(0);
        }
      } finally {
        if (tableAbortRef.current === controller) {
          setTableLoading(false);
        }
      }
    },
    [userId, staticItems],
  );

  useEffect(() => {
    if (!fromOption?.value) {
      tableAbortRef.current?.abort();
      setTableData([]);
      setTotalCount(0);
      setTableLoading(false);
      return;
    }
    fetchMenuItems(fromOption.value, page, pageSize, committedSearch);
  }, [fromOption, page, pageSize, committedSearch, fetchMenuItems]);

  const displayedFromOptions = useMemo(() => {
    const merged = mergeSelectedOption(fromOptions, fromOption);
    if (!toOption) return merged;
    return merged.filter((opt) => opt.value !== toOption.value);
  }, [fromOptions, fromOption, toOption]);

  const displayedToOptions = useMemo(() => {
    const merged = mergeSelectedOption(toOptions, toOption);
    if (!fromOption) return merged;
    return merged.filter((opt) => opt.value !== fromOption.value);
  }, [toOptions, toOption, fromOption]);

  const handleFromChange = (value, option) => {
    setFromOption(value ? { value, label: option?.label || "" } : null);
    setSelectedRowKeys([]);
    setPage(1);
    setFromSearch("");
    if (!value) {
      fetchRawMaterialOptions("", "from", 1, false);
    }
  };

  const handleToChange = (value, option) => {
    setToOption(value ? { value, label: option?.label || "" } : null);
    setToSearch("");
    if (!value) {
      fetchRawMaterialOptions("", "to", 1, false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    if (val === "" && committedSearch !== "") {
      setPage(1);
      setCommittedSearch("");
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      setPage(1);
      setCommittedSearch(searchInput.trim());
    }
  };

  const handleQtyChange = (menuItemId, newQty) => {
    const parsedQty = newQty === null || newQty === undefined ? 0 : Number(newQty) || 0;
    setTableData((prev) =>
      prev.map((row) =>
        row.menuItemId === menuItemId ? { ...row, qty: parsedQty } : row,
      ),
    );
    if (USE_STATIC_MENU_ITEM_DATA) {
      setStaticItems((prev) =>
        prev.map((row) =>
          row.menuItemId === menuItemId ? { ...row, qty: parsedQty } : row,
        ),
      );
    }
  };

  const canSave =
    Boolean(fromOption?.value) &&
    Boolean(toOption?.value) &&
    fromOption?.value !== toOption?.value &&
    selectedRowKeys.length > 0 &&
    !isSaving;

  const handleSaveClick = () => {
    if (!canSave) return;
    const count = selectedRowKeys.length;
    Modal.confirm({
      title: "Confirm Raw Material Change",
      content: `Change raw material from ${fromOption.label} to ${toOption.label} for ${count} menu ${count === 1 ? "item" : "items"}?`,
      okText: "Yes, Change",
      cancelText: "Cancel",
      onOk: async () => {
        setIsSaving(true);
        try {
          if (USE_STATIC_MENU_ITEM_DATA) {
            setStaticItems((prev) =>
              prev.filter((item) => !selectedRowKeys.includes(item.menuItemId)),
            );
            message.success("Raw material updated successfully");
            setSelectedRowKeys([]);
            setPage(1);
            return;
          }

          const selectedItems = tableData.filter((row) =>
            selectedRowKeys.includes(row.menuItemId),
          );
          const res = await ChangeMenuItemRawMaterial({
            userId: Number(userId) || userId,
            fromRawMaterialId: fromOption.value,
            toRawMaterialId: toOption.value,
            menuItemIds: selectedRowKeys,
            menuItems: selectedItems.map((row) => ({
              menuItemId: row.menuItemId,
              qty: Number(row.qty) || 0,
              rate: Number(row.rate) || 0,
              totalRate: (Number(row.qty) || 0) * (Number(row.rate) || 0),
            })),
          });

          if (res?.data?.success === false) {
            message.error(res?.data?.msg || "Failed to change raw material");
            return;
          }

          message.success(
            res?.data?.msg || "Raw material updated successfully",
          );
          setSelectedRowKeys([]);
          setPage(1);
          fetchMenuItems(fromOption.value, 1, pageSize, committedSearch);
        } catch (err) {
          console.error("Error changing raw material:", err);
          message.error(
            err?.response?.data?.msg || "Failed to change raw material",
          );
        } finally {
          setIsSaving(false);
        }
      },
    });
  };

  const columns = [
    {
      title: "Menu Item Name",
      dataIndex: "menuItemName",
      key: "menuItemName",
    },
    {
      title: "Qty",
      dataIndex: "qty",
      key: "qty",
      width: 150,
      render: (value, record) => (
        <InputNumber
          min={0}
          step={0.01}
          value={value}
          onChange={(val) => handleQtyChange(record.menuItemId, val)}
          className="w-full"
        />
      ),
    },
    {
      title: "Unit",
      dataIndex: "unitName",
      key: "unitName",
      width: 120,
    },
    {
      title: "Rate",
      dataIndex: "rate",
      key: "rate",
      width: 130,
      render: (value) => `₹ ${(Number(value) || 0).toFixed(2)}`,
    },
    {
      title: "Total Rate",
      key: "totalRate",
      width: 150,
      render: (_, record) => {
        const total = (Number(record.qty) || 0) * (Number(record.rate) || 0);
        return (
          <span className="font-semibold text-gray-800">
            ₹ {total.toFixed(2)}
          </span>
        );
      },
    },
  ];

  return (
    <Fragment>
      <Container>
        <div className="mb-3">
          <h1 className="test-xxl text-gray-900">
            <FormattedMessage
              id="MENU_ITEM.CHANGE_RAW_MATERIAL"
              defaultMessage="Change Menu Item Raw Material"
            />
          </h1>
        </div>

        {/* Card 1: Filters */}
        <div className="card min-w-full p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="form-label">
                <FormattedMessage
                  id="COMMON.FROM_RAW_MATERIAL"
                  defaultMessage="From Raw Material"
                />
              </label>
              <Select
                showSearch
                allowClear
                className="w-full"
                size="large"
                placeholder="Select a raw material"
                value={fromOption?.value ?? undefined}
                loading={fromLoading}
                filterOption={false}
                onSearch={(val) => handleDropdownSearch(val, "from")}
                onPopupScroll={(e) => handleDropdownScroll(e, "from")}
                onChange={handleFromChange}
                options={displayedFromOptions}
                notFoundContent={fromLoading ? "Loading..." : "No raw materials found"}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    {fromLoadingMore && (
                      <div className="py-2 text-center text-xs text-gray-500 border-t border-gray-100">
                        Loading more...
                      </div>
                    )}
                  </>
                )}
              />
            </div>

            <div>
              <label className="form-label">
                <FormattedMessage
                  id="COMMON.TO_RAW_MATERIAL"
                  defaultMessage="To Raw Material"
                />
              </label>
              <Select
                showSearch
                allowClear
                className="w-full"
                size="large"
                placeholder="Select a raw material"
                value={toOption?.value ?? undefined}
                loading={toLoading}
                filterOption={false}
                onSearch={(val) => handleDropdownSearch(val, "to")}
                onPopupScroll={(e) => handleDropdownScroll(e, "to")}
                onChange={handleToChange}
                options={displayedToOptions}
                notFoundContent={toLoading ? "Loading..." : "No raw materials found"}
                dropdownRender={(menu) => (
                  <>
                    {menu}
                    {toLoadingMore && (
                      <div className="py-2 text-center text-xs text-gray-500 border-t border-gray-100">
                        Loading more...
                      </div>
                    )}
                  </>
                )}
              />
            </div>
          </div>
        </div>

        {/* Card 2: Menu Item List */}
        <div className="card min-w-full p-4 mb-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="text-black text-lg font-semibold">
              <FormattedMessage
                id="MENU_ITEM.LIST"
                defaultMessage="Menu Item List"
              />
            </h2>
            <div className="relative">
              <i className="ki-filled ki-magnifier text-primary absolute top-1/2 start-0 -translate-y-1/2 ms-3"></i>
              <input
                className="input pl-8"
                type="text"
                placeholder="To search, type and press Enter"
                value={searchInput}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                disabled={!fromOption?.value}
              />
            </div>
          </div>

          {!fromOption?.value ? (
            <NoData text="Select a From raw material to see menu items" />
          ) : !tableLoading && tableData.length === 0 ? (
            <NoData text="No menu items found" />
          ) : (
            <Table
              rowKey="menuItemId"
              loading={tableLoading}
              columns={columns}
              dataSource={tableData}
              rowSelection={{
                selectedRowKeys,
                onChange: (keys) => setSelectedRowKeys(keys),
                preserveSelectedRowKeys: true,
              }}
              pagination={{
                current: page,
                pageSize,
                total: totalCount,
                showSizeChanger: true,
                pageSizeOptions: ["10", "20", "50", "100"],
                onChange: (nextPage, nextPageSize) => {
                  setPage(nextPage);
                  setPageSize(nextPageSize);
                },
              }}
            />
          )}
        </div>

        {/* Bottom action bar */}
        <div className="flex items-center justify-end gap-4 mb-10">
          <span className="text-sm text-gray-600">
            {selectedRowKeys.length}{" "}
            {selectedRowKeys.length === 1 ? "item" : "items"} selected
          </span>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!canSave}
            onClick={handleSaveClick}
          >
            {isSaving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" />
                Saving...
              </>
            ) : (
              "Save"
            )}
          </button>
        </div>
      </Container>
    </Fragment>
  );
};

export default ChangeMenuItemRawMaterialPage;
