import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Container } from "@/components/container";
import { FormattedMessage } from "react-intl";
import { Checkbox, Select, message } from "antd";
import { TableComponent } from "@/components/table/TableComponent";
import {
  SearchRawMaterial,
  GetMenuItemsByRawMaterial,
  ChangeMenuItemRawMaterial,
} from "@/services/apiServices";
import NoData from "../../../components/Nodata";
import Swal from "sweetalert2";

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
  const menuSearchDebounceRef = useRef(null);
  const rowCacheRef = useRef(new Map());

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
          encodeURIComponent(searchText || ""),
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
    if (!userId) return;

    const controller = new AbortController();
    fromAbortRef.current = controller;
    toAbortRef.current = controller;

    setFromLoading(true);
    setToLoading(true);

    SearchRawMaterial(
      true,
      userId,
      1,
      RAW_MATERIAL_PAGE_SIZE,
      "",
      controller.signal,
      false,
      "",
      0,
      false,
      false,
      true,
    )
      .then((res) => {
        const { options, total } = mapRawMaterialResponse(res);
        const hasMore =
          total !== null
            ? RAW_MATERIAL_PAGE_SIZE < total
            : options.length === RAW_MATERIAL_PAGE_SIZE;

        setFromOptions(options);
        setToOptions(options);
        setFromPage(1);
        setToPage(1);
        setFromHasMore(hasMore);
        setToHasMore(hasMore);
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          console.error("Error fetching raw materials:", err);
          message.error(
            err?.response?.data?.msg || "Failed to load raw materials",
          );
        }
      })
      .finally(() => {
        if (fromAbortRef.current === controller) setFromLoading(false);
        if (toAbortRef.current === controller) setToLoading(false);
      });

    return () => {
      fromAbortRef.current?.abort();
      toAbortRef.current?.abort();
      tableAbortRef.current?.abort();
      if (fromDebounceRef.current) clearTimeout(fromDebounceRef.current);
      if (toDebounceRef.current) clearTimeout(toDebounceRef.current);
      if (menuSearchDebounceRef.current) clearTimeout(menuSearchDebounceRef.current);
    };
  }, [userId]);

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
          const qty = Number(item.menuItemQty ?? item.manuItemQty ?? item.qty ?? item.quantity ?? 0) || 0;
          const rate = Number(item.rate ?? item.supplierRate ?? 0) || 0;
          return {
            menuItemId: item.menuItemId ?? item.manuItemId ?? item.id ?? idx,
            menuItemName:
              item.menuItemEnglishName?.trim() ||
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

        mapped.forEach((row) => {
          const cached = rowCacheRef.current.get(row.menuItemId);
          rowCacheRef.current.set(row.menuItemId, cached ? { ...row, qty: cached.qty } : row);
        });

        setTableData(
          mapped.map((row) => {
            const cached = rowCacheRef.current.get(row.menuItemId);
            return cached ? { ...row, qty: cached.qty } : row;
          }),
        );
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
    const base = fromSearch ? fromOptions : mergeSelectedOption(fromOptions, fromOption);
    if (!toOption) return base;
    return base.filter((opt) => opt.value !== toOption.value);
  }, [fromOptions, fromOption, toOption, fromSearch]);

  const displayedToOptions = useMemo(() => {
    const base = toSearch ? toOptions : mergeSelectedOption(toOptions, toOption);
    if (!fromOption) return base;
    return base.filter((opt) => opt.value !== fromOption.value);
  }, [toOptions, toOption, fromOption, toSearch]);

  const handleFromChange = (selected) => {
    setFromOption(selected ? { value: selected.value, label: selected.label } : null);
    setSelectedRowKeys([]);
    rowCacheRef.current.clear();
    setPage(1);
    setFromSearch("");
    if (!selected) {
      fetchRawMaterialOptions("", "from", 1, false);
    }
  };

  const handleToChange = (selected) => {
    setToOption(selected ? { value: selected.value, label: selected.label } : null);
    setToSearch("");
    if (!selected) {
      fetchRawMaterialOptions("", "to", 1, false);
    }
  };

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchInput(val);
    if (menuSearchDebounceRef.current) {
      clearTimeout(menuSearchDebounceRef.current);
    }
    if (val === "") {
      setPage(1);
      setCommittedSearch("");
      return;
    }
    menuSearchDebounceRef.current = setTimeout(() => {
      setPage(1);
      setCommittedSearch(val.trim());
    }, 400);
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") {
      if (menuSearchDebounceRef.current) {
        clearTimeout(menuSearchDebounceRef.current);
      }
      setPage(1);
      setCommittedSearch(searchInput.trim());
    }
  };

  const handleQtyChange = useCallback((menuItemId, rawVal) => {
    const str = String(rawVal ?? "");
    if (str !== "" && !/^\d*\.?\d*$/.test(str)) return;
    const numericQty = str === "" ? 0 : Number(str) || 0;
    const existing = rowCacheRef.current.get(menuItemId);
    if (existing) {
      rowCacheRef.current.set(menuItemId, { ...existing, qty: str });
    }
    setTableData((prev) =>
      prev.map((row) =>
        row.menuItemId === menuItemId ? { ...row, qty: str } : row,
      ),
    );
    if (USE_STATIC_MENU_ITEM_DATA) {
      setStaticItems((prev) =>
        prev.map((row) =>
          row.menuItemId === menuItemId ? { ...row, qty: numericQty } : row,
        ),
      );
    }
  }, []);

  const canSave =
    Boolean(fromOption?.value) &&
    Boolean(toOption?.value) &&
    fromOption?.value !== toOption?.value &&
    selectedRowKeys.length > 0 &&
    !isSaving;

  const handleSaveClick = async () => {
    if (!canSave) return;
    const count = selectedRowKeys.length;
    const { isConfirmed } = await Swal.fire({
      title: "Confirm Raw Material Change",
      text: `Change raw material from ${fromOption.label} to ${toOption.label} for ${count} menu ${count === 1 ? "item" : "items"}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#2563eb",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Change",
      cancelButtonText: "Cancel",
    });
    if (!isConfirmed) return;

    setIsSaving(true);
    try {
      if (USE_STATIC_MENU_ITEM_DATA) {
        setStaticItems((prev) =>
          prev.filter((item) => !selectedRowKeys.includes(item.menuItemId)),
        );
        await Swal.fire({
          icon: "success",
          title: "Success",
          text: "Raw material updated successfully",
          confirmButtonColor: "#2563eb",
        });
        setSelectedRowKeys([]);
        setPage(1);
        return;
      }

      const menuItemList = selectedRowKeys.map((id) => {
        const row =
          tableData.find((r) => r.menuItemId === id) ||
          rowCacheRef.current.get(id);
        return {
          id: Number(id),
          qty: Number(row?.qty) || 0,
        };
      });

      const res = await ChangeMenuItemRawMaterial({
        fromRawMaterialId: Number(fromOption.value),
        menuItemList,
        toRawMaterialId: Number(toOption.value),
        userId: Number(userId) || 0,
      });

      if (res?.data?.success === false) {
        await Swal.fire({
          icon: "error",
          title: "Error",
          text: res?.data?.msg || "Failed to change raw material",
          confirmButtonColor: "#dc2626",
        });
        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Success",
        text: res?.data?.msg || "Raw material updated successfully",
        confirmButtonColor: "#2563eb",
      });
      setSelectedRowKeys([]);
      rowCacheRef.current.clear();
      setPage(1);
      fetchMenuItems(fromOption.value, 1, pageSize, committedSearch);
    } catch (err) {
      console.error("Error changing raw material:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err?.response?.data?.msg || "Failed to change raw material",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const pageIdsKey = tableData.map((r) => r.menuItemId).join(",");
  const pageIds = useMemo(
    () => tableData.map((r) => r.menuItemId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pageIdsKey],
  );

  const allCurrentPageSelected =
    pageIds.length > 0 &&
    pageIds.every((id) => selectedRowKeys.includes(id));

  const someCurrentPageSelected =
    pageIds.some((id) => selectedRowKeys.includes(id)) &&
    !allCurrentPageSelected;

  const columns = useMemo(
    () => [
      {
        accessorKey: "select",
        header: (
          <Checkbox
            checked={allCurrentPageSelected}
            indeterminate={someCurrentPageSelected}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedRowKeys((prev) =>
                  Array.from(new Set([...prev, ...pageIds])),
                );
              } else {
                setSelectedRowKeys((prev) =>
                  prev.filter((id) => !pageIds.includes(id)),
                );
              }
            }}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={selectedRowKeys.includes(row.original.menuItemId)}
            onChange={(e) => {
              const id = row.original.menuItemId;
              if (e.target.checked) {
                setSelectedRowKeys((prev) =>
                  prev.includes(id) ? prev : [...prev, id],
                );
              } else {
                setSelectedRowKeys((prev) => prev.filter((k) => k !== id));
              }
            }}
          />
        ),
      },
      {
        accessorKey: "srNo",
        header: "Sr. No.",
        cell: ({ row }) => (page - 1) * pageSize + row.index + 1,
      },
      {
        accessorKey: "menuItemName",
        header: "Menu Item Name",
      },
      {
        accessorKey: "qty",
        header: "Qty",
        cell: ({ row }) => (
          <input
            type="text"
            inputMode="decimal"
            value={row.original.qty ?? ""}
            onChange={(e) =>
              handleQtyChange(row.original.menuItemId, e.target.value)
            }
            placeholder="0"
            className="input input-sm w-28"
          />
        ),
      },
      {
        accessorKey: "unitName",
        header: "Unit",
      },
      {
        accessorKey: "rate",
        header: "Rate",
        cell: ({ row }) => (
          <span className="font-medium text-gray-800">
            ₹ {(Number(row.original.rate) || 0).toFixed(2)}
          </span>
        ),
      },
      {
        accessorKey: "totalRate",
        header: "Total Rate",
        cell: ({ row }) => {
          const total =
            (Number(row.original.qty) || 0) * (Number(row.original.rate) || 0);
          return (
            <span className="font-semibold text-gray-800">
              ₹ {total.toFixed(2)}
            </span>
          );
        },
      },
    ],
    [
      allCurrentPageSelected,
      someCurrentPageSelected,
      pageIds,
      selectedRowKeys,
      page,
      pageSize,
      handleQtyChange,
    ],
  );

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
                labelInValue
                allowClear
                className="w-full"
                size="large"
                placeholder="Select a raw material"
                value={fromOption ?? undefined}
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
                labelInValue
                allowClear
                className="w-full"
                size="large"
                placeholder="Select a raw material"
                value={toOption ?? undefined}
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

          {tableLoading ? (
            <div className="flex justify-center items-center py-10">
              <div className="spinner-border" role="status">
                <span className="sr-only">Loading...</span>
              </div>
            </div>
          ) : !fromOption?.value ? (
            <NoData text="Select a From raw material to see menu items" />
          ) : tableData.length === 0 ? (
            <NoData text="No menu items found" />
          ) : (
            <div>
              <TableComponent
                columns={columns}
                data={tableData}
                hidePagination={true}
                paginationSize={tableData.length}
              />

              {/* Pagination controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    {totalCount === 0
                      ? "0"
                      : `${(page - 1) * pageSize + 1}–${Math.min(
                        page * pageSize,
                        totalCount,
                      )} of ${totalCount}`}
                  </span>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPage(1);
                      setPageSize(Number(e.target.value));
                    }}
                    className="btn btn-sm btn-light text-sm"
                  >
                    {[10, 20, 50, 100].map((size) => (
                      <option key={size} value={size}>
                        {size} / page
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 items-center">
                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    &laquo; Previous
                  </button>

                  {Array.from({
                    length: Math.max(1, Math.ceil(totalCount / pageSize)),
                  })
                    .slice(
                      Math.max(0, page - 3),
                      Math.min(
                        Math.ceil(totalCount / pageSize),
                        page + 2,
                      ),
                    )
                    .map((_, i) => {
                      const pageNum = Math.max(0, page - 3) + i + 1;
                      return (
                        <button
                          type="button"
                          key={pageNum}
                          className={`btn btn-sm ${page === pageNum ? "btn-primary" : "btn-light"
                            }`}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                  <button
                    type="button"
                    className="btn btn-sm btn-light"
                    disabled={page >= Math.ceil(totalCount / pageSize)}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next &raquo;
                  </button>
                </div>
              </div>
            </div>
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
