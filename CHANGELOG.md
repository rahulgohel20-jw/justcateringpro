# Changelog

> Entry format:
> - **Date:** `YYYY-MM-DD`
> - **Title:** Short summary of the change
> - **File:** File path(s)
> - **What changed:** Concise description of the edit
> - **Why:** Reason or bug being addressed
> - **Status:** `Applied` | `Check`

---

## 2026-12-31 — Make view-mode row _id unique per row in AddDailyStock
- **Date:** 2026-12-31
- **Title:** Make view-mode row _id unique per row in AddDailyStock
- **File:** `src/pages/stockmanagement/daily-stock-manage/AddDailyStock.jsx`
- **What changed:** Changed view-mode `_id` from `${item.rawMaterialId}` to `${item.rawMaterialId}-${idx}` so rows with the same `rawMaterialId` expand/collapse independently.
- **Why:** Multiple rows sharing the same `rawMaterialId` had identical `_id`s, causing all of them to expand together when clicking one chevron.
- **Status:** Applied

## 2026-12-31 — Hydrate batchDetails in view/edit mode in AddDailyStock
- **Date:** 2026-12-31
- **Title:** Hydrate batchDetails in view/edit mode in AddDailyStock
- **File:** `src/pages/stockmanagement/daily-stock-manage/AddDailyStock.jsx`
- **What changed:** Updated `viewData` effect to read `batchDetails` (falling back to `batchList`), `stockTypeId`, and `isBatchWise`, automatically enabling `batchWise` when batch details are present and rendering read-only batch rows in view mode.
- **Why:** `/store-manage/getbyid/{id}` returns batch-wise items under `batchDetails` and `stockTypeId`.
- **Status:** Applied

## 2026-12-31 — Send isBatchWise and batchDetails in AddDailyStock save payload
- **Date:** 2026-12-31
- **Title:** Send isBatchWise and batchDetails in AddDailyStock save payload
- **File:** `src/pages/stockmanagement/daily-stock-manage/AddDailyStock.jsx`
- **What changed:** Updated `handleSave` to include `isBatchWise: batchWise`, `stockTypeId: Number(storeTypeId) || 0`, and `batchDetails` per item (with `batchNo`, `closingStock`, `increaseQty`, `remarks`, `stockTypeId`, `storeQty`, `unitId`, `wastageQty`) when `batchWise` is enabled.
- **Why:** Support saving batch-wise physical stock entries in `/store-manage/save`.
- **Status:** Applied

## 2026-12-31 — Move batch expand/collapse button to end column in AddDailyStock
- **Date:** 2026-12-31
- **Title:** Move batch expand/collapse button to end column in AddDailyStock
- **File:** `src/pages/stockmanagement/daily-stock-manage/AddDailyStock.jsx`
- **What changed:** Moved the batch expand/collapse chevron into a dedicated trailing `<td>` column after `Remarks` when `batchWise` is enabled, removed duplicate button markup, updated `colSpan` to `9`, and added `whitespace-nowrap` on the batch count badge.
- **Why:** Keep the expand/collapse arrow cleanly aligned at the end of each row.
- **Status:** Applied

## 2026-12-31 — Add Batch Wise toggle and batch sub-table in Physical Stock (AddDailyStock)
- **Date:** 2026-12-31
- **Title:** Add Batch Wise toggle and batch sub-table in Physical Stock (AddDailyStock)
- **File:** `src/pages/stockmanagement/daily-stock-manage/AddDailyStock.jsx`
- **What changed:** Added a `Batch Wise` toggle gated by `hasModuleAccess("BatchWise Purchase")`, preserved `batchList` from `store-manage/load-today`, and rendered an expandable batch-wise sub-table (filtered by selected Stock Type if set) that updates parent row quantities when batch quantities are edited.
- **Why:** Users with the BatchWise Purchase upgrade need to view and manage Physical Stock batch-wise when toggled on, while keeping normal behavior when toggled off.
- **Status:** Applied

## 2026-12-31 — Show Due Date (DD/MM/YYYY), Voucher, and Bill No. for Purchase items in Payments
- **Date:** 2026-12-31
- **Title:** Show Due Date (DD/MM/YYYY), Voucher, and Bill No. for Purchase items in Payments
- **File:** `src/pages/payments/CreateBankPayment.jsx`
- **What changed:** Replaced `Bill Added Date` with read-only `Due Date` (formatted `DD/MM/YYYY`), `Voucher`, and `Bill No.` fields when a `partyWiseEvents` item with `isPurchase: true` is selected in `CreateBankPayment.jsx`.
- **Why:** Payments should display `dueDate` (`DD/MM/YYYY`), `voucher`, and `billno` instead of `billAddedDate`.
- **Status:** Applied

## 2026-12-31 — Merge duplicate raw materials by rawMaterialId across CR Code and SR Code in Auto Manual PO
- **Date:** 2026-12-31
- **Title:** Merge duplicate raw materials by rawMaterialId across CR Code and SR Code in Auto Manual PO
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added `mergeSourceItems` helper to combine matching `rawMaterialId` rows across CR Code and SR Code (summing `qty`, `extraQty`, `remainingChefRequestedQty`, and recalculating `total_price`) while cleanly reverting a source's contribution if cleared or changed.
- **Why:** Selecting both CR Code and SR Code with overlapping raw materials should concat/combine them into a single row per raw material.
- **Status:** Applied

## 2026-12-31 — Preserve and combine items from both CR Code and SR Code in Auto Manual PO
- **Date:** 2026-12-31
- **Title:** Preserve and combine items from both CR Code and SR Code in Auto Manual PO
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Tagged CR-loaded rows with `source: "cr"` and SR-loaded rows with `source: "sr"`, updating `handleCrCodeSelect` and `handleSrCodeSelect` to replace only their own source rows while preserving items from the other code and manual additions.
- **Why:** Selecting both a CR code and an SR code should include items from both rather than overwriting each other.
- **Status:** Applied

## 2026-12-30 — Add Store Requisition (SR Code) dropdown and storeRequisitionId to Auto Manual PO
- **Date:** 2026-12-30
- **Title:** Add Store Requisition (SR Code) dropdown and storeRequisitionId to Auto Manual PO
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added `GetAllSrCodes` (`/storerequisition/getallsrcodes`) and `GetStoreReqById` (`/storerequisition/getbycrid`) in `apiServices.js`, added a `Store Requisition` SR Code `Select` dropdown in `AddAutoManualPO.jsx` that loads raw material items via `GetStoreReqById`, and sent `storeRequisitionId` in the save/update payload.
- **Why:** Allow creating an Auto Manual PO directly from a Store Requisition (`SR code`) and persisting `storeRequisitionId`.
- **Status:** Applied

## 2026-12-30 — Add Contact Number column to ClientDashboard Events table
- **Date:** 2026-12-30
- **Title:** Add Contact Number column to ClientDashboard Events table
- **File:** `src/pages/clientdashboard/constant.jsx`
- **What changed:** Added `Contact Number` (`accessorKey: "partyContact"`) column after `Client Name` in `columns`.
- **Why:** Display the client's contact number directly in the Events table on ClientDashboard.
- **Status:** Applied

## 2026-12-30 — Pass clearingDate into editData in CashRecipet
- **Date:** 2026-12-30
- **Title:** Pass clearingDate into editData in CashRecipet
- **File:** `src/pages/payments/CashRecipet.jsx`
- **What changed:** Included `clearingDate: item.clearingDate || ""` when mapping `payments` in `fetchPayment`.
- **Why:** `CreateCashRecipet` reads `editData.clearingDate` to populate the Clearing Date picker in edit mode, which was missing from the mapped row object.
- **Status:** Applied

## 2026-12-30 — Use Clearing Date column in Bank Book
- **Date:** 2026-12-30
- **Title:** Use Clearing Date column in Bank Book
- **File:** `src/pages/master/bank-book/index.jsx`, `src/pages/master/bank-book/constant.jsx`
- **What changed:** Replaced `dueDate` / `Due Date` with `clearingDate` (`item.clearingDate || "—"`) / `Clearing Date` in Bank Book.
- **Why:** Bank Book API returns `clearingDate` on `transactions` rather than `dueDate`.
- **Status:** Applied

## 2026-12-30 — Add Clearing Date for Cheque mode and isPurchase in vendorEventsPayment in Receipts
- **Date:** 2026-12-30
- **Title:** Add Clearing Date for Cheque mode and isPurchase in vendorEventsPayment in Receipts
- **File:** `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Added `clearingDate` state, edit-mode hydration, and conditional `Clearing Date` DatePicker when `paymentMode === "Cheque"` (only in Receipts, not Payment), sent `clearingDate` in add/update payloads, and included `isPurchase` on `vendorEventsPayment` items.
- **Why:** Cheque receipts require capturing and saving `clearingDate`, and `vendorEventsPayment` expects `isPurchase` per item.
- **Status:** Applied

## 2026-12-30 — Show read-only billno and billAddedDate for Purchase items in Payment & Receipt modals
- **Date:** 2026-12-30
- **Title:** Show read-only billno and billAddedDate for Purchase items in Payment & Receipt modals
- **File:** `src/pages/payments/CreateBankPayment.jsx`, `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** When a selected `partyWiseEvents` row has `isPurchase: true`, displayed non-editable `Bill No.` (`billno`) and `Bill Added Date` (`billAddedDate`) fields beneath the row and appended `billno` to the dropdown option label.
- **Why:** Users selecting a Purchase Order in Payment/Receipt need to see its `billno` and `billAddedDate` as read-only reference fields.
- **Status:** Applied

## 2026-12-30 — Hide festivals and show billAddedDate & createdAt in DD/MM/YYYY on PurchaseCalendar
- **Date:** 2026-12-30
- **Title:** Hide festivals and show billAddedDate & createdAt in DD/MM/YYYY on PurchaseCalendar
- **File:** `src/components/CalendarComponent/index.jsx`, `src/pages/stockmanagement/purchase/PurchaseCalendar.jsx`
- **What changed:** Added `showFestivals = true` prop to `CalendarComponent` and passed `showFestivals={false}` in `PurchaseCalendar.jsx`; added `billAddedDate` and `createdAt` formatted as `DD/MM/YYYY` in the Purchase Calendar tooltip.
- **Why:** Hide holiday/festival labels (e.g. Christmas) on Purchase Calendar and display Bill Added and Created dates in `DD/MM/YYYY`.
- **Status:** Applied

## 2026-12-30 — Handle DD/MM/YYYY dueDate parsing and display in PurchaseCalendar
- **Date:** 2026-12-30
- **Title:** Handle DD/MM/YYYY dueDate parsing and display in PurchaseCalendar
- **File:** `src/pages/stockmanagement/purchase/PurchaseCalendar.jsx`
- **What changed:** Added `toIsoDate` and `toDmyDate` helpers so `DD/MM/YYYY` or `YYYY-MM-DD` `dueDate` values are normalized to `YYYY-MM-DD` for FullCalendar `start` and formatted as `DD/MM/YYYY` in the tooltip.
- **Why:** Support `DD/MM/YYYY` date format from the API and display dates in `DD/MM/YYYY`.
- **Status:** Applied

## 2026-12-30 — Show Purchase Calendar events by dueDate only
- **Date:** 2026-12-30
- **Title:** Show Purchase Calendar events by dueDate only
- **File:** `src/pages/stockmanagement/purchase/PurchaseCalendar.jsx`
- **What changed:** Changed `PurchaseCalendar.jsx` to use `item.dueDate` as the calendar event date and skip items without a `dueDate`.
- **Why:** Purchase Calendar is for tracking purchase due dates only.
- **Status:** Applied

## 2026-12-30 — Make saved batches editable and delete per stockTypes.id in RawMaterialOPB
- **Date:** 2026-12-30
- **Title:** Make saved batches editable and delete per stockTypes.id in RawMaterialOPB
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Unified `BatchList` row rendering so saved batches are editable (Batch No., Expiry Date, Godown selection, per-godown OPB, and Price) with `editedBatches` state preserved on save (`stockTypes[].id` kept), and moved deletion to each godown card in `Godown Opening Balance` calling `DeleteOPBBatch(st.id)` instead of deleting the entire batch.
- **Why:** Backend batch deletion now deletes a specific `stockTypes[].id` entry, and existing batches should be editable in the same UI as new rows.
- **Status:** Applied

## 2026-12-30 — Add Due Date column to General Account Ledger table
- **Date:** 2026-12-30
- **Title:** Add Due Date column to General Account Ledger table
- **File:** `src/pages/payments/AccountLedger.jsx`
- **What changed:** Added a `Due Date` column header and cell (`row.dueDate || "-"`) right after `Date` in `AccountLedger.jsx`.
- **Why:** Display `dueDate` from `ledgerList` in the General Account Ledger table.
- **Status:** Applied

## 2026-12-30 — Add Due Date column to Bank Book table
- **Date:** 2026-12-30
- **Title:** Add Due Date column to Bank Book table
- **File:** `src/pages/master/bank-book/index.jsx`, `src/pages/master/bank-book/constant.jsx`
- **What changed:** Mapped `item.dueDate` in `mapApiRow` and added a `Due Date` column to `bankBookColumns`.
- **Why:** Display transaction `dueDate` from the Account Ledger API in the Bank Book table.
- **Status:** Applied

## 2026-12-30 — Connect Purchase Calendar to purchaseorder/getallheaders and remove Breadcrumbs/+ Create New
- **Date:** 2026-12-30
- **Title:** Connect Purchase Calendar to purchaseorder/getallheaders and remove Breadcrumbs/+ Create New
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/purchase/PurchaseCalendar.jsx`
- **What changed:** Added `GetAllPurchaseHeaders` (`/purchaseorder/getallheaders?userId=...`) in `apiServices.js`, replaced `Breadcrumbs` (which rendered `Dashboard > Purchase Calendar` and `+ Create New`) with a plain heading in `PurchaseCalendar.jsx`, and mapped the API headers to FullCalendar events.
- **Why:** Display purchase orders on the Purchase Calendar using the new `purchaseorder/getallheaders` endpoint and remove the unwanted breadcrumb and `+ Create New` button.
- **Status:** Applied

## 2026-12-30 — Add dueDate field to Add Purchase form and payload
- **Date:** 2026-12-30
- **Title:** Add dueDate field to Add Purchase form and payload
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** Added `due_date` to `form` state, populated `due_date` from `editData.dueDate` in edit mode, added a `Due Date` date input in the Purchase header form, and sent `dueDate` (`DD/MM/YYYY`) in the save/update/generate payloads.
- **Why:** Support entering, editing, and saving `dueDate` on Purchase invoices.
- **Status:** Applied

## 2026-12-30 — Include existing table columns in ClientDashboard Excel export modal
- **Date:** 2026-12-30
- **Title:** Include existing table columns in ClientDashboard Excel export modal
- **File:** `src/pages/clientdashboard/ClientDashboard.jsx`
- **What changed:** Added `clientName` (`Client Name`), `eventEndDate` (`Event End Date`), and `venue` (`Venue`) toggles (default ON) to `exportFields`, the export modal, and `exportEventsToExcel`.
- **Why:** Ensure all columns shown in the Events table are also included alongside the additional event/function details in the Excel export.
- **Status:** Applied

## 2026-12-30 — Add field-selection modal (all toggles ON) for Events Excel export in ClientDashboard
- **Date:** 2026-12-30
- **Title:** Add field-selection modal (all toggles ON) for Events Excel export in ClientDashboard
- **File:** `src/pages/clientdashboard/ClientDashboard.jsx`
- **What changed:** Mapped `bookingCode`, `functionName`, `pax`, `functionVenue`, `partyContact`, and `managerName` in `eventData`, added a field-selection `Modal` with `Switch` toggles (all ON by default) for Event Date, Booking Code, Event Name, Function Name, Pax, Function Venue, Party Contact, Manager Name, and Status, and updated `exportEventsToExcel` to export only the toggled-on columns.
- **Why:** Allow users to choose which event fields to include when exporting Events to Excel, with all requested fields enabled by default.
- **Status:** Applied

## 2026-12-30 — Move Function selector into Language modal (default All Functions)
- **Date:** 2026-12-30
- **Title:** Move Function selector into Language modal (default All Functions)
- **File:** `src/hooks/useSummaryFunctionFilter.js`, `src/components/sidebarchefoutsidemodal/SummaryItemModalchefoutside.jsx`, `src/components/sidebarOutSideAgency/SummaryItemModalOutSideAgency.jsx`, `src/components/sidebarmodalinhousecook/SummaryItemModalInHousecook.jsx`
- **What changed:** Removed the Function dropdown from the Summary Item modal headers, defaulted `useSummaryFunctionFilter` to `-1` (`All Functions`), and placed the `Select Function` dropdown inside the `Select Language` modal right above English / Hindi / Gujarati in Chef Labour and Outside Agency modals.
- **Why:** Function selection should be prompted inside the Language modal before choosing the language, with `All Functions` selected by default.
- **Status:** Applied

## 2026-12-30 — Change Summary Item Function dropdown to single-select
- **Date:** 2026-12-30
- **Title:** Change Summary Item Function dropdown to single-select
- **File:** `src/hooks/useSummaryFunctionFilter.js`, `src/components/sidebarchefoutsidemodal/SummaryItemModalchefoutside.jsx`, `src/components/sidebarOutSideAgency/SummaryItemModalOutSideAgency.jsx`, `src/components/sidebarmodalinhousecook/SummaryItemModalInHousecook.jsx`
- **What changed:** Changed `useSummaryFunctionFilter` and the `<Select>` in all three Summary Item modals from multi-select to single-select (`All Functions` or one function).
- **Why:** User requested single-selection only for the Function dropdown.
- **Status:** Applied

## 2026-12-30 — Add Function multi-select dropdown (with All Functions) to Summary Item modals for Direct WhatsApp
- **Date:** 2026-12-30
- **Title:** Add Function multi-select dropdown (with All Functions) to Summary Item modals for Direct WhatsApp
- **File:** `src/hooks/useSummaryFunctionFilter.js`, `src/components/sidebarchefoutsidemodal/SummaryItemModalchefoutside.jsx`, `src/components/sidebarOutSideAgency/SummaryItemModalOutSideAgency.jsx`, `src/components/sidebarmodalinhousecook/SummaryItemModalInHousecook.jsx`
- **What changed:** Created shared `useSummaryFunctionFilter` hook and added a multi-select Functions dropdown (including `"All Functions"` and the event's functions list) in Chef Labour, Outside Agency, and InHouse Cook Summary Item modals, passing `eventFunctionId`, `isShowMultiFunction`, and `eventFunctionIds[]` into `AddExclusiveReport` for Direct WhatsApp / Share / PDF.
- **Why:** Users need to select "All Functions" or specific functions in Summary Item modals before sending reports via Direct WhatsApp.
- **Status:** Applied

## 2026-12-30 — Keep eventDateLabel when PDF viewer modal opens in InvoiceTheme
- **Date:** 2026-12-30
- **Title:** Keep eventDateLabel when PDF viewer modal opens in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Guarded `setEventDateLabel("")` with `if (!open && !isPdfModalVisible)` and added `isPdfModalVisible` to the `useEffect` dependency array.
- **Why:** Generating a preview calls `onClose()` (`open = false`) right as `setIsPdfModalVisible(true)` opens the PDF viewer, which cleared `eventDateLabel` and caused merged PDFs to fall back to today's date.
- **Status:** Applied

## 2026-12-30 — Use Quotation/Invoice + Event Date filename for merged blob PDFs in InvoiceTheme
- **Date:** 2026-12-30
- **Title:** Use Quotation/Invoice + Event Date filename for merged blob PDFs in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Preserved the backend URL filename when `pdfUrl` is an HTTP URL, and used `Quotation/Invoice[_PartyName]_<EventDate>.pdf` (resolved via `GetEventMasterById`, `GetAllfunctioneventbyid`, and `startDate`) when `pdfUrl` is a merged `blob:` URL.
- **Why:** Selecting multiple themes merges PDFs into a `blob:` URL whose default download filename was a UUID instead of Quotation/Invoice with the event date.
- **Status:** Applied

## 2026-12-30 — Preserve backend PDF filename on download in InvoiceTheme
- **Date:** 2026-12-30
- **Title:** Preserve backend PDF filename on download in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Restored `defaultLayoutPlugin({ sidebarTabs: () => [] })` without custom `fileNameGenerator`, updated `handleDownloadPdf` to extract the filename from `pdfUrl`, and removed the `eventDateLabel` / `downloadFileNameRef` override.
- **Why:** Backend already provides the desired filename in the PDF URL (e.g. `LOKESH_KOCHREKAR-11_11_2026__QUOTATION_.pdf`), and downloading should preserve that filename.
- **Status:** Applied

## 2026-12-30 — Preserve backend PDF filename on download in MenuReport
- **Date:** 2026-12-30
- **Title:** Preserve backend PDF filename on download in MenuReport
- **File:** `src/partials/modals/menu-report/MenuReport.jsx`
- **What changed:** Restored `defaultLayoutPlugin()` without custom `fileNameGenerator` and removed the `eventDateLabel` / `menuDownloadFileNameRef` override in `MenuReport.jsx`.
- **Why:** Backend already provides the desired filename in the PDF URL (e.g. `LOKESH_KOCHREKAR11_11_2026__EXCUSIVE_REPORT_.pdf`), and downloading should keep that filename unchanged.
- **Status:** Applied

## 2026-12-30 — Add Purchase Calendar page, route, and button on Purchase page
- **Date:** 2026-12-30
- **Title:** Add Purchase Calendar page, route, and button on Purchase page
- **File:** `src/pages/stockmanagement/purchase/PurchaseCalendar.jsx`, `src/pages/stockmanagement/purchase/Purchase.jsx`, `src/routing/AppRoutingSetup.jsx`
- **What changed:** Created `PurchaseCalendar.jsx` using `CalendarComponent` with Back to Purchase and `+ Add Purchase` buttons, registered `/stock-management/purchase-calendar` in `AppRoutingSetup.jsx`, and added a `Purchase Calendar` button in `Purchase.jsx`.
- **Why:** Provide a Purchase Calendar view matching the Event Calendar layout, ready for Purchase Calendar API integration.
- **Status:** Applied

## 2026-12-29 — Add status and isDecore filters to Quotation Overview
- **Date:** 2026-12-29
- **Title:** Add status and isDecore filters to Quotation Overview
- **File:** `src/services/apiServices.js`, `src/pages/sales/quotaion/QuotationDashboard/QuotaionDashboard.jsx`
- **What changed:** Updated `GetAllQuotationByFilter` to pass `status` (integer, default `1`) and `isDecore` (boolean, default `false`), added Calendar-matching integer status dropdown (`0` Inquiry, `1` Confirm, `3` Tentative, `2` Cancel) and `Decor` checkbox in `QuotationDashboard`, and wired them into `fetchQuotations`, `Apply`, and `Reset`.
- **Why:** Filter `/quotation/getallbyfilter` by `status` and `isDecore` alongside date range, venue/banquet, and userId.
- **Status:** Applied

## 2026-12-29 — Fix ReferenceError for stId in handleCrCodeSelect in AddStorePO
- **Date:** 2026-12-29
- **Title:** Fix ReferenceError for stId in handleCrCodeSelect in AddStorePO
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Replaced out-of-scope `stId` with `data?.stockTypeId ?? selectedGodownType ?? null` when mapping CR `batchOptions`.
- **Why:** `stId` was block-scoped inside `if (cr)`, causing `ReferenceError: stId is not defined` and triggering `"Failed to load materials for selected CR code."`.
- **Status:** Applied

## 2026-12-29 — Restore Return Qty input in Batch Details and header in Kitchen Details
- **Date:** 2026-12-29
- **Title:** Restore Return Qty input in Batch Details and header in Kitchen Details
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Uncommented the `Return Qty` input in the `Batch Details` sub-table (which also fixes the grid alignment with the delete button) and uncommented the `Return Qty` column header in `Kitchen Details`.
- **Why:** `Return Qty` was commented out in `Batch Details`, making batch return quantity uneditable and shifting the delete button under the `Return Qty` header.
- **Status:** Applied

## 2026-12-29 — Filter batch options by selected Godown (stockTypeId) and batchNo in Store Issue
- **Date:** 2026-12-29
- **Title:** Filter batch options by selected Godown (stockTypeId) and batchNo in Store Issue
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Preserved `stockTypeId` on `batchOptions`, added `getFilteredBatchOptions(item)` to filter batches by `selectedGodownType`, matched both `batchNo` and `stockTypeId` when adding/rendering/saving batch rows, and cleared batch selections when changing Godown in batch mode.
- **Why:** Batches with the same `batchNo` can exist under different `stockTypeId`s (godowns), so batch selection and stock lookup must match both Godown (`stockTypeId`) and `batchNo`.
- **Status:** Applied

## 2026-12-29 — Filter batch options by selected Stock Type in Add Purchase
- **Date:** 2026-12-29
- **Title:** Filter batch options by selected Stock Type in Add Purchase
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** Added `getFilteredBatches(item)` to filter `item.batches` by `Number(b.stockTypeId) === Number(form.stock_type_id)` when `form.isBatchWise` is true (returning `[]` when no stock type is selected), used it in `AutoComplete` options/select and `isExistingBatch`, and cleared unlocked batch/expiry values when changing Stock Type in batch-wise mode.
- **Why:** In batch-wise purchase, only batches belonging to the selected Stock Type should be shown.
- **Status:** Applied

## 2026-12-29 — Require Stock Type when Batch Wise is enabled in Add Purchase
- **Date:** 2026-12-29
- **Title:** Require Stock Type when Batch Wise is enabled in Add Purchase
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** Added validation in `handleSave` requiring `form.stock_type_id` when `form.isBatchWise` is true, and displayed a red `*` indicator on the Stock Type label when `form.isBatchWise` is enabled.
- **Why:** Batch-wise purchases must have a Stock Type selected before saving.
- **Status:** Applied

## 2026-12-29 — Send isExtraRawMaterial and rawMaterialCatId in Raw Material Distribution save payload
- **Date:** 2026-12-29
- **Title:** Send isExtraRawMaterial and rawMaterialCatId in Raw Material Distribution save payload
- **File:** `src/pages/Event/RawMaterialAllocationPage/index.jsx`
- **What changed:** Added `isExtraRawMaterial` (`true` for extra/newly added items or categories, `false` otherwise) and `rawMaterialCatId` to each `eventRawMaterial` item in the save payload, and preserved `isExtraRawMaterial` / `rawMaterialCatId` when mapping fetched items.
- **Why:** Backend save API now expects `isExtraRawMaterial` and `rawMaterialCatId` on `eventRawMaterial` entries.
- **Status:** Applied

## 2026-12-29 — Show only Type 1 template in Custom Package mode for all clients (except userId 359)
- **Date:** 2026-12-29
- **Title:** Show only Type 1 template in Custom Package mode for all clients (except userId 359)
- **File:** `src/partials/modals/menu-report/SelectMenureport.jsx`
- **What changed:** Updated the `mode === "package"` template filter so all clients see only `Type 1` templates, while preserving the existing `Type 19` / `Type 20` rule for `userId === "359"`.
- **Why:** Restrict Custom Package report selection to `Type 1` for all clients while keeping Aroma Caterers (`359`) unchanged.
- **Status:** Applied

## 2026-12-29 — Auto-add category tab when adding extra item from missing category
- **Date:** 2026-12-29
- **Title:** Auto-add category tab when adding extra item from missing category
- **File:** `src/pages/Event/RawMaterialAllocationPage/AddRawMaterial.jsx`, `src/pages/Event/RawMaterialAllocationPage/index.jsx`
- **What changed:** Included `rawMaterialCategoryId` and `rawMaterialCategory` in `AddRawMaterial.jsx` row data, and updated `handleSaveNewMaterial` in `RawMaterialAllocationPage/index.jsx` to create and switch to a new category tab if the added item's category does not have a tab yet (or switch to its existing tab).
- **Why:** Users adding an extra raw material from a category not yet in the event's category tabs need that category tab added automatically.
- **Status:** Applied

## 2026-12-29 — Pass rawMaterialId for newly added items in Raw Material Distribution
- **Date:** 2026-12-29
- **Title:** Pass rawMaterialId for newly added items in Raw Material Distribution
- **File:** `src/pages/Event/RawMaterialAllocationPage/AddRawMaterial.jsx`, `src/pages/Event/RawMaterialAllocationPage/index.jsx`
- **What changed:** Set `rawMaterialId: selectedMaterial.id || null` in `AddRawMaterial.jsx` when creating a new row, and updated `RawMaterialAllocationPage/index.jsx` save payload to send `item.rawMaterialId || null` instead of forcing `null` when `isNewRow` is true.
- **Why:** Newly added extra items selected from the raw material dropdown were sending `rawMaterialId: null` in the save payload.
- **Status:** Applied

## 2026-12-28 — Add isShowCashAmount, isShowChequeAmount, isAdvance toggles for Lock Report
- **Date:** 2026-12-28
- **Title:** Add isShowCashAmount, isShowChequeAmount, isAdvance toggles for Lock Report
- **File:** `src/services/apiServices.js`, `src/pages/Event/QuotationPage/index.jsx`
- **What changed:** Updated `qutationlockreport` to accept `isShowCashAmount`, `isShowChequeAmount`, and `isAdvance` query params (default `0`), and added a Lock Report Options modal in `QuotationPage` with three toggles (default OFF / `0`) passed on report generation.
- **Why:** Support optional visibility of cash amount, cheque amount, and advance details in the quotation lock report.
- **Status:** Applied

## 2026-12-28 — Support isPurchase items in partyWiseEvents for Payment & Receipt modals
- **Date:** 2026-12-28
- **Title:** Support isPurchase items in partyWiseEvents for Payment & Receipt modals
- **File:** `src/pages/payments/CreateBankPayment.jsx`, `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Showed event/purchase selection rows regardless of account-level `isPurchase`, tracked `isPurchase` from the selected `partyWiseEvents` item, derived payload `isPurchase` from selected rows (falling back to account-level `isPurchase`), and always passed the selected `eventId` (and amounts) in `vendorEventsPayment` / `editPayload` instead of nulling/emptying when `isPurchase` is `true`.
- **Why:** `partyWiseEvents` now returns `isPurchase` (`true`/`false`) per item and supplies the purchase ID in `eventId` when `isPurchase` is `true`.
- **Status:** Applied

## 2026-12-28 — Fetch eventStartDateTime via GetEventMasterById for PDF download filenames
- **Date:** 2026-12-28
- **Title:** Fetch eventStartDateTime via GetEventMasterById for PDF download filenames
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`, `src/partials/modals/menu-report/MenuReport.jsx`
- **What changed:** Updated `eventDateLabel` fetching to call `GetEventMasterById(eventId)` first (reading `Event Details[0].eventStartDateTime`), with fallback to `GetAllfunctioneventbyid(eventId)` and `startDate`.
- **Why:** `GetAllfunctioneventbyid` returns `Event Function Details` which may not include `event.eventStartDateTime` (or is skipped when `eventId <= 0`), causing `eventDateLabel` to stay empty and fall back to today's date (`28-12-2026`) instead of the event date (`16-12-2026`).
- **Status:** Applied

## 2026-12-28 — Use ref in defaultLayoutPlugin fileNameGenerator so event date is always current
- **Date:** 2026-12-28
- **Title:** Use ref in defaultLayoutPlugin fileNameGenerator so event date is always current
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`, `src/partials/modals/menu-report/MenuReport.jsx`
- **What changed:** Stored `downloadFileName` / `menuDownloadFileName` in a `useRef` (`downloadFileNameRef` / `menuDownloadFileNameRef`) and returned `ref.current` from `defaultLayoutPlugin`'s `fileNameGenerator`.
- **Why:** `defaultLayoutPlugin` captures `fileNameGenerator` on initial render before the async `GetAllfunctioneventbyid` response updates `eventDateLabel`, causing downloads to use today's date instead of the event date.
- **Status:** Applied

## 2026-12-28 — Improve Godown OPB layout in RawMaterialOPB BatchList
- **Date:** 2026-12-28
- **Title:** Improve Godown OPB layout in RawMaterialOPB BatchList
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Moved per-godown OPB inputs out of the narrow table cell into a dedicated responsive grid sub-row (`Godown Opening Balance`) beneath each batch row, keeping the batch row single-line with a right-aligned OPB total pill.
- **Why:** Eliminate vertical crowding and whitespace in the batch table when multiple godowns are selected.
- **Status:** Applied

## 2026-12-28 — Fix eventDateLabel scope in InvoiceTheme
- **Date:** 2026-12-28
- **Title:** Fix eventDateLabel scope in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Moved `eventDateLabel` state and its `GetAllfunctioneventbyid(eventId)` `useEffect` into the `InvoiceTheme` component body where `downloadFileName` is computed.
- **Why:** Fix `ReferenceError: eventDateLabel is not defined` caused by declaring `eventDateLabel` in the upper config modal component instead of `InvoiceTheme`.
- **Status:** Applied

## 2026-12-28 — Use event date in Quotation and Menu Report PDF download filenames
- **Date:** 2026-12-28
- **Title:** Use event date in Quotation and Menu Report PDF download filenames
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`, `src/partials/modals/menu-report/MenuReport.jsx`
- **What changed:** Fetched the event start date via `GetAllfunctioneventbyid(eventId)` (and `functionDateTime` in `MenuReport.jsx`) and formatted it as `DD-MM-YYYY` for `downloadFileName` in `InvoiceTheme.jsx` and `defaultLayoutPlugin`'s `fileNameGenerator` in `MenuReport.jsx` (falling back to today's date only if no event date is available).
- **Why:** Downloaded Quotation, Invoice, and Menu Report PDFs should include the event date instead of today's date.
- **Status:** Applied

## 2026-12-28 — Support multi-godown stockTypes per batch in RawMaterialOPB
- **Date:** 2026-12-28
- **Title:** Support multi-godown stockTypes per batch in RawMaterialOPB
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Fetched Godowns (`GetStockTypeByUserId` filtered to `mainType === 0` + `useStockTypePermission`), added multi-select **Godown** (`Select mode="multiple"`) and per-godown **OPB** inputs inside each batch row in `BatchList`, rolled godown OPB quantities up to batch OPB and the main row's **Opening Balance** (`getBatchSummary`), and updated `handleSave` to send `batches[].stockTypes` (`{ id, opbStock, stockTypeId, unitId }`).
- **Why:** Match the updated batch-wise OPB payload where each batch supports multiple godowns with individual opening balances that sum to the top-level raw material OPB.
- **Status:** Applied

## 2026-12-28 — Remove default 1100 from Priority (sequence) in AddRawMaterial modal
- **Date:** 2026-12-28
- **Title:** Remove default 1100 from Priority (sequence) in AddRawMaterial modal
- **File:** `src/partials/modals/add-raw-material/AddRawMaterial.jsx`
- **What changed:** Changed initial `priority` from `"1100"` to `""`, changed `formData.append("sequence", ...)` fallback from `1100` to `0`, and updated edit prefill to `rawmaterial.priority ?? rawmaterial.sequence ?? ""`.
- **Why:** Stop defaulting and sending `1100` for Raw Material Priority when creating or editing a raw material.
- **Status:** Applied

## 2026-12-28 — Add Pending Store Issue Report action icon for CR-linked Store Issues
- **Date:** 2026-12-28
- **Title:** Add Pending Store Issue Report action icon for CR-linked Store Issues
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/storepo/StorePo.jsx`, `src/pages/stockmanagement/storepo/constant.jsx`
- **What changed:** Added `GetPendingStoreIssueReport` (`GET /storepo/pendingStoreIssueReport`), wired `handlePendingStoreIssueReport` in `StorePo.jsx`, and rendered a `ClipboardList` action icon (`Pending Store Issue Report`) in `constant.jsx` shown only when the row has a Chef Requisition (`crcode`/`crCode`/`crId`).
- **Why:** Allow generating the pending store issue report directly from Store Issue rows linked to a Chef Requisition.
- **Status:** Applied

## 2026-12-28 — Add Event Date Wise toggle and isChildUser/isEventDateWise params to GetEventByFilter
- **Date:** 2026-12-28
- **Title:** Add Event Date Wise toggle and isChildUser/isEventDateWise params to GetEventByFilter
- **File:** `src/services/apiServices.js`, `src/pages/clientdashboard/ClientDashboard.jsx`
- **What changed:** Updated `GetEventByFilter` to pass `isChildUser` (default `false`), `isEventDateWise` (default `false`), and empty `eventDate: ""`; added an **Event Date Wise** `Switch` toggle in `ClientDashboard.jsx` that updates `isEventDateWise` and re-fetches events.
- **Why:** Support toggling event-date-wise filtering and passing `isChildUser`/`isEventDateWise` to `/eventmaster/getalleventbyfilter`.
- **Status:** Applied

## 2026-12-28 — Read data.events from GetEventByFilter response in ClientDashboard
- **Date:** 2026-12-28
- **Title:** Read data.events from GetEventByFilter response in ClientDashboard
- **File:** `src/pages/clientdashboard/ClientDashboard.jsx`
- **What changed:** Updated `fetchEvents` to read `res?.data?.data?.events` (with fallback to `TodayEvents` / `UpCommingEvents`).
- **Why:** Match the updated `/eventmaster/getalleventbyfilter` response structure returning `data.events`.
- **Status:** Applied

## 2026-12-28 — Fix ReferenceError on COMPLETED status update in StoreRequisition
- **Date:** 2026-12-28
- **Title:** Fix ReferenceError on COMPLETED status update in StoreRequisition
- **File:** `src/pages/stockmanagement/store-requisition/StoreRequisition.jsx`
- **What changed:** Removed the leftover `if (nextStatus === "COMPLETED")` block referencing undefined `poRes` inside `handleStatusChange`.
- **Why:** `poRes` threw a `ReferenceError` after `UpdateStoreReqStatus` succeeded, causing the catch block to show an error popup despite `success: true`.
- **Status:** Applied

## 2026-12-25 — Restrict Bank GST Report sidebar item to userId 376
- **Date:** 2026-12-25
- **Title:** Restrict Bank GST Report sidebar item to userId 376
- **File:** `src/config/menu.config.jsx`
- **What changed:** Added `allowedUserIds: [376]` to the **Bank GST Report** menu entry.
- **Why:** Ensure **Bank GST Report** is visible in the sidebar only for `userId` `376`.
- **Status:** Applied

## 2026-12-25 — Add Category filter, infinite scroll, Quick-Add modals, and auto-select single function in Add Extra Item
- **Date:** 2026-12-25
- **Title:** Add Category filter, infinite scroll, Quick-Add modals, and auto-select single function in Add Extra Item
- **File:** `src/pages/Event/RawMaterialAllocationPage/AddRawMaterial.jsx`
- **What changed:** Added Category `<Select>` filter (with `"All Categories"` default) and `+` button opening `AddRawMaterialCategory`, loaded all items by category on open/change with `onPopupScroll` infinite scrolling on the Item Name `<Select>`, added `+` button next to Item Name opening `AddRawMaterialModal`, and auto-selected `eventFunctionId` when `eventFunctions.length === 1`.
- **Why:** Let users browse/filter all raw materials by category with infinite scroll, add categories or raw materials inline, and skip function selection when only one function exists.
- **Status:** Applied

## 2026-12-25 — Add Sorting dropdown to Crockery Configuration Export PDF modal
- **Date:** 2026-12-25
- **Title:** Add Sorting dropdown to Crockery Configuration Export PDF modal
- **File:** `src/services/apiServices.js`, `src/pages/Configuration/CrockeryConfiguration/crokeryConfiguration/crokeryconfiguration.jsx`
- **What changed:** Added `sorting` query parameter (default `"Normal"`) to `reportpdfforrmdisposable` (`/event-rm-Disposable/pdf`), added `sorting` state and **Sorting** dropdown (`Normal`, `Ascending (A-Z)`, `Descending (Z-A)`) to the Export PDF configuration modal in `crokeryconfiguration.jsx`, and passed `sorting` on export.
- **Why:** Allow sorting items in the Crockery Configuration PDF export as Normal, Ascending (A-Z), or Descending (Z-A).
- **Status:** Applied

## 2026-12-25 — Move TDS (%) & Total Amount to parent Labour row and add shift drag-and-drop sortOrder
- **Date:** 2026-12-25
- **Title:** Move TDS (%) & Total Amount to parent Labour row and add shift drag-and-drop sortOrder
- **File:** `src/pages/Event/LabourOtherManagementPage/index.jsx`
- **What changed:** Moved editable **TDS (%)** and net **Total Amount** (`actualPrice`) next to **Estimated Cost** on the parent labour row (auto-filling `tdsPercent` on vendor select and saving `tdsPercent` and `actualPrice` on `eventLaborDetails`), restored shift rows to `price * qty + transport` (`totalprice`), and added HTML5 drag-and-drop reordering (`GripVertical` handle + 1-based `sortOrder`) on `labourShift` items.
- **Why:** Match the updated `AddUpdateLabor` payload (`actualPrice` and `tdsPercent` at `eventLaborDetails` level, 1-based `sortOrder` on `labourShift`) and allow drag-and-drop shift reordering.
- **Status:** Applied

## 2026-12-25 — Make From Date and To Date pickers full width in BankGstReport
- **Date:** 2026-12-25
- **Title:** Make From Date and To Date pickers full width in BankGstReport
- **File:** `src/pages/payments/BankGstReport.jsx`
- **What changed:** Added `wrapperClassName="w-full"` to both `DatePicker` inputs (`From Date` and `To Date`).
- **Why:** Ensure the date inputs fill the full width of their grid columns.
- **Status:** Applied

## 2026-12-25 — Update BankGstReport filters (5 columns, Search first, Apply button) and rename Total Amount to Paid Amount
- **Date:** 2026-12-25
- **Title:** Update BankGstReport filters (5 columns, Search first, Apply button) and rename Total Amount to Paid Amount
- **File:** `src/pages/payments/BankGstReport.jsx`
- **What changed:** Changed the filter bar to a 5-column layout with **Search** in the first column, followed by **From Date**, **To Date**, **Bank Account**, and an **Apply** button (`fetchReport` runs on mount and on clicking Apply), and renamed **Total Amount** to **Paid Amount** in the summary card and table header.
- **Why:** Match the requested 5-column filter order with explicit Apply trigger and Paid Amount terminology.
- **Status:** Applied

## 2026-12-25 — Add Bank GST Report page, API, route, and sidebar entry under Account
- **Date:** 2026-12-25
- **Title:** Add Bank GST Report page, API, route, and sidebar entry under Account
- **File:** `src/pages/payments/BankGstReport.jsx`, `src/services/apiServices.js`, `src/auth/moduleRouteMap.js`, `src/config/menu.config.jsx`, `src/routing/AppRoutingSetup.jsx`
- **What changed:** Added `GetBankGstReportData` (`GET /gst-report/bank-gst-data`), created `BankGstReport.jsx` with From Date, To Date, Bank Account (`bankAccountId`), search filter, KPI summary cards, paginated table, and totals row, registered `/bank-gst-report` in `AppRoutingSetup.jsx` and `moduleRouteMap.js`, and added **Bank GST Report** under **Account** below **GST Report** in `menu.config.jsx`.
- **Why:** Provide a dedicated Bank GST Report page under the Account sidebar section backed by `/gst-report/bank-gst-data`.
- **Status:** Applied

## 2026-12-25 — Forward GST & OPB fields to CreateCashRecipet on edit
- **Date:** 2026-12-25
- **Title:** Forward GST & OPB fields to CreateCashRecipet on edit
- **File:** `src/pages/payments/CashRecipet.jsx`, `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Forwarded `actualAmount`, `includeGST`, `cgst`, `sgst`, `igst`, and `isOpb` from `Getpaymentvendordata` into `tableData` in `CashRecipet.jsx`, and prefilled `isOpb` / `opbAmnt` alongside the GST fields in `CreateCashRecipet.jsx`.
- **Why:** Ensure editing a receipt in `CashRecipet` populates `includeGST`, `cgst`, `sgst`, `igst`, `actualAmount`, and `isOpb` from the GET API response.
- **Status:** Applied

## 2026-12-25 — Add Include GST toggle and CGST/SGST/IGST amount fields in CreateCashRecipet
- **Date:** 2026-12-25
- **Title:** Add Include GST toggle and CGST/SGST/IGST amount fields in CreateCashRecipet
- **File:** `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Added `includeGST` toggle and `cgst`, `sgst`, `igst` amount inputs (plus read-only Total Amount With GST preview), sent `actualAmount`, `includeGST`, `cgst`, `sgst`, `igst`, and `totalReceivedAmount`/`receivedAmount` (`actualAmount + cgst + sgst + igst`) in both Add and Edit payloads, prefilled GST fields on edit, and displayed `item.receivedAmount || item.payAmount` in the Payment Information table.
- **Why:** Support optional GST amounts on receipts while keeping `actualAmount` as the pre-tax amount and `totalReceivedAmount` as the tax-inclusive total.
- **Status:** Applied

## 2026-12-25 — Add Est. Price (`actualPrice`), editable TDS (%), and post-TDS Total (`totalprice`) in Labour Management
- **Date:** 2026-12-25
- **Title:** Add Est. Price (`actualPrice`), editable TDS (%), and post-TDS Total (`totalprice`) in Labour Management
- **File:** `src/pages/Event/LabourOtherManagementPage/index.jsx`
- **What changed:** Added `computeShiftAmounts` (`estimatePrice = price * qty + transport`, `total = estimatePrice - (estimatePrice * tdsPercent) / 100`), auto-filled `tdsPercent` from the selected vendor in `handleContactChange` and `addShiftRow`, added **Est. Price** and editable **TDS (%)** columns to both desktop and mobile shift rows, and updated `AddUpdateLabor` save/GET mapping to store `actualPrice`, `tdsPercent`, and post-TDS `totalprice`.
- **Why:** Track pre-TDS estimate price in `actualPrice`, deductible TDS percentage in `tdsPercent`, and final net total after TDS in `totalprice`.
- **Status:** Applied

## 2026-12-25 — Add TDS (%) field (`tdsPercent`) to Add/Edit Customer
- **Date:** 2026-12-25
- **Title:** Add TDS (%) field (`tdsPercent`) to Add/Edit Customer
- **File:** `src/pages/master/customer/index.jsx`, `src/partials/modals/add-customer/AddCustomer.jsx`
- **What changed:** Mapped `tdsPercent` in both `FetchCustomer` and `SearchCustomerApi` formatters in `customer/index.jsx`, and added `tdsPercent` to `initialFormState`, edit prefill, `FormData` submission, and the **TDS (%)** input field in `AddCustomer.jsx`.
- **Why:** Allow entering and editing customer TDS percentage (`tdsPercent`) in Customer Master.
- **Status:** Applied

## 2026-12-25 — Add TDS (%) field (`tdsPercent`) to Add/Edit Vendor
- **Date:** 2026-12-25
- **Title:** Add TDS (%) field (`tdsPercent`) to Add/Edit Vendor
- **File:** `src/pages/master/vendor-master/index.jsx`, `src/partials/modals/add-vendor/AddVendor.jsx`
- **What changed:** Added `tdsPercent` to `formatCustomerData` in `vendor-master/index.jsx`, and added `tdsPercent` to `initialFormState`, edit prefill, `FormData` submission, and the **TDS (%)** input field in `AddVendor.jsx`.
- **Why:** Allow entering and editing vendor TDS percentage (`tdsPercent`) in Vendor Master.
- **Status:** Applied

## 2026-12-24 — Pass empty sorting key in InvoiceTheme
- **Date:** 2026-12-24
- **Title:** Pass empty sorting key in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Fixed `sorting` in `options` (`sorting: ""`) and added `sorting: ""` to the `AddExclusiveReport` payload.
- **Why:** Ensure `sorting` is sent as an empty string without syntax errors when generating exclusive reports from `InvoiceTheme`.
- **Status:** Applied

## 2026-12-24 — Add Sorting dropdown gated by isSorting in MenuReport
- **Date:** 2026-12-24
- **Title:** Add Sorting dropdown gated by isSorting in MenuReport
- **File:** `src/partials/modals/menu-report/MenuReport.jsx`
- **What changed:** Added `showSortingDropdown` and `selectedSorting` state (default `"Normal"`), enabled `showSortingDropdown` when `config.isSorting` is `1`, rendered a **Sorting** `<Select>` with options `Ascending`, `Descending`, and `Normal`, and passed `sorting` in `buildPayload`.
- **Why:** Allow users to choose report sorting (`Ascending`, `Descending`, `Normal`) when `isSorting` is enabled on the template configuration.
- **Status:** Applied

## 2026-12-24 — Hide Type & Party in Date Wise mode and polish UI in AddStorePOReturn
- **Date:** 2026-12-24
- **Title:** Hide Type & Party in Date Wise mode and polish UI in AddStorePOReturn
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Hid the **Type** and **Party** fields when `isDateWise` is enabled (so the form cleanly shows Start Date, End Date, Return Date, and Remark), styled the **Date Wise** header toggle pill, and tightened the padding of the expanded **Store Issue Details** row.
- **Why:** Type and Party are PO-specific and not applicable in Date Wise mode across multiple store issues.
- **Status:** Applied

## 2026-12-24 — Support any combination of batch-wise, kitchen-wise, and store issue returns in Date Wise mode
- **Date:** 2026-12-24
- **Title:** Support any combination of batch-wise, kitchen-wise, and store issue returns in Date Wise mode
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Removed mutual-exclusivity checks between `batchWiseDetails`, `kitchenWiseDetails`, and `storeIssueDetails` in Date Wise mapping, `buildNewItem`, `handleSave` validation/payload, and editable `Store Issue Details` rows; added `computeCombinedQty` so parent Return Qty sums across all active sub-rows; preserved `storeIssueDetailId`/`storeIssueId` on kitchen rows.
- **Why:** Allow users in Date Wise mode to return batch-wise, kitchen-wise, and regular store issue quantities individually, in any two-way combination, or all three together.
- **Status:** Applied

## 2026-12-24 — Wire AddDatewiseStoreIssueReturn save API & editable Store Issue rows in AddStorePOReturn
- **Date:** 2026-12-24
- **Title:** Wire AddDatewiseStoreIssueReturn save API & editable Store Issue rows in AddStorePOReturn
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Added `AddDatewiseStoreIssueReturn` (`POST /storeissuereturn/addDatewiseStoreIssueReturn`), initialized editable `storeIssueRows` for non-batch/non-kitchen date-wise items with `updateStoreIssueRowQty`, preserved `storeIssueDetailId`/`storeIssueId` on batch rows, and routed `handleSave` to `AddDatewiseStoreIssueReturn` with `{ rawMaterialDetails: [{ batchWiseDetails, kitchenWiseDetails, rawMaterialId, storeIssueDetails }], returndate, userId }` whenever `isDateWise` is enabled.
- **Why:** Save Date Wise Store Issue Returns (including batch-wise, kitchen-wise, and normal store issue details) through `/storeissuereturn/addDatewiseStoreIssueReturn`.
- **Status:** Applied

## 2026-12-24 — Show expandable Store Issue Details alongside Batch/Kitchen Details in AddStorePOReturn
- **Date:** 2026-12-24
- **Title:** Show expandable Store Issue Details alongside Batch/Kitchen Details in AddStorePOReturn
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Enabled the expand/collapse chevron button whenever `storeIssueDetails` has entries (in addition to `isBatchWise` and `isKitchenWise`), and rendered a **Store Issue Details** sub-table showing PO Code, Date, Party / Event, Godown / Kitchen, Unit, Qty, Remaining, and Returned.
- **Why:** Allow users in Date Wise mode to expand each raw material row to inspect its underlying Store Issues as well as Batch Details when present.
- **Status:** Applied

## 2026-12-24 — Map getDatewiseStoreIssueData response fields in AddStorePOReturn
- **Date:** 2026-12-24
- **Title:** Map getDatewiseStoreIssueData response fields in AddStorePOReturn
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Updated the `GetDatewiseStoreIssueData` response mapper to read `rawMaterialId`, `rawMaterialName`, `unitId`, `unitName`, `totalQty`, `totalRemainingQty`, `totalReturnedQty`, `batchWiseDetails`, `kitchenWiseDetails`, and `storeIssueDetails` directly from each returned raw material entry.
- **Why:** Ensure all raw materials returned by `/storeissuereturn/getDatewiseStoreIssueData` appear in the item selector with their batch-wise, kitchen-wise, and store issue details.
- **Status:** Applied

## 2026-12-24 — Add Date Wise toggle & date-range fetch in AddStorePOReturn
- **Date:** 2026-12-24
- **Title:** Add Date Wise toggle & date-range fetch in AddStorePOReturn
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Added `GetDatewiseStoreIssueData` (`GET /storeissuereturn/getDatewiseStoreIssueData?startDate=...&endDate=...&userId=...`), added a **Date Wise** `Switch` toggle in `AddStorePOReturn`, showed **Start Date** and **End Date** pickers when Date Wise is enabled, fetched and mapped date-wise store issue items into `availableItems`, and enabled **Return Date** and save without requiring a PO code when Date Wise is on.
- **Why:** Allow creating Store Issue Returns across a date range using `/storeissuereturn/getDatewiseStoreIssueData`.
- **Status:** Applied

## 2026-12-24 — Preserve unitId and existing batches across category switches in RawMaterialOPB
- **Date:** 2026-12-24
- **Title:** Preserve unitId and existing batches across category switches in RawMaterialOPB
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Cached `unitId` (with `raw.unit?.id` fallback) and `batches` in `rawMaterialsCacheRef.current`, and fell back to `rawMaterialsCacheRef.current[rawMaterialId]` in `handleSave` when `rawMaterialId` is not in the currently visible category/page (`rawOriginalData`).
- **Why:** Switching between categories (e.g. VEGETABLE and FRUIT) before saving caused `rawOriginalData.find(...)` to return `undefined`, sending `unitId: 0` for items from the previous category.
- **Status:** Applied

## 2026-12-24 — Auto-populate raw material items when selecting an Approved Purchase Request in AddAutoManualPO
- **Date:** 2026-12-24
- **Title:** Auto-populate raw material items when selecting an Approved Purchase Request in AddAutoManualPO
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Extracted `mapRawItemToRow` and added `handleApprovedPurchaseChange` so selecting an Approved Purchase Request fetches all its raw materials (`SearchRawMaterial`) and automatically adds them into the `items` table (while preserving existing `editData` items on edit prefill).
- **Why:** Avoid forcing users to manually search and pick each raw material from the dropdown after selecting an Approved Purchase Request.
- **Status:** Applied

## 2026-12-23 — Display Expiry Date in DD/MM/YYYY format in RawMaterialOPB
- **Date:** 2026-12-23
- **Title:** Display Expiry Date in DD/MM/YYYY format in RawMaterialOPB
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Replaced native `<input type="date">` (which rendered `MM/DD/YYYY` in the browser) with `antd` `DatePicker` formatted as `DD/MM/YYYY` using `dayjs` (`customParseFormat`) for both the main-row and batch-row Expiry Date fields.
- **Why:** Display the exact `dd/MM/yyyy` date provided by the backend (e.g. `15/06/2026` instead of `06/15/2026`).
- **Status:** Applied

## 2026-12-23 — Add Start Date & End Date filters to Stock Report (Batch Wise)
- **Date:** 2026-12-23
- **Title:** Add Start Date & End Date filters to Stock Report (Batch Wise)
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/stockreport/StockReport.jsx`
- **What changed:** Added `startDate` and `endDate` query params to `GetBatchWiseStockPdfReport` (`/datewisestockreport/generate-batch-wise-report`), and added **From Date** (`dwsBFrom`) and **To Date** (`dwsBTo`) date inputs to the **Stock Report (Batch Wise)** section in `StockReport.jsx`.
- **Why:** Allow filtering the batch-wise stock PDF report by start date and end date.
- **Status:** Applied

## 2026-12-23 — Compute Opening Balance sum & Price average from batches in RawMaterialOPB
- **Date:** 2026-12-23
- **Title:** Compute Opening Balance sum & Price average from batches in RawMaterialOPB
- **File:** `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Added `getBatchSummary` to compute total `opbStock` and average `price` across existing and new batch rows; when `batchWise` is enabled, made main-row **Opening Balance** and **Price** non-editable and driven by the batch summary (instead of normal OPB values), hid the main-row **Expiry Date** column, restored the **Price** table cell, and synced `opbStock` / `supplierRate` in `handleSave`.
- **Why:** Normal OPB values and Expiry Date should not appear or be editable on the main row when Batch Wise is enabled; main-row Opening Balance and Price should reflect the batch total and average price.
- **Status:** Applied

## 2026-12-23 — Wire Batch Wise toggle, GET/save payload, and delete batch API in RawMaterialOPB
- **Date:** 2026-12-23
- **Title:** Wire Batch Wise toggle, GET/save payload, and delete batch API in RawMaterialOPB
- **File:** `src/services/apiServices.js`, `src/pages/master/RawMaterialOPB/RawMaterialOPB.jsx`
- **What changed:** Added `isBatchwise` query parameter to `GetOPBItems`, added `DeleteOPBBatch` (`DELETE /rawmaterialopb/delete-batch`), gated the Batch Wise toggle behind `hasModuleAccess("BatchWise Purchase")`, connected `handleDeleteBatch` to `DeleteOPBBatch`, and updated `handleSave` to send `{ isBatchwise, items, userId }` with `batches` populated when `batchWise` is enabled and `[]` when disabled.
- **Why:** Support batch-wise Raw Material Opening Balance viewing, saving, and deleting when the BatchWise Purchase module is enabled.
- **Status:** Applied

## 2026-12-23 — Use logo_big_ribbon.svg as temporary sidebar logo for JCx/JCxPro
- **Date:** 2026-12-23
- **Title:** Use logo_big_ribbon.svg as temporary sidebar logo for JCx/JCxPro
- **File:** `src/layouts/demo1/sidebar/SidebarHeader.jsx`
- **What changed:** Updated `LOGO_MAP.jcx.default` and `LOGO_MAP.jcxpro.default` to `/images/logo_big_ribbon.svg` with `.default-logo` height `h-[80px]`, and restored `monogram` / `monogramWhite` to `/images/monogram.svg` / `/images/monogram_white.svg` with `.small-logo` sized to `h-[42px] w-[42px] object-contain` for the collapsed sidebar.
- **Why:** Display `logo_big_ribbon.svg` larger in the expanded sidebar header and fit `monogram.svg` cleanly in the collapsed sidebar without overlapping the toggle button.
- **Status:** Applied

## 2026-12-23 — Default Approved Qty to Req Qty to Store in Approve mode and send 0 otherwise
- **Date:** 2026-12-23
- **Title:** Default Approved Qty to Req Qty to Store in Approve mode and send 0 otherwise
- **File:** `src/pages/stockmanagement/PurchaseApproveRequest/AddPurchaseApproveReq.jsx`
- **What changed:** In `mapRawMaterialRow`, when `isApproveMode` is true and `r.approvedQty` is `0` or empty, initialized `approvedQty` to `r.requestQty` (Req Qty to Store); in `buildRequestPayload`, sent `0` for `approvedQty` when not in `isApproveMode` (and `Number(item.approvedQty) || 0` in `isApproveMode`).
- **Why:** Pre-fill `Approved Qty` from `Req Qty to Store` when approving a request if `approvedQty` is 0, while still sending `0` when not in approve mode or when explicitly set to `0`.
- **Status:** Applied

## 2026-12-22 — Show Batch Wise and Kitchen Wise tags in Purchase table
- **Date:** 2026-12-22
- **Title:** Show Batch Wise and Kitchen Wise tags in Purchase table
- **File:** `src/pages/stockmanagement/purchase/constant.jsx`
- **What changed:** Added a custom cell renderer on the `voucher` (`Voucher No.`) column to display `Kitchen Wise` when `isKitchenWise` is true and `Batch Wise` when `isBatchWise` is true.
- **Why:** Visually indicate batch-wise and kitchen-wise entries in the Purchase listing table.
- **Status:** Applied

## 2026-12-22 — Include batch rows with qty 0 in batch-wise Store Issue payload
- **Date:** 2026-12-22
- **Title:** Include batch rows with qty 0 in batch-wise Store Issue payload
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Changed `batchList` filter in `buildBatchWisePayload` from `.filter((row) => row.batchNo && row.qty > 0)` to `.filter((row) => row.batchNo)`.
- **Why:** Batch rows added in the UI with empty/0 Qty were being stripped out of `batchList`, sending `batchList: []`.
- **Status:** Applied

## 2026-12-22 — Show avgRate on Store Issue main row and per-batch Rate in Batch Details
- **Date:** 2026-12-22
- **Title:** Show avgRate on Store Issue main row and per-batch Rate in Batch Details
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Prioritized `avgRate` for `item.rate` in `handleSelectItem` and `editData`, mapped `batch.rate` into `batchOptions` / `detailRows` / `addBatchRows`, and added a `Rate` column (`₹{batchRate}`) in the expanded `Batch Details` sub-table.
- **Why:** Display `avgRate` in the main Store Issue Rate column and each batch's `rate` inside the batch-wise details rows.
- **Status:** Applied

## 2026-12-22 — Show GRN No. column in Auto Manual PO table
- **Date:** 2026-12-22
- **Title:** Show GRN No. column in Auto Manual PO table
- **File:** `src/pages/stockmanagement/auto-manual-po/constant.jsx`
- **What changed:** Added a `GRN No.` column (`accessorKey: "grnNumber"`) after `Voucher No.` in `columns` for the Purchase Orders (Auto/Manual PO) table.
- **Why:** Display `grnNumber` returned by `GetAllAutoManualPO` in the Purchase Orders listing.
- **Status:** Applied

## 2026-12-22 — Send rate in batch-wise and kitchen-wise Store Issue save/update payloads
- **Date:** 2026-12-22
- **Title:** Send rate in batch-wise and kitchen-wise Store Issue save/update payloads
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Added `rate` inside `details[]` and `batchList[]` in `buildBatchWisePayload`, and inside `details[]` in `buildKitchenWisePayload`.
- **Why:** Persist item/batch `rate` in batch-wise and kitchen-wise Store Issue add/update API requests.
- **Status:** Applied

## 2026-12-22 — Map PO price to rate and send rate in Store Issue save/update payload
- **Date:** 2026-12-22
- **Title:** Map PO price to rate and send rate in Store Issue save/update payload
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Mapped `rate` from `detail.rate ?? detail.price ?? detail.supplierRate ?? null` in `handlePoCodeSelect` (both batch-wise and normal modes) and included `rate: Number(item.rate ?? 0)` in each `details[]` item of the `AddStorePOApi` payload.
- **Why:** Display the PO item's `price` as `rate` in Store Issue and persist `rate` in the Store Issue save/update API.
- **Status:** Applied

## 2026-12-22 — Add isShowRemainingAmount to GetQuotationReport and InvoiceTheme
- **Date:** 2026-12-22
- **Title:** Add isShowRemainingAmount to GetQuotationReport and InvoiceTheme
- **File:** `src/services/apiServices.js`, `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Added `isShowRemainingAmount = 0` parameter and query param to `GetQuotationReport`, and wired `isShowRemainingAmount` through `fetchAllModuleConfigs`, `generateQuotationPdfs`, and `handleConfigGenerate` in `InvoiceTheme.jsx`.
- **Why:** Support toggling and sending `isShowRemainingAmount` in the quotation/invoice report API.
- **Status:** Applied

## 2026-12-22 — Set qty from closingStock in Auto Manual PO when Purchase Approved is enabled
- **Date:** 2026-12-22
- **Title:** Set qty from closingStock in Auto Manual PO when Purchase Approved is enabled
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Updated `handleSelectItem` so when `isPurchaseApproved` is true, `qty` is initialized from `rawItem.closingStock ?? ""` and `total_price` is calculated with `calcTotal`.
- **Why:** Populate `Total Qty` from `closingStock` returned by `SearchRawMaterial` when an Approved Purchase Request is selected.
- **Status:** Applied

## 2026-12-21 — Show raw material Rate column in Store Issue Details table
- **Date:** 2026-12-21
- **Title:** Show raw material Rate column in Store Issue Details table
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Added `rate` mapping from raw material / detail items (`supplierRate` / `price` / `rate`), added a deduplicated `SearchRawMaterial` fallback effect for items missing `rate`, and rendered a `Rate` column (`₹{item.rate}`) in the `Store Issue Details` table.
- **Why:** Display each raw material's rate from Raw Material Master in the Store Issue Details table.
- **Status:** Applied

## 2026-12-21 — Use d.qty directly without adding extraQty in Generate Purchase Invoice
- **Date:** 2026-12-21
- **Title:** Use d.qty directly without adding extraQty in Generate Purchase Invoice
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** Removed the `poData.isStoreGenerated` `qty + extraQty` addition in the `[poData]` prefill effect and used `d.qty` directly for `qty`, `total_price`, and `originalQty`.
- **Why:** `d.qty` from Auto Manual PO already includes `extraQty`, so adding `extraQty` again in Generate Purchase Invoice double-counted it.
- **Status:** Applied

## 2026-12-21 — Fix ReferenceError on resolvedCrCode in Store Issue PO Code selection
- **Date:** 2026-12-21
- **Title:** Fix ReferenceError on resolvedCrCode in Store Issue PO Code selection
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Hoisted `let resolvedCrCode = null` outside `if (po)` in `handlePoCodeSelect` and removed the unintended `resolvedCrCode` block from `handleCrCodeSelect`.
- **Why:** `resolvedCrCode` was block-scoped inside `if (po)` and referenced outside it, causing a `ReferenceError` and showing `"Failed to load details for selected PO code."` even when `GetByPoCode` succeeded.
- **Status:** Applied

## 2026-12-21 — Auto-select and override Chef Requisition from po.crId when selecting PO Code in Store Issue
- **Date:** 2026-12-21
- **Title:** Auto-select and override Chef Requisition from po.crId when selecting PO Code in Store Issue
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** In `handlePoCodeSelect`, when `po.crId` is returned, matched it against `crCodes` (with fallback to `GetAllChefReq(userId)`) and overrode `selectedCrCode` (or cleared it if `!po.crId`), and merged `requestedQty` from `GetMaterialByCrcode` when missing so Batchwise + PO Code + Chef Requisition all work together. Also prioritized `selectedPoCode` over `selectedCrCode` in the `isBatchNoMode` toggle effect.
- **Why:** Display the PO's linked Chef Requisition in the CR dropdown when selecting a PO Code, override any previously selected CR Code, and keep `Requested Qty` populated when Batchwise, PO Code, and Chef Requisition are all selected.
- **Status:** Applied

## 2026-12-21 — Auto-calculate Qty as remainingChefRequestedQty + extraQty in Auto Manual PO
- **Date:** 2026-12-21
- **Title:** Auto-calculate Qty as remainingChefRequestedQty + extraQty in Auto Manual PO
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Updated `updateItem` so editing `extraQty` when `isStoreGenerated` is true recalculates `qty = Number(item.remainingChefRequestedQty ?? item.originalQty ?? 0) + (parseFloat(value) || 0)` and updates `total_price`, which is sent in the `AddAutoManualPOApi` payload.
- **Why:** Automatically reflect `extraQty` changes in `qty` and persist the updated `qty` on Auto Manual PO update.
- **Status:** Applied

## 2026-12-21 — Auto-calculate Qty as remainingChefReqQty + extraQty in Store Requisition
- **Date:** 2026-12-21
- **Title:** Auto-calculate Qty as remainingChefReqQty + extraQty in Store Requisition
- **File:** `src/pages/stockmanagement/store-requisition/AddStoreRequisition.jsx`
- **What changed:** Updated `updateExtraQty` so changing `extraQty` when `isContainChefRequisition` is true recalculates `qty = Number(item.remainingChefReqQty ?? item.originalQty ?? 0) + (parseFloat(extraQty) || 0)`, which is then sent in the `AddStoreReq` payload.
- **Why:** Automatically add `extraQty` to `remainingChefReqQty` in `Qty` and persist the updated `qty` on save.
- **Status:** Applied

## 2026-12-21 — Make Qty non-editable in Store Requisition when isContainChefRequisition is true
- **Date:** 2026-12-21
- **Title:** Make Qty non-editable in Store Requisition when isContainChefRequisition is true
- **File:** `src/pages/stockmanagement/store-requisition/AddStoreRequisition.jsx`
- **What changed:** Added `readOnly={isContainChefRequisition}`, `disabled={isContainChefRequisition}`, and disabled styling to the `Qty` input in the selected items list.
- **Why:** Prevent editing `Qty` when `isContainChefRequisition` is true so only `Extra Qty` can be modified.
- **Status:** Applied

## 2026-12-21 — Include crId from editData in Store Requisition add/update payload
- **Date:** 2026-12-21
- **Title:** Include crId from editData in Store Requisition add/update payload
- **File:** `src/pages/stockmanagement/store-requisition/AddStoreRequisition.jsx`
- **What changed:** Added `crId: isEdit ? (editData?.crId || null) : null` to the `AddStoreReq` payload in `save()`.
- **Why:** Preserve `crId` from the Store Requisition GET response and pass `null` instead of `0` when no `crId` is present.
- **Status:** Applied

## 2026-12-21 — Make Qty non-editable in Auto Manual PO when isStoreGenerated is true
- **Date:** 2026-12-21
- **Title:** Make Qty non-editable in Auto Manual PO when isStoreGenerated is true
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added `readOnly={isStoreGenerated}`, `disabled={isStoreGenerated}`, and disabled styling to the `Qty` input in the `Auto Manual PO Details` table.
- **Why:** Prevent editing `Qty` on Store Requisition-generated Auto Manual POs where only `Extra Qty` is editable.
- **Status:** Applied

## 2026-12-21 — Disable Purchase Approved toggle and style editable Extra Qty when isStoreGenerated is true
- **Date:** 2026-12-21
- **Title:** Disable Purchase Approved toggle and style editable Extra Qty when isStoreGenerated is true
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added `disabled={isStoreGenerated}` to the `Purchase Approved` `Switch` and gave the `Extra Qty` input a visible `border-slate-200 bg-white` style.
- **Why:** Keep `Purchase Approved` non-editable and make `Extra Qty` clearly editable on Store Requisition-generated Auto Manual POs.
- **Status:** Applied

## 2026-12-21 — Sum qty and extraQty in Generate Purchase Invoice when poData.isStoreGenerated is true
- **Date:** 2026-12-21
- **Title:** Sum qty and extraQty in Generate Purchase Invoice when poData.isStoreGenerated is true
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** In the `[poData]` prefill effect, computed `effectiveQty = Number(d.qty || 0) + Number(d.extraQty || 0)` when `poData.isStoreGenerated` is true, and used it for `qty`, `total_price`, and `originalQty`.
- **Why:** Display and save the combined `qty + extraQty` when generating a Purchase Invoice from a Store Requisition-generated Auto Manual PO.
- **Status:** Applied

## 2026-12-21 — Send PENDING / existing status instead of empty string in Auto Manual PO save/update
- **Date:** 2026-12-21
- **Title:** Send PENDING / existing status instead of empty string in Auto Manual PO save/update
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Changed `status: ""` in `handleSave` payload to `status: isEdit ? (editData?.status || "PENDING") : "PENDING"`.
- **Why:** Preserve the PO status (`PENDING` or existing `editData.status`) on add/update instead of overwriting it with an empty string.
- **Status:** Applied

## 2026-12-21 — Support isStoreGenerated, extraQty, and remainingChefRequestedQty in Auto Manual PO
- **Date:** 2026-12-21
- **Title:** Support isStoreGenerated, extraQty, and remainingChefRequestedQty in Auto Manual PO
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Derived `isStoreGenerated` from `editData`, prefilled `extraQty` and `remainingChefRequestedQty` from `editData.details`, rendered a non-editable `Chef Req. Qty` column and editable `Extra Qty` column in the details table when `isStoreGenerated` is true, and included `isStoreGenerated`, `extraQty`, and `remainingChefRequestedQty` in the `AddAutoManualPOApi` add/update payload.
- **Why:** Support Store Requisition-generated Auto Manual POs by displaying and persisting `extraQty` and non-editable `remainingChefRequestedQty` when `isStoreGenerated` is true.
- **Status:** Applied

## 2026-12-21 — Show Chef Requested Qty and Extra Qty in Store Requisition Details modal when isContainChefRequisition is true
- **Date:** 2026-12-21
- **Title:** Show Chef Requested Qty and Extra Qty in Store Requisition Details modal when isContainChefRequisition is true
- **File:** `src/pages/stockmanagement/store-requisition/constant.jsx`
- **What changed:** Checked `isContainChefRequisition` on `record` (with fallback to `record.raw`) inside `ViewModal`, and conditionally rendered `Chef Req. Qty` (`remainingChefReqQty` / `remainingChefRequestedQty`) and `Extra Qty` (`extraQty`) columns in the items table (widening modal width to `740` when shown).
- **Why:** Display Chef Requested Qty and Extra Qty in the Store Requisition Details view when `isContainChefRequisition` is true.
- **Status:** Applied

## 2026-12-19 — Generate Auto Manual PO when Store Requisition status is Completed
- **Date:** 2026-12-19
- **Title:** Generate Auto Manual PO when Store Requisition status is Completed
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/store-requisition/StoreRequisition.jsx`, `src/pages/stockmanagement/store-requisition/constant.jsx`
- **What changed:** Added `GenerateAutoManualPoFromStoreReq(srId, userId)` calling `POST /storerequisition/generate-auto-manual-po?srId=${srId}&userId=${userId}`, called it inside `handleStatusChange` when `status` is changed to `COMPLETED`, and added a `Convert to Auto Manual PO` icon button (`ki-filled ki-arrows-loop`) in the Action column for completed Store Requisitions.
- **Why:** Automatically generate a Manual PO when a Store Requisition is marked as Completed and provide a Convert action icon on completed rows.
- **Status:** Applied

## 2026-12-19 — Support isContainChefRequisition, remainingChefReqQty, and extraQty in Store Requisition
- **Date:** 2026-12-19
- **Title:** Support isContainChefRequisition, remainingChefReqQty, and extraQty in Store Requisition
- **File:** `src/pages/stockmanagement/store-requisition/AddStoreRequisition.jsx`
- **What changed:** Read `isContainChefRequisition` from `editData`, mapped `extraQty` and `remainingChefReqQty` from `editData.details`, conditionally rendered the `Rem. CR Qty` and editable `Extra Qty` columns only when `isContainChefRequisition` is true, and sent `isContainChefRequisition`, `extraQty`, and `remainingChefReqQty` in the `AddStoreReq` payload.
- **Why:** Support Store Requisitions generated from Chef Requisitions by showing and persisting `remainingChefReqQty` and `extraQty` only when `isContainChefRequisition` is true.
- **Status:** Applied

## 2026-12-18 — Add multi-select Kitchen Type and Party/Event filter to Store Issue Report modal
- **Date:** 2026-12-18
- **Title:** Add multi-select Kitchen Type and Party/Event filter to Store Issue Report modal
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/storepo/StorePo.jsx`
- **What changed:** Updated `generateDatewiseStoreIssueReport` to accept `kitchenTypeIds = []` and `eventId = null` and send them via `axios.post("storepo/datewiseStoreIssueReport", null, { params, paramsSerializer: { indexes: null } })`. In `StorePo.jsx`'s `DateRangeReportModal`, replaced the single Kitchen Type select with an Antd multi-select (`kitchenTypeIds`), fetched Party/Event options via `getpartywitheventforstock(userId)` (`/storepo/getallparties`), added a single-select searchable Party / Event dropdown (`eventId`), and passed both to `generateDatewiseStoreIssueReport`.
- **Why:** Support filtering the Store Issue Report PDF by multiple kitchen types (`kitchenTypeIds`) and a single optional party/event (`eventId`).
- **Status:** Applied

## 2026-12-18 — Fix z-index layering between sticky toolbar and table header in Agency Distribution
- **Date:** 2026-12-18
- **Title:** Fix z-index layering between sticky toolbar and table header in Agency Distribution
- **File:** `src/pages/Event/EventMenuAllocationPage/index.jsx`
- **What changed:** Set the sticky toolbar to `z-[15]` and `TableHeader` to `z-[5]`.
- **Why:** Both were at `z-10`, causing the table to overlap the sticky toolbar (`Search item` and action buttons) when scrolling while still keeping the toolbar below the `z-20` sidebar.
- **Status:** Applied

## 2026-12-18 — Map priceLabel, helperLabel, and labourLabel in Vendor Master for Edit modal
- **Date:** 2026-12-18
- **Title:** Map priceLabel, helperLabel, and labourLabel in Vendor Master for Edit modal
- **File:** `src/pages/master/vendor-master/index.jsx`
- **What changed:** Added `priceLabel: cust.priceLabel || ""`, `helperLabel: cust.helperLabel || ""`, and `labourLabel: cust.labourLabel || ""` to `formatCustomerData`.
- **Why:** Ensure `priceLabel`, `helperLabel`, and `labourLabel` returned by the Party Master GET API are passed into `AddVendor` (`selectedCustomer`) when editing a vendor.
- **Status:** Applied

## 2026-12-18 — Add optional priceLabel, helperLabel, and labourLabel fields to Add/Edit Vendor modal
- **Date:** 2026-12-18
- **Title:** Add optional priceLabel, helperLabel, and labourLabel fields to Add/Edit Vendor modal
- **File:** `src/partials/modals/add-vendor/AddVendor.jsx`
- **What changed:** Added `priceLabel`, `helperLabel`, and `labourLabel` to `initialFormState`, prefilled them from `selectedCustomer` on edit, added optional text inputs for Price Label, Helper Label, and Labour Label (automatically appended to `FormData`), and placed all 6 price & label fields in a single 6-column row (`col-span-full grid grid-cols-2 md:grid-cols-6 gap-3`).
- **Why:** Allow users to enter optional label/remark text for price, helper price, and labour price and display all 6 fields together in one row.
- **Status:** Applied

## 2026-12-18 — Show Event Name (with date) column in Receipts and Payments tables
- **Date:** 2026-12-18
- **Title:** Show Event Name (with date) column in Receipts and Payments tables
- **File:** `src/pages/payments/CashRecipet.jsx`, `src/pages/payments/cashrecipetconstant.jsx`, `src/pages/payments/BankPayment.jsx`, `src/pages/payments/constant.jsx`
- **What changed:** Mapped `eventName: item.eventName || "-"` in `fetchPayment` for both Receipts and Payments and added an `Event Name` column (`accessorKey: "eventName"`) to both column definitions.
- **Why:** Display the combined event name and event date (`eventName`, e.g., `"ASHTAMI 04/09/2026"`) returned by `Getpaymentvendordata` directly in the Receipts and Payments tables.
- **Status:** Applied

## 2026-12-18 — Show only Godown stock types in Batch Wise Stock Report dropdown
- **Date:** 2026-12-18
- **Title:** Show only Godown stock types in Batch Wise Stock Report dropdown
- **File:** `src/pages/stockmanagement/stockreport/StockReport.jsx`
- **What changed:** Added `dwsBGodownTypes` filtered to `(t.mainType ?? t.maintype) === 0` (Godown) with `filterStockTypes`, and used it for the multi-select `Stock Type` dropdown in `Stock Report (Batch Wise)`.
- **Why:** Restrict the Batch Wise Stock Report's Stock Type filter to Godown options only.
- **Status:** Applied

## 2026-12-18 — Fix sticky header overlapping sidebar and overflowing in Agency Distribution
- **Date:** 2026-12-18
- **Title:** Fix sticky header overlapping sidebar and overflowing in Agency Distribution
- **File:** `src/pages/Event/EventMenuAllocationPage/index.jsx`
- **What changed:** Added `min-w-0` to the `col-span-7` container, lowered the sticky toolbar `z-20` to `z-10` so it does not paint over the fixed left sidebar, and added `flex-wrap` (with `flex-1` on the action button group) to the toolbar rows.
- **Why:** On smaller or horizontally scrolled viewports, the non-wrapping toolbar expanded past `col-span-7` and its `z-20` sticky container overlapped the left navigation sidebar.
- **Status:** Applied

## 2026-12-18 — Add multi-select Stock Type filter to Batch Wise Stock Report
- **Date:** 2026-12-18
- **Title:** Add multi-select Stock Type filter to Batch Wise Stock Report
- **File:** `src/services/apiServices.js`, `src/pages/stockmanagement/stockreport/StockReport.jsx`
- **What changed:** Updated `GetBatchWiseStockPdfReport` to accept `stockTypeIds = []` and send it via `axios.get("datewisestockreport/generate-batch-wise-report", { params, paramsSerializer: { indexes: null } })`. Added `dwsBStockTypeIds` state and a multi-select `Stock Type` dropdown in the `Stock Report (Batch Wise)` card in `StockReport.jsx`, passing `dwsBStockTypeIds` to `GetBatchWiseStockPdfReport`.
- **Why:** Allow filtering the Batch Wise Stock Report PDF by multiple stock types.
- **Status:** Applied

## 2026-12-18 — Allow saving Store Issue in batch mode when items have no batch
- **Date:** 2026-12-18
- **Title:** Allow saving Store Issue in batch mode when items have no batch
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Removed the `Add at least one batch with qty` validation in `handleSubmit` and updated `buildBatchWisePayload` to filter `details` by `item.rawMaterialId > 0` instead of `item.batchList.length > 0`.
- **Why:** Allow users to save Store Issue records in batch mode even when an item has no batch (`batchList: []`).
- **Status:** Applied

## 2026-12-18 — Fallback to GetAllChefReq for CR Code display in Auto Manual PO edit
- **Date:** 2026-12-18
- **Title:** Fallback to GetAllChefReq for CR Code display in Auto Manual PO edit
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added a fallback lookup via `GetAllChefReq(userId)` when `editData.crId` is not present in `GetAllCrCodes(userId)` so `selectedCrCode` and its option are still populated in Edit mode.
- **Why:** Used/completed CR codes may not be returned by `/storepo/getallcrcodes`, causing the Chef Requisition dropdown to appear empty when editing an Auto Manual PO.
- **Status:** Applied

## 2026-12-17 — Fetch raw material batches when generating Purchase Invoice from Auto Manual PO
- **Date:** 2026-12-17
- **Title:** Fetch raw material batches when generating Purchase Invoice from Auto Manual PO
- **File:** `src/pages/stockmanagement/purchase/AddPurchase.jsx`
- **What changed:** Initialized `batches: d.batches || []` when mapping `poData.details` and added a `useEffect` on `[poData, userId]` that calls `SearchRawMaterial` for each raw material in `poData.details` and populates `item.batches` on matching rows.
- **Why:** When redirecting from Auto Manual PO to Generate Purchase Invoice, `SearchRawMaterial` was not called and `item.batches` was undefined, so enabling Batch Wise showed an empty batch list.
- **Status:** Applied

## 2026-12-17 — Allow selecting batch-wise PO Code in Store Issue when batch mode is enabled
- **Date:** 2026-12-17
- **Title:** Allow selecting batch-wise PO Code in Store Issue when batch mode is enabled
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Kept the PO Code dropdown visible when `isBatchNoMode` is enabled, filtered its options to `po.isBatchWise === true` in batch mode, handled `isBatchNoMode` toggles for `selectedPoCode`, and in `handlePoCodeSelect` grouped `data.details` by `rawMaterialId` (using `batchNo`, `expiryDate`, `qty`, `unitId`, `unitName`) when `data.batchWiseDetails` is absent.
- **Why:** `GetByPoCode` returns batch-wise purchase items in `details[]` (with `batchNo`) rather than `batchWiseDetails[]`, so batch rows and quantities now populate properly when selecting a batch-wise PO code.
- **Status:** Applied

## 2026-12-17 — Send chefRequestedQty in batch-wise Store Issue payload and gate Requested Qty column on CR code
- **Date:** 2026-12-17
- **Title:** Send chefRequestedQty in batch-wise Store Issue payload and gate Requested Qty column on CR code
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Added `chefRequestedQty: Number(item.requestedQty ?? 0)` to each detail item in `buildBatchWisePayload`, fell back to `d.chefRequestedQty` when mapping `requestedQty`, and restricted the `Requested Qty` table header and cell to render only when `isBatchNoMode && selectedCrCode`.
- **Why:** Include `chefRequestedQty` in batch-wise Store Issue add/update requests and show `Requested Qty` only when batch-wise mode is active with a CR code selected.
- **Status:** Applied

## 2026-12-17 — Send crId in Auto Manual PO add/update payload
- **Date:** 2026-12-17
- **Title:** Send crId in Auto Manual PO add/update payload
- **File:** `src/pages/stockmanagement/auto-manual-po/AddAutoManualPO.jsx`
- **What changed:** Added `selectedCrId` state, populated it from `crCodes` / `GetMaterialByCrcode` in `handleCrCodeSelect` and from `editData.crId` on edit, synced `selectedCrCode` from `crCodes` when `editData.crId` is present, and included `crId: selectedCrId || 0` in the `AddAutoManualPOApi` payload for both add and update.
- **Why:** Pass the selected Chef Requisition ID (`crId`) to the Auto Manual PO add/update API and display the matching CR code in the Chef Requisition dropdown when editing.
- **Status:** Applied

## 2026-12-17 — Add Vehicle No. field to Add/Edit Labour Helper modal
- **Date:** 2026-12-17
- **Title:** Add Vehicle No. field to Add/Edit Labour Helper modal
- **File:** `src/partials/modals/add-labour-helper/AddLabourhelper.jsx`
- **What changed:** Added `vehicleNo` to `form` state (initialized from `editData.vehicleNo` on edit), rendered a `Vehicle No.` input row in the modal, and appended `vehicleNo` to the `FormData` payload in `handleSubmit`.
- **Why:** Support entering, editing, and submitting `vehicleNo` for Labour Helpers.
- **Status:** Applied

## 2026-12-17 — Add multi-select Print PDF modal and array query params for Labour Helper
- **Date:** 2026-12-17
- **Title:** Add multi-select Print PDF modal and array query params for Labour Helper
- **File:** `src/services/apiServices.js`, `src/pages/master/labourhelper/index.jsx`
- **What changed:** Updated `getlabourheplerpdf` to call `GET /laborhelper/pdf` with `userId` and optional `categoryIds`, `mainAccountIds`, and `laborHelperIds` array query params (`paramsSerializer: { indexes: null }`). Added a `Print` button in the Labour Helper toolbar and a `Print Labour Helper PDF` modal with multi-select dropdowns for Category, Main Account, and Labour Helper, while keeping per-row print working via `laborHelperIds: [row.id]`.
- **Why:** Support printing Labour Helper PDFs filtered by multiple categories, main accounts, and/or labour helpers using the updated `/v1/api/laborhelper/pdf` endpoint.
- **Status:** Applied

## 2026-12-17 — Flush pending Hindi/Gujarati translations before saving in Agency Distribution
- **Date:** 2026-12-17
- **Title:** Flush pending Hindi/Gujarati translations before saving in Agency Distribution
- **File:** `src/pages/Event/EventMenuAllocationPage/index.jsx`
- **What changed:** Tracked pending/in-flight instruction and kitchen instruction translations (including debounce timer IDs) in `pendingTranslationsRef` inside `TableRow`, added `Translating...` status indicators under the instruction inputs and in the Save progress overlay (`isTranslatingOnSave`), and added `flushPendingTranslations` in `handleMainSave` and `handleSilentSave` to cancel any pending debounce timer, await/run a single `Translateapi` call, and merge `instructionsHindi`, `instructionsGujarati`, `kitchenInstructionHindi`, and `kitchenInstructionGujarati` into `rows` before calling `MenuAllocationSave`.
- **Why:** Clicking Save while the 600ms translation debounce or `Translateapi` request was still pending saved empty/stale Hindi/Gujarati fields, triggered a duplicate `transliterate` call, and gave no visual feedback that translation was in progress.
- **Status:** Applied

## 2026-12-16 — Allow deselecting (clearing) Event in Payment & Receipt modals
- **Date:** 2026-12-16
- **Title:** Allow deselecting (clearing) Event in Payment & Receipt modals
- **File:** `src/pages/payments/CreateBankPayment.jsx`, `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Added `allowClear` to the event `Select` in `eventRows` and cleared `eventname` and `payAmount` in `handleEventRowChange` when the selected event is cleared.
- **Why:** Allow users to deselect a chosen event with the `×` clear button instead of keeping it selected.
- **Status:** Applied

## 2026-12-16 — Support both manual and event-row Settlement Amount in Payment & Receipt modals
- **Date:** 2026-12-16
- **Title:** Support both manual and event-row Settlement Amount in Payment & Receipt modals
- **File:** `src/pages/payments/CreateBankPayment.jsx`, `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Initialized `formData.settlementAmount` on open/reset/edit from `editData.settlementAmount`, synced `formData.settlementAmount` when event row `settlementAmount` changes or a row with settlement amount is removed, sent `Number(formData.settlementAmount)` (with row-sum fallback) as `totalSettlementAmount` in `AddVendorPayment`, and used `Number(formData.settlementAmount) || 0` as `settlementAmount` in `PayvendorEdit`.
- **Why:** Previously, entering `Total Settlement Amount` directly without event rows sent `totalSettlementAmount: 0`, entering row-level `Settlement Amount` did not update `Total Settlement Amount`, and editing `Total Settlement Amount` on an existing record with an event could be overridden by `firstRow.settlementAmount`.
- **Status:** Applied

## 2026-12-16 — Add Category and multi-select Main Account frontend filters to Labour Helper
- **Date:** 2026-12-16
- **Title:** Add Category and multi-select Main Account frontend filters to Labour Helper
- **File:** `src/pages/master/labourhelper/index.jsx`
- **What changed:** Added Category single-select and Main Account multi-select (`Select mode="multiple"`) filters in the Labour Helper toolbar, loading category-specific main accounts via `GetPartyMasterByCatId` (or deriving from `originalData` when no category is selected) and filtering `tableData` on the frontend.
- **Why:** Allow filtering Labour Helper records by Category and one or more Main Accounts client-side.
- **Status:** Applied

## 2026-12-16 — Show non-editable Requested Qty column in batch-wise Store Issue
- **Date:** 2026-12-16
- **Title:** Show non-editable Requested Qty column in batch-wise Store Issue
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** Mapped `requestedQty` from `batchWiseDetails` in `handleCrCodeSelect`, `handlePoCodeSelect`, and `editData`, and rendered a non-editable `Requested Qty` column in the `Store Issue Details` table when `isBatchNoMode` is enabled.
- **Why:** Display the Chef Requisition `requestedQty` in batch-wise Store Issue mode without allowing edits.
- **Status:** Applied

## 2026-12-16 — Default-select all functions in SelectMenureport multi-select
- **Date:** 2026-12-16
- **Title:** Default-select all functions in SelectMenureport multi-select
- **File:** `src/partials/modals/menu-report/SelectMenureport.jsx`
- **What changed:** Updated `Select Function(s)` multi-select `value` to show all `eventFunctions` IDs when `selectedFunctionIds` is `[-1]` (default), and updated `onChange` to store `values` directly so clearing does not snap back.
- **Why:** Pre-select all functions by default in the multi-select dropdown for Exclusive, Back Office, and Raw Material tabs.
- **Status:** Applied

## 2026-12-16 — Enable multi-select Function for Exclusive, Back Office, and Raw Material tabs in SelectMenureport
- **Date:** 2026-12-16
- **Title:** Enable multi-select Function for Exclusive, Back Office, and Raw Material tabs in SelectMenureport
- **File:** `src/partials/modals/menu-report/SelectMenureport.jsx`
- **What changed:** Updated the multi-select `Select Function(s)` condition from `activeTabName === "Raw Material Theme"` to include `"Raw Material Theme"`, `"Exclusive Theme"`, and `"Back Office Theme"`.
- **Why:** Allow selecting multiple functions in Exclusive Theme and Back Office Theme in addition to Raw Material Theme.
- **Status:** Applied

## 2026-12-16 — Isolate Menu Planning and Decor Planning route instances and draft keys
- **Date:** 2026-12-16
- **Title:** Isolate Menu Planning and Decor Planning route instances and draft keys
- **File:** `src/routing/AppRoutingSetup.jsx`, `src/pages/Event/EventPlanningPage/index.jsx`
- **What changed:** Added `key="menu"` and `key="decor"` to the `/menu-preparation/:eventId` and `/decor-preparation/:eventId` `<EventPlanningPage />` route elements, and updated `getDraftKey` prefix to `menuPlanningDraft:v2:`.
- **Why:** Prevent shared React state and autosave from writing Menu Planning's unsaved items into Decor Planning's draft key, and ignore previously poisoned drafts.
- **Status:** Applied


## 2026-12-16 — Filter Vendor Name in AddNormalPO to Labour party type only
- **Date:** 2026-12-16
- **Title:** Filter Vendor Name in AddNormalPO to Labour party type only
- **File:** `src/pages/stockmanagement/normal-po/AddNormalPO.jsx`
- **What changed:** Updated the `GetAllCustomer(userId)` filter to include only parties whose `contact.contactType.nameEnglish` or `contact.nameEnglish` matches `LABOUR` / `LABOR`.
- **Why:** Vendor Name in Normal PO should list only Labour-type parties and exclude other suppliers.
- **Status:** Applied

## 2026-12-16 — Highlight active Menu Planning / Decor Planning button in EventPlanningPage
- **Date:** 2026-12-16
- **Title:** Highlight active Menu Planning / Decor Planning button in EventPlanningPage
- **File:** `src/pages/Event/EventPlanningPage/index.jsx`
- **What changed:** Added `PLAN_BTN_ACTIVE` (`bg-primary text-white`) and applied it conditionally based on `mode === "decor"` vs `mode !== "decor"` on the Menu Planning and Decor Planning buttons (with matching white icon color).
- **Why:** Visually indicate which planning mode is currently active.
- **Status:** Applied

## 2026-12-15 — Fix missing first newline in RichTextEditable displayHtmlToPayload
- **Date:** 2026-12-15
- **Title:** Fix missing first newline in RichTextEditable displayHtmlToPayload
- **File:** `src/components/form-inputs/RichTextEditable/index.jsx`
- **What changed:** Updated `displayHtmlToPayload` to insert `\n` before a block tag (`div`, `p`, `li`) when its previous sibling does not already end with `\n`.
- **Why:** In `contentEditable`, typing `demo<Enter>test<Enter>and` produces `demo<div>test</div><div>and</div>`; previously `\n` was only inserted *after* `<div>`, merging the first two lines into `"demotest\nand"`.
- **Status:** Applied

## 2026-12-15 — Load all non-customer vendors in AddNormalPO
- **Date:** 2026-12-15
- **Title:** Load all non-customer vendors in AddNormalPO
- **File:** `src/pages/stockmanagement/normal-po/AddNormalPO.jsx`
- **What changed:** Replaced `OutsideContactName(3, userId)` with `GetAllCustomer(userId)` and filtered out Customer category entries (`contact.contactType.id === 1` or `"CUSTOMER"` in `contactType.nameEnglish` / `contact.nameEnglish`).
- **Why:** Vendor Name dropdown should show all vendors across categories while excluding Customer category parties.
- **Status:** Applied

## 2026-12-15 — Prevent hidden isSignatureVisible from forcing isSignature=1 in InvoiceTheme
- **Date:** 2026-12-15
- **Title:** Prevent hidden isSignatureVisible from forcing isSignature=1 in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Updated `isSignature` calculation in `handleConfigGenerate` to check `visibleOptions` before reading `isSignature` or `isSignatureVisible`.
- **Why:** When `config.isSignatureVisible === 0`, the option was hidden from UI (`visibleOptions`) yet initialized to `true`, causing `isSignature` to always send `1`.
- **Status:** Applied

## 2026-12-15 — Default isSignature to false (OFF) in InvoiceTheme
- **Date:** 2026-12-15
- **Title:** Default isSignature to false (OFF) in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Changed `isSignature` initial value in `fetchAllModuleConfigs` `options` to `false` so it defaults to OFF (`0` in payload) and sends `1` when toggled ON.
- **Why:** `isSignature` should be off by default and match the toggle state in the payload.
- **Status:** Applied

## 2026-12-15 — Fix isSignature initialization and payload evaluation in InvoiceTheme
- **Date:** 2026-12-15
- **Title:** Fix isSignature initialization and payload evaluation in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Added `isSignature: config.isSignature === 1` to `options` in `fetchAllModuleConfigs` and changed `isSignature` evaluation in `handleConfigGenerate` from `??` to `||` between `isSignature` and `isSignatureVisible`.
- **Why:** `isSignature` was missing from `options` (starting `undefined`/OFF) and `??` prevented `isSignatureVisible: true` from sending `1` when `isSignature` was `false`.
- **Status:** Applied

## 2026-12-15 — Wire isShowExtraCharges, isShowFunctionNotes, and isShowInsturction in InvoiceTheme
- **Date:** 2026-12-15
- **Title:** Wire isShowExtraCharges, isShowFunctionNotes, and isShowInsturction in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`, `src/services/apiServices.js`
- **What changed:** Added `isShowExtraCharges` (default `1`) and `isShowFunctionNotes` (from `nonExclusiveConfig.isExtraCharges` / `isShowFunctionNotes`) to `handleConfigGenerate` → `generateQuotationPdfs` → `GetQuotationReport`, fixed `isSignature` to also read `isSignatureVisible`, and sent `isShowInsturction` in `GetQuotationReport` matching the Swagger query parameter.
- **Why:** Ensure toggling Extra Charges, Function Notes, Signature, and Instruction in `ConfigModal` sends the exact query parameters expected by `/quotationreport/generatequotation`.
- **Status:** Applied

## 2026-12-15 — Make Phone No. optional in AddLabourhelper
- **Date:** 2026-12-15
- **Title:** Make Phone No. optional in AddLabourhelper
- **File:** `src/partials/modals/add-labour-helper/AddLabourhelper.jsx`
- **What changed:** Removed `required` from the `Phone No.` field row and only validated the 10-digit phone format when `form.phonenumber` is non-empty.
- **Why:** Phone number is not required when adding or editing a Labour Helper.
- **Status:** Applied

## 2026-12-15 — Add loader to summary cards in ExpensePage
- **Date:** 2026-12-15
- **Title:** Add loader to summary cards in ExpensePage
- **File:** `src/pages/super-admin/Expense/ExpensePage.jsx`
- **What changed:** Added a spinner + skeleton loader inside the `Total Expenses`, `Total Paid`, and `Total Remaining` summary cards while `tabsLoading`, `allExpenseLoading`, or `dataLoading` is active.
- **Why:** Show loading feedback on the summary number cards while expense data is being fetched.
- **Status:** Applied

## 2026-12-15 — Require Function Venue in EditFunctionDetailsModal
- **Date:** 2026-12-15
- **Title:** Require Function Venue in EditFunctionDetailsModal
- **File:** `src/pages/Event/EventPlanningPage/components/EditFunctionDetailsModal.jsx`
- **What changed:** Added required validation in `handleSave` for `function_venue` on ODC rows (when no banquet hall is selected) with a `Swal.fire` warning, and updated the column header to `Venue * / Shift`.
- **Why:** Ensure Function Venue cannot be left empty when saving Function Details for non-banquet rows.
- **Status:** Applied

## 2026-12-15 — Allow all expense tabs and items in useExpensePermission for users 233 and 145 with full Expense rights
- **Date:** 2026-12-15
- **Title:** Allow all expense tabs and items in useExpensePermission for users 233 and 145 with full Expense rights
- **File:** `src/hooks/useExpensePermission.js`
- **What changed:** Updated `useExpensePermission` so when `effectiveClientId` is `233` or `145` and `Expense` rights (`view`, `add`, `edit`, `delete`) are all `true`, `isSuperUser` evaluates to `true`.
- **Why:** Members under clients 233 and 145 with full `Expense` permissions had `expenseRights: []`, causing `filterTabs` and `isExpenseAllowed` to hide all non-Trip expense tabs and sections.
- **Status:** Applied

## 2026-12-14 — Set inactivity auto-logout timer to 3 hours in JWTProvider
- **Date:** 2026-12-14
- **Title:** Set inactivity auto-logout timer to 3 hours in JWTProvider
- **File:** `src/auth/providers/JWTProvider.jsx`
- **What changed:** Restored `inactivityTimerRef` and activity listeners (`mousemove`, `keydown`, `click`, `scroll`, `touchstart`) with `INACTIVITY_LIMIT = 3 * 60 * 60 * 1000` (3 hours).
- **Why:** Automatically log out users after 3 hours of inactivity per business requirement.
- **Status:** Applied

## 2026-12-14 — Harden system-token refresh, verify() error handling, and persistent login
- **Date:** 2026-12-14
- **Title:** Harden system-token refresh, verify() error handling, and persistent login
- **File:** `src/services/axiosInstance.js`, `src/auth/providers/JWTProvider.jsx`
- **What changed:** Added a single-flight `systemTokenRefreshPromise` lock to `getNewToken()` and stopped deleting `userToken`/`userId` or redirecting to `/auth/login` when system-token refresh fails; updated `verify()` in `JWTProvider.jsx` to only call `logout()` on 401/403 (preserving cached user/permissions on 5xx/network/timeout errors); removed the 10-hour inactivity auto-logout timer.
- **Why:** Prevent unintended mid-day logouts caused by system-token refresh failures, concurrent 401 stampedes, or transient network/server errors during startup verification, while awaiting the backend `/v1/api/auth/refresh-token` contract.
- **Status:** Check — Verified hardening applied; `POST /v1/api/auth/refresh-token` user-token refresh awaits backend request/response contract.

## 2026-12-14 — Default Include Advance Pay (isAdvance) to 1 in InvoiceTheme
- **Date:** 2026-12-14
- **Title:** Default Include Advance Pay (isAdvance) to 1 in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`
- **What changed:** Changed `const [isAdvance, setIsAdvance] = useState(false)` to `useState(true)` in `ConfigModal`.
- **Why:** Default `isAdvance` (Include Advance Pay) to `1` when opening report configuration.
- **Status:** Applied

## 2026-12-14 — Admin-wise expense list for users 233 and 145 with full Expense rights
- **Date:** 2026-12-14
- **Title:** Admin-wise expense list for users 233 and 145 with full Expense rights
- **File:** `src/pages/super-admin/Expense/ExpensePage.jsx`
- **What changed:** Added `listUserId` in `ExpensePage.jsx` so when `userId` is `233` or `145` and all 4 `Expense` rights (`view`, `add`, `edit`, `delete`) are `true`, `fetchTabData` and `fetchAllExpenses` query with `Number(userId)` (admin ID) instead of `mainId`.
- **Why:** Allow members under clients 233 and 145 who have full Expense permissions to see the admin-wise expense list.
- **Status:** Applied

## 2026-12-14 — Enable Print option for batch-wise Store Issue and send type (BATCH / NORMAL) in StorePoPricePdf
- **Date:** 2026-12-14
- **Title:** Enable Print option for batch-wise Store Issue and send type (BATCH / NORMAL) in StorePoPricePdf
- **File:** `src/pages/stockmanagement/storepo/constant.jsx`, `src/pages/stockmanagement/storepo/StorePo.jsx`
- **What changed:** Showed the Print action button in `constant.jsx` when `isBatchWise` is true (hiding only for `isKitchenWise`), and added `type: isBatchWise ? "BATCH" : "NORMAL"` to `buildPayload()` in `StorePo.jsx` for `StorePoPricePdf`.
- **Why:** Support printing batch-wise Store Issues and pass `BATCH` vs `NORMAL` type to the PDF API.
- **Status:** Applied

## 2026-12-14 — Remove Batch No input from Stock Report (Batch Wise) UI
- **Date:** 2026-12-14
- **Title:** Remove Batch No input from Stock Report (Batch Wise) UI
- **File:** `src/pages/stockmanagement/stockreport/StockReport.jsx`
- **What changed:** Removed the `Batch No` AutoComplete field from the `Stock Report (Batch Wise)` card and passed `""` for `batchNo` in `GetBatchWiseStockPdfReport`.
- **Why:** Keep `batchNo` in the request payload as empty `""` without showing the Batch No filter in the UI.
- **Status:** Applied

## 2026-12-14 — Party / Event multi-select filter in Date Wise Stock Report (Kitchen)
- **Date:** 2026-12-14
- **Title:** Party / Event multi-select filter in Date Wise Stock Report (Kitchen)
- **File:** `src/pages/stockmanagement/stockreport/StockReport.jsx`, `src/services/apiServices.js`
- **What changed:** Added `Party / Event` multi-select dropdown in the Date Wise Stock Report (Kitchen) section populated from `getpartywitheventforstock(userId)`, and updated `GetKitchenWiseStockPdfReport` to accept and serialize `eventIds` query params.
- **Why:** Allow filtering the kitchen-wise date stock report by one or more selected party events (`eventIds`).
- **Status:** Applied

## 2026-12-14 — Highlight Cancel Note box and label in EventView modal
- **Date:** 2026-12-14
- **Title:** Highlight Cancel Note box and label in EventView modal
- **File:** `src/partials/modals/calendar-event/EventView.jsx`
- **What changed:** Styled the Cancel Note container (`border-red-300 bg-red-50/70`), label (`text-red-700 font-bold`), and textarea (`border-red-300 focus:border-red-500 focus:ring-red-400/30`) so it is visually highlighted.
- **Why:** Make the required cancellation note stand out clearly when cancelling an event.
- **Status:** Applied

## 2026-12-14 — Inline Cancel Note textarea in EventBasicInfoStep and EventView modal
- **Date:** 2026-12-14
- **Title:** Inline Cancel Note textarea in EventBasicInfoStep and EventView modal
- **File:** `src/container/EventStepsContainer/EventBasicInfoStep/index.jsx`, `src/partials/modals/calendar-event/EventView.jsx`
- **What changed:** Changed the Cancel Note field in `EventBasicInfoStep` to a `<textarea>`, and added an inline `Cancel Note` `<textarea>` under the Status dropdown in `EventView.jsx` (shown when `statusId === "2"`, synced on modal open, validated on Save, and passed to `StatusChange`).
- **Why:** Avoid Ant Design modal focus issues with SweetAlert2 inputs and show the cancellation note textarea immediately when Cancel is selected in both screens.
- **Status:** Applied

## 2026-12-14 — Default-select first Godown in AddStorePO
- **Date:** 2026-12-14
- **Title:** Default-select first Godown in AddStorePO
- **File:** `src/pages/stockmanagement/storepo/AddStorePO.jsx`
- **What changed:** After fetching `godownTypes` on mount, defaulted `selectedGodownType` to `filteredGodowns[0].id` when not in edit mode (`!isEdit`) and no godown is already selected.
- **Why:** Pre-select the first available Godown by default when creating a Store Issue.
- **Status:** Applied

## 2026-12-14 — Show and save Cancel Note only when event status is Cancel
- **Date:** 2026-12-14
- **Title:** Show and save Cancel Note only when event status is Cancel
- **File:** `src/container/EventStepsContainer/EventBasicInfoStep/index.jsx`, `src/pages/Event/CreateEventPage/index.jsx`
- **What changed:** Added a `Cancel Note` (`name="note"`) input in `EventBasicInfoStep` rendered only when `String(formData.status) === "2"`, initialized/loaded `event.note` into `formData.note` in `CreateEventPage`, and included `note` in the save payload only when status is `"2"`.
- **Why:** Display and edit the cancellation `note` from `Event Details` only when the event is cancelled.
- **Status:** Applied

## 2026-12-14 — Require cancellation note when changing event status to Cancel
- **Date:** 2026-12-14
- **Title:** Require cancellation note when changing event status to Cancel
- **File:** `src/partials/modals/calendar-event/EventView.jsx`, `src/services/apiServices.js`
- **What changed:** Updated `handleStatusChange` in `EventView.jsx` to prompt for a required textarea note when `statusId === "2"` (Cancel), and updated `StatusChange` in `apiServices.js` to accept `note = ""` and pass `note` as a query parameter.
- **Why:** Backend `/eventmaster/changeeventstatus` requires `eventId`, `note`, and `status` query parameters, and users should provide a reason when cancelling an event.
- **Status:** Applied

## 2026-12-12 — Fix stale instruction text overwrite during translation in EventMenuAllocationPage
- **Date:** 2026-12-12
- **Title:** Fix stale instruction text overwrite during translation in EventMenuAllocationPage
- **File:** `src/pages/Event/EventMenuAllocationPage/index.jsx`
- **What changed:** Updated `handleInstructionChange` and `handleKitchenInstructionChange` to use `rowRef.current`, track request IDs (`translateReqIdRef`, `kitchenReqIdRef`) to ignore stale `Translateapi` responses, and only update the translated Hindi/Gujarati fields without overwriting the user's current English input.
- **Why:** Typing while an earlier debounced `Translateapi` request was still in flight caused the async callback to overwrite the input back to old characters.
- **Status:** Applied

## 2026-12-12 — Multi-function dropdown in InvoiceTheme
- **Date:** 2026-12-12
- **Title:** Multi-function dropdown in InvoiceTheme
- **File:** `src/pages/Event/AddInvoicePage/InvoiceTheme.jsx`, `src/services/apiServices.js`
- **What changed:** Added `showMultiFunction` flag handling (`isShowMultiFunction`), function loading via `GetAllfunctioneventbyid(eventId)`, and `eventFunctionIds` in `GetQuotationReport` (with `paramsSerializer: { indexes: null }`) and `generateExclusivePdfs` (`FormData`).
- **Why:** Allow selecting specific functions when `isShowMultiFunction` is enabled on a template.
- **Status:** Applied *(Note: `generateExclusivePdfs` FormData appends `eventFunctionIds[]` rather than `eventFunctionIds`.)*

## 2026-12-12 — WhatsApp floating button in Main layout
- **Date:** 2026-12-12
- **Title:** WhatsApp floating button in Main layout
- **File:** `src/layouts/demo1/main/Main.jsx`
- **What changed:** Add fixed WhatsApp floating button and `pb-16` on `<main>`.
- **Why:** Provide quick WhatsApp support access across pages without overlapping content.
- **Status:** Check — Missing in `src/layouts/demo1/main/Main.jsx`: no WhatsApp button and `<main>` lacks `pb-16`.

## 2026-12-12 — Kitchen-wise save routing in AddStorePOReturn
- **Date:** 2026-12-12
- **Title:** Kitchen-wise save routing in AddStorePOReturn
- **File:** `src/pages/stockmanagement/storeporeturn/AddStorePOReturn.jsx`
- **What changed:** Defined `shouldUseKitchenSave` and routed the save ternary between `addOrUpdateBatchWisestoreissue`, `addOrUpdateKitchenWisestoreissue`, and `AddStoreIssueReturn`; file parses cleanly with no unbalanced braces or duplicate `try {`.
- **Why:** Support kitchen-wise store issue return saves alongside batch-wise and standard saves.
- **Status:** Applied

## 2026-12-12 — Remove pricePerHelper and duplicate mapping in MenuItems
- **Date:** 2026-12-12
- **Title:** Remove pricePerHelper and duplicate mapping in MenuItems
- **File:** `src/pages/master/MenuItems/index.jsx`
- **What changed:** Remove `pricePerHelper` references and the duplicate `items.map` block in `fetchPage` that overwrites `mapMenuItems`.
- **Why:** Prevent the old `pricePerHelper * quantityPer100Person` formula from overwriting `mapMenuItems`.
- **Status:** Check — Missing in `src/pages/master/MenuItems/index.jsx`: `pricePerHelper` still appears 3 times (lines 256, 425, 429) and duplicate `items.map` block remains at lines 399–441.

## 2026-12-12 — Outside Agency price field in AllocationConfig
- **Date:** 2026-12-12
- **Title:** Outside Agency price field in AllocationConfig
- **File:** `src/pages/master/MenuItemMaster/components/AllocationConfig.jsx`
- **What changed:** Pending backend confirmation on whether `outside_price` should read `basePrice` or `pricePerHelper`.
- **Why:** Line 185 currently reads `values.outside_price = alloc.outsideItem.basePrice;`.
- **Status:** Check — Left untouched at line 185 (`alloc.outsideItem.basePrice`) awaiting backend field confirmation.

## 2026-12-12 — Submit lock and error title in CreateCashRecipet
- **Date:** 2026-12-12
- **Title:** Submit lock and error title in CreateCashRecipet
- **File:** `src/pages/payments/CreateCashRecipet.jsx`
- **What changed:** Guard double-submit with a ref lock, reset on `[isOpen]`, and show accurate create vs update failure title in `catch`.
- **Why:** Prevent duplicate submissions and misleading error modal titles.
- **Status:** Check — Partial in `src/pages/payments/CreateCashRecipet.jsx`: uses `savingRef` (reset in `finally`, not in `[isOpen]` effect), and `catch` line 482 checks `isSaving` instead of `editData`.

## 2026-12-12 — Just Vendor link in ClientDashboard
- **Date:** 2026-12-12
- **Title:** Just Vendor link in ClientDashboard
- **File:** `src/pages/clientdashboard/ClientDashboard.jsx`
- **What changed:** Add `OTHER_PRODUCTS` / `Just Vendor` card with external link.
- **Why:** Showcase Just Vendor on the client dashboard.
- **Status:** Check — Missing in `src/pages/clientdashboard/ClientDashboard.jsx`: `OTHER_PRODUCTS` / `Just Vendor` block is not present in this file.
