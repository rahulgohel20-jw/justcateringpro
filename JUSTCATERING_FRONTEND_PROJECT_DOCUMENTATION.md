# Just Catering Frontend Project Documentation

**Document Version:** 1.0  
**Generated:** 2026-12-28  
**Repository Root:** `g:\aaryaworkspace\justcateringpro`  
**Scope:** Complete inspection, architecture reference, coding standards, and phase-wise frontend roadmap for the Just Catering React application (`JCX` / `JCxPro` / `JustBanq`).

---

## 1. Project Overview

Just Catering Frontend is a multi-tenant, white-labelable catering, banquet, event planning, inventory/stock, and accounting management web application built with **React 18**, **Vite**, **Tailwind CSS**, **Ant Design**, and a **Metronic / Keen** layout foundation.

It supports:
- Multiple product/domain themes (`JCX`, `JCxPro`, `JustBanq`, `recipe`) driven by hostname/domain configuration (`applyDomainTheme`, `getSoftType`).
- Full catering event lifecycle: Leads & Follow-ups, Event Creation, Menu & Decor Planning, Raw Material Allocation, Chef/Store Requisitions, Purchase & Store Issue/Return, Labour & Other Management, Quotations, Invoices, and Reports.
- Accounting & Financial workflows: Bank/Cash Books, Debit/Credit Vouchers, Journal Vouchers, GST Report, Bank GST Report, Expense Management, and P&L.
- Role-based, permission-based, and paid-module-based (`upgradedModules`) access control, plus Super Admin management screens.
- Multi-language UI and multi-language data entry (English, Hindi, Gujarati, Marathi, Tamil, Telugu, Malayalam, plus template languages).

---

## 2. Technology Stack

All dependencies below are verified directly from `package.json`:

| Layer | Technology / Library | Version (from `package.json`) | Purpose in Project |
| :--- | :--- | :--- | :--- |
| **Core Framework** | React, React DOM | `^18.3.1` | SPA UI rendering (JavaScript + JSX, no TypeScript) |
| **Build Tool** | Vite (`@vitejs/plugin-react`) | `^4.3.3` (plugin) | Dev server (`--host`, port `5173`), `/v1/api` dev proxy, production bundler |
| **Routing** | `react-router`, `react-router-dom` | `^6.28.0` / `^6.30.0` | `createBrowserRouter` with `RouterProvider`, route guards, nested layouts |
| **Styling & Theme** | Tailwind CSS, `tailwind-merge`, `clsx`, `class-variance-authority`, `tailwindcss-animate` | Tailwind + Metronic/Keen CSS | Utility classes, KeenIcons (`ki-filled`, `ki-outline`, `ki-duotone`, `ki-solid`), dark/light class mode |
| **UI Component Libraries** | Ant Design (`antd`, `@ant-design/icons`), `@mui/material`, `@radix-ui/*`, `lucide-react`, `@material-tailwind/react` | `antd ^5.27.4`, `lucide-react ^0.456.0`, `@mui/material ^6.5.0` | Selects, Switches, DatePickers, Modals, Tooltips, Icons |
| **State Management** | `zustand` (with `persist`), React Context API, `react-query` & `@tanstack/react-query` | `zustand ^5.0.10`, `react-query ^3.39.3`, `@tanstack/react-query ^5.59.20` | Auth/rights store (`auth-storage`), Layout/Settings/User contexts |
| **HTTP Client** | `axios` | `^1.7.7` | Central `axiosInstance` + `apiServices.js` |
| **Forms & Validation** | `formik`, `yup`, custom controlled state | `formik ^2.4.6`, `yup ^1.4.0` | Modal & page forms (mix of Formik/Yup and controlled `useState`) |
| **Internationalization** | `react-intl`, `i18next`, `react-i18next` | `react-intl ^6.8.7`, `i18next ^25.5.2` | `FormattedMessage` / `useIntl` with JSON locale bundles in `src/i18n/messages/` |
| **Date & Time** | `dayjs`, `date-fns`, `react-datepicker`, `react-day-picker`, `react-time-picker` | `dayjs ^1.11.19`, `react-datepicker ^9.1.0` | API date formatting (`DD/MM/YYYY`), date pickers, calendars |
| **Calendars & Tables** | `@fullcalendar/*`, `@tanstack/react-table` | `@fullcalendar/core ^6.1.20`, `@tanstack/react-table ^8.20.5` | Event & follow-up calendars, sortable/paginated data tables |
| **Charts & Maps** | `apexcharts`, `react-apexcharts`, `recharts`, `@mui/x-charts`, `leaflet`, `react-leaflet` | `apexcharts 3.52.0`, `recharts ^3.7.0` | Dashboard analytics & venue/location visuals |
| **PDF / Docs / Excel** | `@react-pdf-viewer/*`, `@react-pdf/renderer`, `pdf-lib`, `pdfjs-dist`, `xlsx`, `docx`, `file-saver` | `pdf-lib ^1.17.1`, `xlsx ^0.18.5` | Report previews, client-side PDF merging, Excel exports |
| **Alerts & Toasts** | `sweetalert2`, `sonner`, `notistack` | `sweetalert2 ^11.23.0`, `sonner ^1.7.0` | Confirmation dialogs, success/error alerts |
| **Drag & Drop / Rich Text** | `@dnd-kit/*`, `react-beautiful-dnd`, `@tiptap/*` | `@dnd-kit/core ^6.3.1`, `@tiptap/react ^3.15.3` | Shift/item/function reordering, rich notes/templates |
| **Payments & Auth Decode** | `razorpay`, `jwt-decode` | `razorpay ^2.9.6`, `jwt-decode ^4.0.0` | Subscription/upgrade checkout & JWT inspection |
| **Linting** | ESLint (`@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, Prettier) | `eslint ^9.13.0` | Code quality linting via `npm run lint` |

---

## 3. Existing Project Structure

```text
justcateringpro/
├── .env                          # Vite environment variables (VITE_API_BASE_URL, etc.)
├── .htaccess                     # Apache SPA rewrite fallback to index.html
├── CHANGELOG.md                  # Change log updated after code modifications
├── index.html                    # Vite HTML entry
├── package.json                  # Dependencies & npm scripts (dev, build, lint, preview)
├── tailwind.config.js            # Tailwind + Metronic/Keen color palette & safelist
├── vite.config.js                # Vite config (@ alias -> ./src, dev proxy /v1/api)
├── public/                       # Static assets (images, media, seasonal logos)
└── src/
    ├── main.jsx                  # Entry point: setupAxios, applyDomainTheme, ProvidersWrapper
    ├── App.jsx                   # RouterProvider + PathnameProvider + Toaster + themeMode sync
    ├── ThemeSync.jsx             # Runtime theme synchronization
    ├── auth/                     # AuthProvider (JWTProvider), guards, moduleRouteMap, routeAccess
    ├── components/               # Reusable UI components (TableComponent, keenicons, modals, etc.)
    ├── config/                   # menu.config.jsx, menu.recipe.jsx, applyDomainTheme, getSoftType
    ├── container/                # Multi-step containers (e.g. EventStepsContainer)
    ├── context/                  # UserContext
    ├── errors/                   # Error routes (404, 500)
    ├── hooks/                    # Custom hooks (useMenu, usePermission, useModuleAccess, etc.)
    ├── i18n/                     # config.jsx + messages/*.json
    ├── layouts/                  # demo1..demo10, auth, auth-branded, errors
    ├── lib/                      # Shared helper utilities
    ├── pages/                    # Feature & page modules
    ├── partials/                 # Shared modals, headers, dropdowns
    ├── providers/                # ProvidersWrapper, Settings, Translation, Layout, Loaders, Menus
    ├── routing/                  # AppRouting.jsx, AppRoutingSetup.jsx, encodedRoutes
    ├── services/                 # axiosInstance.js, apiServices.js
    ├── store/                    # useAuthStore.js (Zustand persisted to auth-storage)
    ├── styles/                   # globals.css & theme stylesheets
    └── utils/                    # Date, String, LocalStorage, normalizeRights, applyMenuRights, etc.
```

---

## 4. Architecture Analysis

### Strengths
- **Centralized HTTP layer**: `axiosInstance.js` + `apiServices.js` isolate base URL resolution, headers, system-token refresh (`getNewToken`), and user auth redirect handling.
- **Layered Route Protection**: `RequireAuth` -> `ActiveUserGuard` -> `RightsRouteGuard` -> `ModuleRouteGuard` cleanly separates login presence, account activation, page-level CRUD rights, and paid module access.
- **Domain/Theme Flexibility**: `applyDomainTheme()` and `useMenu()` dynamically adapt branding, sidebar ownership (`isHeaderOwned`), and visibility.

### Architectural Problems & Technical Debt
1. **Monolithic Files**: Several core files are oversized (`apiServices.js` ~4,700+ lines; `LabourOtherManagementPage/index.jsx` ~3,600 lines; `menu.config.jsx` ~3,175 lines; `AddPurchase.jsx` ~2,400+ lines; `MenuReport.jsx` ~2,500+ lines).
2. **Duplicate / Overlapping Dependencies**: Multiple UI/utility libraries exist for the same concern:
   - State/Data fetching: `react-query` v3 *and* `@tanstack/react-query` v5 *and* `zustand` *and* Context API.
   - Date pickers: `react-datepicker`, `react-day-picker`, `@mui/x-date-pickers`, `antd` `DatePicker`.
   - UI kits: `antd`, `@mui/material`, `@radix-ui/*`, `@material-tailwind/react`.
   - i18n: `react-intl` *and* `i18next`/`react-i18next`.
   - DnD: `@dnd-kit/*`, `react-beautiful-dnd`, and native HTML5 drag-and-drop.
3. **Hardcoded System Credentials/Secrets in Client**: `axiosInstance.js` contains hardcoded `x-am-secret`, `getNewToken` URL (`http://172.105.39.203:38246/...`), and AM credentials (`u: "default", p: "default"`).
4. **Mixed State & Storage Patterns**: Auth state is split across `localStorage` keys (`userToken`, `userId`, `mainId`, `token`, `lang`, `auth-storage`) and React state (`AuthProvider` + `UserContext` + `useAuthStore`).
5. **No Automated Test Suite**: `package.json` has no `test` script and no Vitest/Jest/RTL test runner configured.
6. **Inconsistent Form Handling**: Some modules use `formik` + `yup`, while many complex pages use manual `useState` + ad-hoc `validate()` functions.

---

## 5. Current Implementation Status

| Status | Area / Modules |
| :--- | :--- |
| **Fully Implemented** | Auth & OTP/2FA/SSO login, Route & Module Guards, Dashboard & Calendars (Event, Follow-up), Event Create/Edit/Copy & Menu/Decor Planning, Raw Material Allocation, Stock Management (OPB with Batch-Wise, Purchase, Purchase Return, Purchase Approve Request, Store Issue, Store Issue Return with Date-Wise/Batch-Wise/Kitchen-Wise, Auto/Manual PO, Chef/Store Requisition, Stock Ledger, Stock Report), Labour & Other Management (with TDS% & Drag-Drop Shift Order), Vendor/Customer/Member/Banquet/Menu/RawMaterial Masters, Accounting (Bank/Cash Books, Debit/Credit, Journal Voucher, GST Report, Bank GST Report, Expense, P&L), Quotation/Invoice/Menu Reports, User Rights & Report Rights, Multi-language (`react-intl`) |
| **Partially Implemented / In-Progress** | `RawMaterialOPB` batch-wise & `StorePOReturn` date-wise (recently wired, relies on backend sync), `underConstruction` placeholder pages, `testing`/`__tests__` directories (present/empty or unused without test runner), `vite.config.js` `base` comment toggle (`/JCX/` vs `/`) |
| **Missing / Proposed** | Unit/Integration/E2E testing (`vitest`, `@testing-library/react`), modular `src/services/` split by domain, TypeScript or JSDoc type contracts, centralized `react-hook-form` / `formik` standard wrapper, HRMS Payroll/Attendance/Leave frontend (only partial HRMS master/leave folders exist; verify per tenant scope) |

---

## 6. Recommended Frontend Architecture

Without breaking existing working routes or backend contracts, new features and incremental refactors should follow a **feature-modular layered architecture**:

1. **Presentation Layer (`src/pages/<domain>/` & `src/partials/modals/`)**: Keep pages focused on layout and orchestration; extract large sub-tables (e.g., `ShiftRow`, `BatchList`) into dedicated component files under `./components/`.
2. **Domain Hooks (`src/pages/<domain>/hooks/` & `src/hooks/`)**: Encapsulate data fetching, dirty-state tracking, and permission checks (`usePermission`, `useModuleAccess`).
3. **API Layer (`src/services/`)**: Keep `axiosInstance.js` as the single transport; gradually split new endpoints into domain modules (e.g. `src/services/stockApi.js`, `src/services/accountApi.js`) and re-export from `apiServices.js` for backward compatibility.
4. **Global Client State (`src/store/`)**: Keep Zustand (`useAuthStore`) as the single source of truth for auth, user, rights, and upgraded modules; avoid adding new `localStorage` keys outside `auth-storage`.

---

## 7. Folder Structure

Recommended target organization aligned with the existing codebase:

```text
src/
├── auth/                # AuthProvider, RequireAuth, ActiveUserGuard, RightsRouteGuard, ModuleRouteGuard
├── components/          # Shared UI primitives (TableComponent, CustomModal, FormInputs, Loaders)
├── config/              # Navigation (menu.config.jsx), domain theme config, softType
├── context/             # Legacy/lightweight contexts (UserContext)
├── hooks/               # Reusable hooks (useMenu, usePermission, useModuleAccess, useResponsive)
├── i18n/                # Locale config and messages/*.json
├── layouts/             # Shell layouts (demo1 primary layout, auth-branded, errors)
├── pages/               # Domain pages grouped by business module
│   └── <module>/
│       ├── index.jsx
│       ├── components/  # Module-specific subcomponents
│       ├── hooks/       # Module-specific hooks
│       └── constant.jsx # Column definitions & static options
├── partials/            # Shared modals (AddVendor, AddCustomer, MenuReport, etc.)
├── providers/           # App-level context providers
├── routing/             # AppRouting.jsx & AppRoutingSetup.jsx
├── services/            # axiosInstance.js & apiServices.js (+ domain service modules)
├── store/               # Zustand stores (useAuthStore.js)
├── styles/              # Tailwind & theme CSS
└── utils/               # Pure helpers (Date, String, normalizeRights, applyMenuRights)
```

---

## 8. Routing Architecture

- **Entry**: `src/App.jsx` creates `createBrowserRouter([{ path: "*", element: <AppContent /> }], { basename: BASE_URL })` and renders `<AppRouting />`.
- **Public / Auth Routes**: `/auth/*` (`AuthPage`), `/sso-login`, `/menu-share`, `/vendorsignup`.
- **Protected Route Nesting** (in `src/routing/AppRoutingSetup.jsx`):
  1. `<RequireAuth />` — Checks `auth` from `AuthContext`; redirects to `/auth/login` if unauthenticated.
  2. `<Route path="/approvepending" />` — Shown when user is pending approval (`!isActive`).
  3. `<ActiveUserGuard />` — Reads `auth-storage.state.user.isActive`; redirects inactive users to `/approvepending`.
  4. `<RightsRouteGuard />` — Matches `pathname` via `findRule(pathname)` in `routeAccess.js` and delegates to `<ProtectedRoute pageName={rule?.pageName} />` (skips `OPEN_ROUTES`: `/account/home/user-profile`, `/no-access`, `/403`).
  5. `<ModuleRouteGuard />` — Checks `MODULE_ROUTES` in `src/auth/moduleRouteMap.js` against `hasModuleAccess(moduleName)`; bypasses for `PLATFORM_ADMIN_ROLE` (role 1), `SUPER_ADMIN_ROLE` (role 2), and `clientId === 1`; redirects unauthorized module access to `/403`.
  6. `<Demo1Layout />` — Renders sidebar, header, and main page `<Outlet />`.
- **Note on `<EventPlanningPage />`**: Menu and Decor routes use distinct `key` props (`key="menu"`, `key="decor"`) so React unmounts/remounts state cleanly when switching tabs.

---

## 9. Authentication and Authorization

### Authentication Persistence & Keys
- **`userToken`** (`localStorage`): User JWT sent in `Authorization: Bearer <userToken>`.
- **`shareToken`** (`sessionStorage`): Fallback token for `/menu-share` public links.
- **`token`** (`localStorage`): System API-Maker token sent in `x-am-authorization`.
- **`userId`** (`localStorage`): Effective tenant/client ID (`userData.clientId === 0 || -1 ? userData.id : userData.clientId`).
- **`mainId`** (`localStorage`): Logged-in user's own `userData.id`, used by `verify()` and `refreshRights()` (`getUserById(mainId)`).
- **`auth-storage`** (`localStorage` via Zustand `persist`): Stores `user`, `token`, `rights`, `normalizedRights`, `upgradedModules`, `roleReportRights`, `banquetRights`, `stockTypeRights`, `expenseRights`.

### Login & Verification Flow
1. `JWTProvider.login(uniqueCode, email, password)` calls `LoginUser(...)` with `getSoftType()`.
2. Stores `userToken`, `userId`, `mainId`, normalizes `userRights` via `normalizeRights()`, and updates `useAuthStore.setAuth(...)` before setting React `currentUser`.
3. On app load, `verify()` calls `getUserById(mainId)` to refresh user details, rights, and `upgradedModules`. On 401/403 it logs out; on network failure it falls back to cached `useAuthStore.getState().user`.
4. **Inactivity Timeout**: `INACTIVITY_LIMIT = 3 * 60 * 60 * 1000` (3 hours) triggers `logout()`, clearing `userToken`, `userId`, `mainId`, `lang`, calendar session keys, and `clearAuth()`.

### Authorization Layers
- **Role Check (`roleId`)**: `roleId === 1` (Platform Admin) and `roleId === 2` (Admin / Super User) bypass `usePermission` (except `"Lock Back Date Entry"` in `EXCLUDED_FROM_SUPERUSER_BYPASS`) and `ModuleRouteGuard`.
- **Page CRUD Rights (`usePermission(pageName)`)**: Returns `{ view, add, edit, delete }` from `useAuthStore.rights`.
- **Paid Modules (`useModuleAccess().hasModuleAccess(moduleName)`)**: Checks `upgradedModules.some(m => m.moduleName === moduleName && m.isActive && m.isPayDone)`.
- **Sidebar Filtering (`useMenu.js`)**: Applies `applyUserIdFilter` (`allowedUserIds`) -> `!plan || !isApprove` check -> `applyUpgradedModules` (`GATED_MODULES`) -> `applyVisibilityFilter` (`isVisible`) -> `applyHeaderOwned` (`softType` in `["jcxproo", "justbanq"]`) -> `applyMenuRights` (for `roleId > 2`).

---

## 10. Layout Architecture

- **Primary Shell (`src/layouts/demo1/Demo1Layout.jsx`)**: Responsive sidebar (`SidebarHeader`, `SidebarMenu`), top header (`HeaderTopbar`, `Breadcrumbs`), main content `<Container>`, and footer.
- **Auth Shell (`src/layouts/auth-branded/AuthBrandedLayout.jsx`)**: Branded split/card layout for Login, OTP, Two-Factor Auth, and Registration.
- **Error Shell (`src/layouts/errors/`)**: 404 and 500 error pages.
- **Recipe Shell (`src/config/menu.recipe.jsx`)**: Dedicated sidebar menu when `location.pathname.startsWith("/recipe")`.

---

## 11. Business Modules

Discovered under `src/pages/`:
- **Dashboards**: `dashboard/`, `dashboards/`, `clientdashboard/`
- **Events & Catering**: `Event/` (`CreateEventPage`, `EventPlanningPage`, `LabourOtherManagementPage`, `RawMaterialAllocationPage`, `AddInvoicePage`, `QuotationPage`, etc.), `follow-up/`, `lead/`, `link/`, `recipe/`
- **Stock & Inventory**: `stockmanagement/` (Purchase, Purchase Return, Purchase Approve Request, Store PO/Issue, Store Issue Return, Auto/Manual PO, Chef Requisition, Store Requisition, Stock Ledger, Stock Report, Daily Stock Manage, Stock Type, SOT, Crockery SOT), `Rawmaterialchange/`, `unitchange/`
- **Accounting & Payments**: `payments/` (`BankPayment`, `CashRecipet`, `CreateCashRecipet`, `GstReport`, `BankGstReport`, `JournalVoucher`), `account/`
- **Masters**: `master/` (`customer`, `vendor-master`, `RawMaterialOPB`, `MenuItemMaster`, `banquet-master`, `decor-*`, `accountmaster`, `expensetype`, `superadmindatabase`, `Ai-modalMaster`, `PushNotificatioForSuperadmin`)
- **Configuration & Reports**: `Configuration/` (`CrockeryConfiguration`), `Reports/`, `dynamicreport/`, `ReportRights/`, `Reportcustomethemes/`
- **Users, Rights & Subscriptions**: `userrights/`, `team/`, `uprade/`, `billing/`, `renewalcustomer/`, `setting/`
- **Support & CRM**: `TicketModule/`, `contact/`, `company/`, `marketing/`, `tasks/`, `support/`, `Leave/`
- **Pending / Placeholder**: `underConstruction/`, `no-access/`, `PageNotFound/`

---

## 12. Reusable Components

### Existing Reusable Components (`src/components/` & `src/partials/`)
- **Data Display**: `table/TableComponent.jsx`, `data-grid/`, `card-list/`, `Nodata.jsx`, `Loader/`, `loaders/ScreenLoader.jsx`
- **Modals & Drawers**: `custom-modal/CustomModal.jsx`, `modal/`, `drawer/`, `confirmation/`
- **Form Inputs**: `form-inputs/` (`MultiLangInputBox`, `DatePicker`), `form-components/`, `SearchableSelect/`, `dropdowns/`, `PlaceSelect/`, `image-input/`
- **Domain Widgets**: `CalendarComponent/`, `InvoiceTable/`, `QuotationTable/`, `RecordPayment/`, `StepsComponents/`, `whatsapp/`

### Recommended Missing / Consolidated Components
- **`PageHeader`**: Standardized title, subtitle, back button, and primary action slot.
- **`StatusBadge`**: Unified pill badge for `PENDING`, `APPROVED`, `COMPLETED`, `INVOICE_GENERATED`, etc.
- **`FormField` / `FormSelect` / `FormDatePicker`**: Standardized wrappers around `antd` `Select` and `DatePicker` (`DD/MM/YYYY`) to eliminate mixing 4 different date/select libraries.
- **`ConfirmDialog`**: Thin wrapper around `sweetalert2` for consistent delete/unsaved-changes prompts.

---

## 13. API Integration

- **Transport**: `src/services/axiosInstance.js` configures `baseURL` (uses `/v1/api` Vite proxy in dev when pointing to `103.1.101.244` or `5101`, otherwise `VITE_API_BASE_URL`), `timeout: 1800000` (30 min), and API-Maker headers (`x-am-*`).
- **Interceptors**:
  - **Request**: Attaches `Authorization: Bearer <userToken>` (or `sessionStorage.shareToken`), `x-am-authorization: <token>`, and switches `Content-Type` between `application/json` and `multipart/form-data` (deleting `Content-Type` for `FormData`).
  - **Response**: Refreshes `x-am-authorization` on invalid system token 401 (`getNewToken()` with in-flight promise deduplication); redirects to `/auth/login` on `/v1/api/auth/` 401 (except `/menu-share`).
- **Service Pattern (`src/services/apiServices.js`)**:
  - Uses `GET`, `POST`, `PUT`, `DELETE`, `UPLOAD` from `axiosInstance.js`, plus `axios.get` / `axios.post` with `paramsSerializer: { indexes: null }` for array query parameters.
  - Standard response envelope: `{ success: boolean, msg: string, data: ... }`.

---

## 14. State Management

| State Type | Mechanism | Where Used |
| :--- | :--- | :--- |
| **Auth, Rights, Modules** | Zustand (`useAuthStore` persisted as `auth-storage`) + `AuthContext` | Login, Guards, `usePermission`, `useModuleAccess`, `useMenu` |
| **App UI / Theme / Locale** | React Contexts (`SettingsProvider`, `LayoutProvider`, `TranslationProvider`, `MenusProvider`) | Sidebar collapse, dark/light mode, active language |
| **Server Caching** | `react-query` (`QueryClientProvider` in `ProvidersWrapper`) | Select queries; most pages fetch directly via `useEffect` + `useState` |
| **Form, Table, Filter State** | Local component `useState` / `useRef` (e.g. `dirtyIdsRef` in `RawMaterialOPB`) | Page forms, modals, pagination, search |

**Guideline**: Use `useAuthStore` only for cross-session auth/permissions; use local `useState` (or `@tanstack/react-query` for shared cacheable lookups) for page/modal data.

---

## 15. Forms and Validation

- **Patterns in Use**:
  1. `formik` + `yup` (`AddRawMaterial`, `AddRawMaterialCategory`).
  2. Controlled `useState` + custom `validate()` + `errors` object (`AddVendor`, `AddCustomer`, `CreateCashRecipet`).
- **Date Standards**: Display dates in `DD/MM/YYYY` (`antd` `DatePicker` with `format="DD/MM/YYYY"` or `react-datepicker` with `dateFormat="dd/MM/yyyy"`), and convert to `dd/MM/yyyy` strings for API payloads.
- **Multi-language Fields**: Use `MultiLangInputBox` and `@/utils/langConfig` / `useAutoTranslation` for English/Hindi/Gujarati fields, ensuring translation completes before submit.
- **Edit vs. Create**: Reset `formData` and `errors` when modal closes (`!isOpen`), and prefill from `selectedItem` / `editData` when `isOpen` becomes `true`.

---

## 16. Internationalization

- **Library**: `react-intl` (`FormattedMessage`, `useIntl`) configured in `src/i18n/config.jsx` and `TranslationProvider.jsx`.
- **Locales**: `en`, `hi`, `gu`, `mr`, `ta`, `te`, `ml`, `ar`, `fr`, `zh` stored under `src/i18n/messages/*.json`.
- **Message ID Convention**: `SECTION.KEY_NAME` in `UPPER_SNAKE_CASE` (e.g. `COMMON.SAVE`, `RAW_MATERIAL.OPB_TITLE`, `TABLE.OPENING_BAL`, `USER.MASTER.TDS_PERCENTAGE`).
- **Data Language Selection**: Stored in `localStorage.getItem("lang")` (`en`/`hi`/`gu`) and mapped to `nameEnglish`, `nameHindi`, `nameGujarati` (or `lang` integer `0`/`1`/`2` in report APIs).

---

## 17. UI/UX Design System

- **Palette (`tailwind.config.js`)**:
  - Primary: `#005BA8` (hover/active `#004986`, light `#E6EFF6`)
  - Brand Accent: `#FF6F1E` (active `#F15700`)
  - Success: `#28A745` | Info: `#17A2B8` | Warning: `#FFC107` | Danger: `#BF2225`
  - Light Grays: `#F9F9F9` (`100`) to `#071437` (`900`); Dark Grays: `#1B1C22` (`100`) to `#F5F5F5` (`900`)
- **Icons**: `lucide-react` for modern UI controls + KeenIcons (`ki-filled`, `ki-outline`) for Metronic sidebar/table icons.
- **Alerts & Feedback**: `sweetalert2` for confirmations and save results; `sonner` (`<Toaster />`) for non-blocking toasts; `ScreenLoader` and inline Tailwind spinners for loading states.

---

## 18. Responsive Design

- Tailwind breakpoints (`sm:`, `md:`, `lg:`, `xl:`) are used across layouts and complex tables.
- Complex tables like `LabourOtherManagementPage` render separate mobile card stacks (`md:hidden`) and desktop 12-column grids (`hidden md:grid grid-cols-12`).
- Horizontal scroll wrappers (`overflow-x-auto` / `table-responsive`) prevent layout breakage on wide financial/stock tables, though narrow-screen padding and sticky action columns can be improved.

---

## 19. Security Standards

- **Tokens**: User JWTs live in `localStorage` (`userToken`) and `auth-storage`; share links use `sessionStorage.shareToken`. Never log tokens or place secrets in `VITE_*` env vars unless intentionally public.
- **Route & Action Guards**: Every route is wrapped by `RequireAuth`, `ActiveUserGuard`, `RightsRouteGuard`, and `ModuleRouteGuard`; UI actions check `usePermission(pageName)` and `useModuleAccess()`.
- **Known Risk**: Remove hardcoded `x-am-secret` and `getNewToken` AM credentials from `axiosInstance.js` in favor of backend-proxied or environment-injected configuration when backend supports it.
- **XSS / Sanitization**: Avoid `dangerouslySetInnerHTML`; rely on React JSX escaping for user-entered remarks, notes, and party names.

---

## 20. Error Handling

- **HTTP Interceptors**: Handle 401 system token refresh and `/v1/api/auth/` session expiration redirect.
- **Component Level**: `try/catch/finally` around async API calls with loading state reset, `Swal.fire({ icon: "error", ... })` reading `error?.response?.data?.msg || error.message`, and audit logging via `AddLogs(...)` on critical operations.
- **Fallback Routes**: `ErrorsRouting` handles 404/500; `/403` and `/no-access` handle permission/module denials.

---

## 21. Testing Strategy

- **Current State**: No automated test runner (`vitest`/`jest`) is configured in `package.json`. Syntax verification is currently run ad-hoc via `@babel/parser` and manual browser QA.
- **Recommended Strategy**:
  1. Add `vitest`, `@testing-library/react`, and `@testing-library/jest-dom` (`devDependencies`).
  2. **Unit Tests**: Pure utilities (`normalizeRights`, `applyMenuRights`, `Date.js`, `convertQty` / `sumRowsQty`, `getBatchSummary`).
  3. **Auth & Guard Tests**: `RequireAuth`, `ActiveUserGuard`, `ModuleRouteGuard`, `usePermission`, `useMenu`.
  4. **Component & Form Tests**: `AddVendor`, `AddCustomer`, `RawMaterialOPB`, `AddStorePOReturn`, `CreateCashRecipet`.
  5. **Regression Checklist**: Verify login/logout, multi-tab EventPlanningPage draft isolation, batch/kitchen/date-wise stock flows, and PDF/Excel report generation.

---

## 22. Deployment Architecture

- **Build Command**: `npm run build` (`vite build`) outputs static bundle to `dist/`.
- **Environment Variables (`.env`)**: `VITE_API_BASE_URL`, `VITE_APP_NAME`, `VITE_APP_VERSION`, `GENERATE_SOURCEMAP`, `VITE_GOOGLE_CAL_KEY`.
- **Base Path**: `vite.config.js` currently sets `base: "/"` (with `// base: "/JCX/"` commented; `package.json` has `"homepage": "/JCX"`). Ensure `base` matches the target cPanel subdirectory or root domain before building.
- **SPA Routing Fallback**: `.htaccess` uses `mod_rewrite` (`RewriteRule ^ index.html [L]`) so deep links (e.g. `/bank-gst-report`, `/edit-event/:id`) resolve to `index.html` on Apache/cPanel.
- **Production Troubleshooting**:
  - Blank page on subpath deploy -> verify `vite.config.js` `base` matches deployment path.
  - 404 on page refresh -> verify `.htaccess` is uploaded to `dist/` root and `AllowOverride All` is enabled.
  - CORS / mixed-content errors -> ensure `VITE_API_BASE_URL` uses HTTPS matching the frontend origin.

---

## 23. Coding Standards

- **File & Component Naming**: `PascalCase.jsx` for React components/pages (`BankGstReport.jsx`, `AddVendor.jsx`); `camelCase.js` for hooks/utils/services (`usePermission.js`, `apiServices.js`).
- **Folder Naming**: Feature folders under `src/pages/` (`payments/`, `stockmanagement/`, `master/`).
- **Imports**: Prefer `@/` alias (mapped to `./src`) for cross-module imports; group external packages, `@/` internals, and relative imports cleanly.
- **Component Structure**: Hooks/state -> derived memos -> `useEffect` -> handlers -> JSX return.
- **Changelog Rule**: Per `.agent/rules/changelog.md`, prepend an entry to `CHANGELOG.md` after every code change.

---

## 24. Development Roadmap

| Phase | Objective | Modules Involved | Existing Implementation | Pending Work | Completion Criteria |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Phase 1: Stabilization & QA** | Verify recent features & eliminate UI/API regressions | `RawMaterialOPB`, `AddStorePOReturn`, `BankGstReport`, `CreateCashRecipet`, `LabourOtherManagementPage` | UI, APIs, and routes implemented | End-to-end QA against live backend; clean up unused `vite.config.js.timestamp-*` temp files | All flows pass manual QA with zero console/network errors |
| **Phase 2: Testing Foundation** | Introduce automated tests without altering app behavior | `utils/`, `auth/`, `hooks/`, core forms | None (`package.json` has no test script) | Install Vitest + RTL; write unit tests for guards, `useMenu`, `usePermission`, and math helpers | `npm test` runs green in CI/local |
| **Phase 3: UI & Library Consolidation** | Reduce bundle size and standardize UX | `components/`, `partials/`, `pages/` | Mixed `antd` / `@mui` / `react-datepicker` / `react-select` | Standardize on `antd` `Select`/`DatePicker` + shared `PageHeader`/`StatusBadge` for new screens | New modules use one consistent input/table kit |
| **Phase 4: Service & Large-Page Modularization** | Improve maintainability of oversized files | `apiServices.js`, `LabourOtherManagementPage`, `MenuReport.jsx`, `AddPurchase.jsx` | Monolithic single files | Split `apiServices.js` by domain (re-exporting from `apiServices.js`); extract subcomponents | No new feature files exceed ~500 lines |
| **Phase 5: Security & Production Hardening** | Remove client-side hardcoded secrets & tighten builds | `axiosInstance.js`, `vite.config.js`, `.env` | Hardcoded `x-am-secret` & `getNewToken` URL | Move system token exchange behind backend proxy; enable ESLint CI gate | Clean `npm run lint` and `npm run build` |

---

## 25. Technical Gaps

1. **No automated test suite** or CI verification script.
2. **Duplicate library footprint** (two React Query versions, multiple date pickers, multiple UI component libraries, two i18n libraries).
3. **Hardcoded AM secret and fallback token endpoint** in `src/services/axiosInstance.js`.
4. **Oversized files** (`apiServices.js`, `LabourOtherManagementPage/index.jsx`, `menu.config.jsx`, `MenuReport.jsx`) increasing merge-conflict and regression risk.
5. **Stray root artifacts** (`vite.config.js.timestamp-*.mjs`, `test-bold.html`) left in the repository root.

---

## 26. Recommendations

1. **Add Vitest + React Testing Library** starting with `auth/` guards, `useMenu`, `usePermission`, and calculation utilities.
2. **Standardize on `antd` + Tailwind** for all new selects, date pickers (`DD/MM/YYYY`), switches, and modals—avoid introducing additional UI libraries.
3. **Modularize incrementally**: Extract subcomponents and domain API files when touching large modules rather than doing risky big-bang rewrites.
4. **Unify `auth-storage` usage**: Read user/token/rights from `useAuthStore` rather than duplicating `localStorage` reads across components.
5. **Clean up build/repo hygiene**: Ignore `vite.config.js.timestamp-*.mjs` in `.gitignore` and align `vite.config.js` `base` with deployment target.

---

## 27. Final Architecture Summary

The Just Catering frontend is a mature, feature-rich **React 18 + Vite + Tailwind CSS + Ant Design** SPA using **Axios** (`axiosInstance` + `apiServices.js`), **Zustand** (`auth-storage`) + **React Context** for state, **React Router v6** with layered authentication/rights/module guards, and **React Intl** for 10-language localization. While functionally comprehensive across Events, Catering, Stock/Inventory, Accounting, and Masters, its primary engineering priorities are **automated testing**, **gradual modularization of monolithic files**, **UI/library consolidation**, and **hardening client-side token configuration**.
