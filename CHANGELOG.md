# Changelog

> Entry format:
> - **Date:** `YYYY-MM-DD`
> - **Title:** Short summary of the change
> - **File:** File path(s)
> - **What changed:** Concise description of the edit
> - **Why:** Reason or bug being addressed
> - **Status:** `Applied` | `Check`

---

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
