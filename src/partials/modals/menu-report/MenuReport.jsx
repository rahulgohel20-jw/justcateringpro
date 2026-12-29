import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";
import { PDFDocument } from "pdf-lib";
import { getLangConfig } from "@/utils/langConfig";
import { CustomModal } from "../../../components/custom-modal/CustomModal";
import NamePlateReport from "./NamePlateReport";
import WhatsAppShareModal from "./WhatsAppShareModal"; // adjust path
import {
  AddExclusiveReport,
  GetReportConfiguration,
  GetAgenciesForReportFilter,
  GetSelectedItemsForReportFilter,
  GetAllRawMaterialAllocationCategory,
  Fetchmanager,
  GetRawMaterialcategory,
  GetActiveFonts,
  CustomPackagePdf,
  getallmenuselecteditem,
  GettemplatebyuserId,
  GetAllCustomThemeByUserIdAndModuleId,
  GetAllfunctioneventbyid,
  GetEventMasterById,
} from "@/services/apiServices";
import { successMsgPopup, errorMsgPopup } from "../../../underConstruction";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { defaultLayoutPlugin } from "@react-pdf-viewer/default-layout";
import "@react-pdf-viewer/default-layout/lib/styles/index.css";
import "react-datepicker/dist/react-datepicker.css";
import { Select, ColorPicker } from "antd";
import { TeamOutlined, AppstoreOutlined } from "@ant-design/icons";
import { useModuleAccess } from "../../../hooks/useModuleAccess";
import { WhatsAppPdf } from "../../../services/apiServices";
import dayjs from "dayjs";
// Key in the GetReportConfiguration response (1 = show Functions dropdown, 0 = hide).
// Also sent back in the payload. Change ONLY this string if the backend key changes.
const MULTI_FUNCTION_CONFIG_KEY = "isShowMultiFunction";

// Reads a config flag ignoring key case
const getConfigFlag = (config, key) => {
  if (!config) return undefined;
  const found = Object.keys(config).find(
    (k) => k.toLowerCase() === String(key).toLowerCase(),
  );
  return found ? config[found] : undefined;
};
const DEFAULT_FONT_COLOR = "rgba(0,0,0,1)";
const normalizeColor = (c) => (c && String(c).trim() ? c : DEFAULT_FONT_COLOR);

const toRgbaString = (color) => {
  const { r, g, b, a } = color.toRgb();
  return `rgba(${r},${g},${b},${a})`;
};

const normalizeMobile = (v) => String(v || "").replace(/\D/g, "").slice(-10);

const WhatsAppModal = ({
  isOpen,
  onClose,
  onSend,
  mobileNumber,
  defaultName = "",
  defaultMobile = "",
  mode = "api",
}) => {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [error, setError] = useState("");

  // Prefill with the client's details each time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setName(defaultName || "");
    setMobile(normalizeMobile(defaultMobile));
    setError("");
  }, [isOpen, defaultName, defaultMobile]);

  const handleSend = () => {
    const cleaned = mobile.replace(/\D/g, "");
    if (!cleaned || cleaned.length < 10) {
      setError("Please enter a valid mobile number (min 10 digits).");
      return;
    }
    const fullNumber = `+91${cleaned}`;
    setError("");
    onSend(fullNumber, name.trim());
    setName("");
    setMobile("");
  };



  const handleClose = () => {
    setName("");
    setMobile("");
    setError("");
    onClose();
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">
        {/* Header */}
        <div className="bg-green-600 px-6 py-4 flex items-center gap-3">
          <svg
            className="w-6 h-6 text-white"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          <h2 className="text-white font-semibold text-lg">
            {mode === "web" ? "Open in WhatsApp Web" : "Share via WhatsApp"}
          </h2>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          <p className="text-gray-600 text-sm">
            Enter the recipient's WhatsApp number to share the report PDF.
          </p>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="e.g. Rahul"
              className="w-full border-2 border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-green-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 uppercase tracking-wide">
              Mobile Number
            </label>

            <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden focus-within:border-green-500 transition">
              {/* Fixed +91 */}
              <span className="px-3 py-2.5 bg-gray-50 text-gray-500 text-sm border-r border-gray-200">
                +91
              </span>

              <input
                type="tel"
                value={mobile}
                maxLength={10}
                onChange={(e) => {
                  // Allow only digits & max 10 digits
                  const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setMobile(value);
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="9876543210"
                className="flex-1 px-3 py-2.5 text-sm outline-none bg-white"
                autoFocus
              />
            </div>

            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

            <p className="text-gray-400 text-xs mt-1">
              Enter 10 digit mobile number
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-5 flex gap-3 justify-end">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="px-5 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c..." />
            </svg>
            {mode === "web" ? "Open WhatsApp" : "Send"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};

const formatWaDate = (dateTimeStr) => {
  if (!dateTimeStr) return "";
  const parsed = dayjs(dateTimeStr, ["DD/MM/YYYY hh:mm A", "DD/MM/YYYY"]);
  return parsed.isValid() ? parsed.format("DD.MM.YYYY") : "";
};

const formatWaTime = (dateTimeStr) => {
  if (!dateTimeStr) return "";
  const parsed = dayjs(dateTimeStr, ["DD/MM/YYYY hh:mm A", "DD/MM/YYYY"]);
  return parsed.isValid() ? parsed.format("hh:mm A") : "";
};

const buildWaMessage = ({ greeting, functionName, functionDateTime, venueName, pdfUrl }) => {
  const dateStr = formatWaDate(functionDateTime);
  const timeStr = formatWaTime(functionDateTime);
  const lines = [
    `TO ${(greeting || "THERE").toUpperCase()},`,
    dateStr ? ` Date : ${dateStr} ` : null,
    venueName ? ` At Venue : ${venueName}` : null,
    functionName
      ? `${functionName.toUpperCase()}${timeStr ? ` at ${timeStr}` : ""} Ready,`
      : null,
    "",
    pdfUrl,
  ].filter((line) => line !== null);
  return lines.join("\n");
};

const getCompanyAuthInfo = () => {
  try {
    const authStorage = localStorage.getItem("auth-storage");
    if (!authStorage) return { companyMobileNo: "", companyName: "" };
    const parsed = JSON.parse(authStorage);
    const user = parsed?.state?.user || {};
    return {
      companyMobileNo:
        user.userBasicDetails?.officeNo ||
        user.company?.mobileNo ||
        user.mobileNo ||
        user.mobile ||
        "",
      companyName:
        user.userBasicDetails?.companyName ||
        user.company?.nameEnglish ||
        user.company?.name ||
        "",
    };
  } catch {
    return { companyMobileNo: "", companyName: "" };
  }
};
const bustCache = (url) =>
  url ? `${url}${url.includes("?") ? "&" : "?"}_t=${Date.now()}` : url;

const stripBust = (url) => (url ? url.replace(/[?&]_t=\d+$/, "") : url);
const mergePdfs = async (urls) => {
  const merged = await PDFDocument.create();

  for (const url of urls) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to fetch PDF: ${url}`);
    const bytes = await res.arrayBuffer();
    const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((p) => merged.addPage(p));
  }

  const out = await merged.save();
  return URL.createObjectURL(new Blob([out], { type: "application/pdf" }));
};


const SHORT_MENU_MODULE_NAME = "Back Office Theme";
const SHORT_MENU_TEMPLATE_NAME = "Short Menu Report";

const isFlagOn = (v) => v === true || v === 1 || v === "1" || v === "true";   // NEW

const buildOptionsFromConfig = (config, { isDefaultHalfPaxOn, canAccessStock, canShowRoomDetails, canAccessDecor }) => ({
  categorySlogan: config.isCategorySlogan === 0,
  categoryInstruction: config.isCategoryInstruction === 1,
  categoryImage: config.isCategoryImage === 0,
  itemSlogan: config.isItemSlogan === 0,
  itemInstruction: config.isItemInstruction === 1,
  CompanyInfo: config.isCompanyDetails === 0,
  companyLogo: config.isCompanyLogo === 1,
  itemImage: config.isItemImage === 0,
  isCombo: config.isCombo === 0,
  partyDetails: config.isPartyDetails === 1,
  isWithQty: config.isWithQty === 1,
  isExtraCharges: config.isExtraCharges === 1,
  isExcel: config.isExcel === 0,
  isDoc: config.isDoc === 0,
  isTermsCond: config.isTermsCond === 0,
  size1: { label: config.size1, enabled: Boolean(config.size1 === 1) },
  size2: { label: config.size2, enabled: Boolean(config.size2 === 0) },
  size3: { label: config.size3, enabled: Boolean(config.size3 === 0) },
  isWithPrice: config.isWithPrice === 0,
  isShowExtraRate: config.isShowExtraRate === 1,
  isFunctionWise: config.isFunctionWise === 1,

  isContinuous: config.isContinuous === 1,
  isHalfPax: isDefaultHalfPaxOn ? true : config.isHalfPax === 0,
  is3Column: config.is3Column === 0,
  isFunctionNextPage: config.isFunctionNextPage === 1,
  isShowFunctionNotes: config.isShowFunctionNotes === 0,
  isShowMultiFunction: config.isShowMultiFunction === 0,
  isAddDecoration: canAccessDecor && config.isAddDecoration === 0,
  isOnePage: config.isOnePage === 0,
  isShowEventRemarks: config.isShowEventRemarks === 0,
  isShowPaxs: config.isShowPaxs === 1,
  isShowManagerDetails: config.isShowManagerDetails === 0,
  showAdditional: config.showAdditional === 0,
  isAgencyNextPage: config.isAgencyNextPage === 1,
  isItemShow: config.isItemShow === 1,
  storeIssueWise: canAccessStock ? config.storeIssueWise === 0 : false,
  isAddStoreIssue: canAccessStock ? config.isAddStoreIssue === 0 : false,
  is5Column: config.is5Column === 0,
  isTermsConditionNextPage: config === 0,
  isContactNoVisible: config.isContactNoVisible === 0,
  isSignatureVisible: config.isSignatureVisible === 0,
  isShowPackageLabel: config.isShowPackageLabel === 0,
  isAddMenu: config.isAddMenu === 1,
  isAdvancePayment: config.isAdvancePayment === 1,
  showAddOnLabel: config.showAddOnLabel === 0,
  withOutBg: config.withOutBg === 0,
  withVendor: config.withVendor === 0,
  isAllItemTogether: config.isAllItemTogether === 0,
  isShowRoomDetails: canShowRoomDetails ? config.isShowRoomDetails === 0 : false,
  isShowFunctionDetails: config.isShowFunctionDetails === 1,
  isShowFunctionImg: config.isShowFunctionImg === 0,
  isShowInstruction: config.isShowInstruction === 0,
  isNotes: config.isNotes === 0,
  isShowBankDetails: config.isShowBankDetails === 1,
  showLastPage: false,
});

const getVisibleOptionKeys = (config, { isDefaultHalfPaxOn, canAccessStock, canShowRoomDetails, canAccessDecor }) =>
  Object.entries({
    CompanyInfo: config.isCompanyDetails,
    categorySlogan: config.isCategorySlogan,
    categoryInstruction: config.isCategoryInstruction,
    categoryImage: config.isCategoryImage,
    itemSlogan: config.isItemSlogan,
    itemInstruction: config.isItemInstruction,
    companyLogo: config.isCompanyLogo,
    itemImage: config.isItemImage,
    isCombo: config.isCombo,
    partyDetails: config.isPartyDetails,
    isWithQty: config.isWithQty,
    size1: !!config.size1,
    size2: !!config.size2,
    size3: !!config.size3,
    isWithPrice: config.isWithPrice,
    isShowExtraRate: config.isShowExtraRate,
    isFunctionWise: config.isFunctionWise,
    isContinuous: config.isContinuous,
    isExtraCharges: config.isExtraCharges,
    isExcel: config.isExcel,
    isTermsCond: config.isTermsCond,
    isDoc: config.isDoc,
    isHalfPax: isDefaultHalfPaxOn ? true : config.isHalfPax,
    is3Column: config.is3Column,
    isFunctionNextPage: config.isFunctionNextPage,
    isShowFunctionNotes: config.isShowFunctionNotes,
    isShowMultiFunction: config.isShowMultiFunction,
    isAddDecoration: canAccessDecor && config.isAddDecoration,
    isOnePage: config.isOnePage,
    isShowManagerDetails: config.isShowManagerDetails,
    isShowPaxs: config.isShowPaxs,
    isShowEventRemarks: config.isShowEventRemarks,
    showAdditional: config.showAdditional,
    isAgencyNextPage: config.isAgencyNextPage,
    isItemShow: config.isItemShow,
    storeIssueWise: canAccessStock ? config.storeIssueWise : false,
    isAddStoreIssue: canAccessStock ? config.isAddStoreIssue : false,
    is5Column: config.is5Column,
    isTermsConditionNextPage: config.isTermsConditionNextPage,
    isContactNoVisible: config.isContactNoVisible,
    isSignatureVisible: config.isSignatureVisible,
    isShowPackageLabel: config.isShowPackageLabel,
    isAddMenu: config.isAddMenu,
    isAdvancePayment: config.isAdvancePayment,
    isNotes: config.isNotes,
    showAddOnLabel: config.showAddOnLabel,
    withOutBg: config.withOutBg,
    withVendor: config.withVendor,
    isAllItemTogether: config.isAllItemTogether,
    isShowRoomDetails: canShowRoomDetails ? config.isShowRoomDetails : false,
    isShowFunctionDetails: config.isShowFunctionDetails,
    isShowFunctionImg: config.isShowFunctionImg,
    isShowInstruction: config.isShowInstruction,
    isShowBankDetails: config.isShowBankDetails,
    isAddShortMenu: isFlagOn(config.isAddShortMenu),
  })
    .filter(([, value]) => value)
    .map(([key]) => key);

// Pure version of your toggleOne logic so both option sets can share it
const applyToggle = (prev, key) => {
  if (key === "size1")
    return { ...prev, size1: { ...prev.size1, enabled: true }, size2: { ...prev.size2, enabled: false } };
  if (key === "size2")
    return { ...prev, size1: { ...prev.size1, enabled: false }, size2: { ...prev.size2, enabled: true } };
  if (key === "size3")
    return {
      ...prev,
      size1: { ...prev.size1, enabled: false },
      size2: { ...prev.size2, enabled: false },
      size3: { ...prev.size3, enabled: true },
    };
  if (key === "is3Column") {
    const next = !prev.is3Column;
    return { ...prev, is3Column: next, is5Column: next ? false : prev.is5Column };
  }
  if (key === "is5Column") {
    const next = !prev.is5Column;
    return { ...prev, is5Column: next, is3Column: next ? false : prev.is3Column };
  }
  return { ...prev, [key]: !prev[key] };
};

const flattenMenuItems = (data = []) => {
  const seen = new Set();
  const out = [];
  data.forEach((cat) => {
    (cat.menuItems || []).forEach((i) => {
      if (seen.has(i.menuItemId)) return;
      seen.add(i.menuItemId);
      out.push({
        id: i.menuItemId,
        nameEnglish: i.menuItemName,
        categoryId: cat.menuCategoryId,
        categoryName: cat.menuCategoryName,
      });
    });
  });
  return out;
};

const extractMenuCategories = (data = []) =>
  data
    .filter((cat) => (cat.menuItems || []).length > 0)
    .map((cat) => ({ id: cat.menuCategoryId, name: cat.menuCategoryName }));

const PercentLoader = ({ percent, label }) => (
  <div className="flex flex-col items-center justify-center py-16">
    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
    <p className="mt-4 text-gray-600 font-medium">
      {label} {Math.round(percent)}%
    </p>
  </div>
);

const MenuReport = ({
  isModalOpen,
  setIsModalOpen,
  eventId,
  eventFunctionId,
  moduleId,
  mappingId,
  selectedTemplateId,
  eventName,
  selectedTemplateName,
  isNamePlateTheme,
  startDate: adminStartDate,
  endDate: adminEndDate,
  agencyType,
  isAdminModuleReport = false,
  selectedParty,
  isManager,
  venueId = -1,
  banquetHallId = -1,
  exclusive,
  mobileNumber,
  catFontIds,
  catFontSizes,
  itemFontIds,
  itemFontSizes,
  sloganFontIds,
  sloganFontSizes,
  preSelectedAgencyId,
  customPackageId,
  customPackageTemplateMasterId,
  functionName,
  functionDateTime,
  venueName,
  partyMobile,
  headingFontColors,
  descriptionFontColors,
  contentFontColors,
}) => {
  const [eventDateLabel, setEventDateLabel] = useState("");
  const extractDateLabel = (dateStr) => {
    if (!dateStr) return "";
    const datePart = String(dateStr).trim().split(" ")[0];
    return datePart ? datePart.replace(/\//g, "-") : "";
  };
  const sanitizeFileName = (str) =>
    String(str || "")
      .trim()
      .replace(/[<>:"/\\|?*]+/g, "")
      .replace(/\s+/g, "_");
  const todayFallback = (() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${d.getFullYear()}`;
  })();
  const menuDateLabel =
    extractDateLabel(functionDateTime) || eventDateLabel || todayFallback;
  const menuDownloadFileName = `${sanitizeFileName(selectedTemplateName || eventName || "Menu_Report")}_${menuDateLabel}.pdf`;
  const menuDownloadFileNameRef = useRef(menuDownloadFileName);
  menuDownloadFileNameRef.current = menuDownloadFileName;

  const pdfPlugin = defaultLayoutPlugin({
    toolbarPlugin: {
      getFilePlugin: {
        fileNameGenerator: () => menuDownloadFileNameRef.current,
      },
    },
  });
  const userId = localStorage.getItem("userId");
  const canShowRoomDetails = String(userId) === "757";
  const defaultHalfPaxOnUserIds = ["298", "299"];
  const isDefaultHalfPaxOn = defaultHalfPaxOnUserIds.includes(String(userId));
  const [visibleOptions, setVisibleOptions] = useState([]);
  const [reportType, setReportType] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [loading, setLoading] = useState(false);
  const [reportProgress, setReportProgress] = useState(0);
  const [reportStep, setReportStep] = useState("");
  const progressCapRef = useRef(90);
  const [pdfUrl, setPdfUrl] = useState(null);

  useEffect(() => {
    if (!loading) return;
    const t = setInterval(() => {
      setReportProgress((p) => {
        const cap = progressCapRef.current;
        if (p >= cap) return p;
        return Math.min(cap, p + Math.max(0.3, (cap - p) * 0.06));
      });
    }, 300);
    return () => clearInterval(t);
  }, [loading]);
  const { hasModuleAccess } = useModuleAccess();
  const candirectsharewhatapp = hasModuleAccess("Direct Share on Whatsapp");
  const canAccessDecor = hasModuleAccess("Decor");
  const [options, setOptions] = useState({});
  const [showNamePlateUI, setShowNamePlateUI] = useState(false);
  const [isDropdownStatus, setisDropdownStatus] = useState();
  const [showAgencyDropdown, setShowAgencyDropdown] = useState(false);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showItemDropdown, setShowItemDropdown] = useState(false);
  const [isDateStatus, setisDateStatus] = useState();
  const [agencies, setAgencies] = useState([]);
  const [manager, setManager] = useState([]);
  const [category, setCategory] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedAgency, setSelectedAgency] = useState([]);
  const [selectedManager, setSelectedManager] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [menuCategories, setMenuCategories] = useState([]);
  const [selectedMenuCategories, setSelectedMenuCategories] = useState([]);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [loadingFilters, setLoadingFilters] = useState(false);
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState([]);
  const isPrintingRef = useRef(false);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [whatsAppSendMode, setWhatsAppSendMode] = useState("api");
  const [fonts, setFonts] = useState([]);
  const [fontsLoading, setFontsLoading] = useState(false);
  const [catFontId, setcatFontId] = useState(-1);
  const [itemFontId, setItemFontId] = useState(-1);
  const [sloganFontId, setSloganFontId] = useState(-1);
  const [catFontSize, setcatFontSize] = useState(-1);
  const [itemFontSize, setItemFontSize] = useState(-1);
  const [sloganFontSize, setSloganFontSize] = useState(-1);
  const [mappingType, setMappingType] = useState(null);
  const [moduleType, setModuleType] = useState(null);
  const canAccessStock = hasModuleAccess("Stock");
  const [autoAgencyContact, setAutoAgencyContact] = useState(null);

  const [shortMenuTemplate, setShortMenuTemplate] = useState(null); // { id, name, type }
  const [shortMenuOptions, setShortMenuOptions] = useState({});
  const [shortMenuVisibleOptions, setShortMenuVisibleOptions] = useState([]);
  const [shortMenuHasItems, setShortMenuHasItems] = useState(false);
  const [shortMenuItems, setShortMenuItems] = useState([]);
  const [shortMenuSelectedItems, setShortMenuSelectedItems] = useState([]);
  const [mainUrl, setMainUrl] = useState(null);
  const [shortMenuUrl, setShortMenuUrl] = useState(null);
  const addShortMenu =
    visibleOptions.includes("isAddShortMenu") && !!options.isAddShortMenu;
  const showFontColors = exclusive === true && mappingType === "Type 26";
  const [headingFontColor, setHeadingFontColor] = useState(null);
  const [descriptionFontColor, setDescriptionFontColor] = useState(null);
  const [contentFontColor, setContentFontColor] = useState(null);
  const [showFunctionDropdown, setShowFunctionDropdown] = useState(false);
  const [functionOptions, setFunctionOptions] = useState([]);
  const [selectedFunctions, setSelectedFunctions] = useState([]);
  const [loadingFunctions, setLoadingFunctions] = useState(false);
  const [showSortingDropdown, setShowSortingDropdown] = useState(false);
  const [selectedSorting, setSelectedSorting] = useState("Normal");

  const langConfig = getLangConfig();
  const languageOptions = [
    { value: "english", label: "English" },
    { value: "hindi", label: "Hindi" },
    { value: "regional", label: langConfig.script },
  ];
  const optionDisplayLabels = {
    isExtraCharges: "Is Extra Charges",
    isExcel: "Is Excel",
    isWithPrice: "Is With Price",
    isFunctionWise: "function wise",
    isShowExtraRate: "Show Extra Rate",
    isContinuous: "Continuous",
    isWithQty: "With Quantity",
    isTermsCond: "Terms & Condition",
    isContactNoVisible: "Contact No Visible",
    isAddMenu: "is Add Menu",
    isAdvancePayment: "is Advance Payment",
    isNotes: "is Notes",
    showLastPage: "show Last Page",
    showAddOnLabel: "Show Add On Label",
    withOutBg: "With Out Background",
    withVendor: "With Vendor",
    isAllItemTogether: "All Item Together",
    isShowRoomDetails: "Show Room Details",
    isShowFunctionDetails: "show Function Details",
    isShowFunctionImg: "Show Function Img",
    isShowInstruction: "show instruction",
    isShowBankDetails: "Show Bank Details",
    isAddShortMenu: "Add Short Menu",
  };

  const fetchFonts = async () => {
    setFontsLoading(true);
    try {
      const response = await GetActiveFonts();
      setFonts(response?.data?.data || []);
    } catch (error) {
      console.error("Error fetching fonts:", error);
    } finally {
      setFontsLoading(false);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      fetchFonts();
      setcatFontId(catFontIds ?? -1);
      setItemFontId(itemFontIds ?? -1);
      setSloganFontId(sloganFontIds ?? -1);
      // Convert to number; use -1 if null/undefined/invalid
      setcatFontSize(catFontSizes != null && catFontSizes !== -1 ? Number(catFontSizes) : -1);
      setItemFontSize(itemFontSizes != null && itemFontSizes !== -1 ? Number(itemFontSizes) : -1);
      setSloganFontSize(sloganFontSizes != null && sloganFontSizes !== -1 ? Number(sloganFontSizes) : -1);
      setHeadingFontColor(headingFontColors || null);
      setDescriptionFontColor(descriptionFontColors || null);
      setContentFontColor(contentFontColors || null);
    }
  }, [isModalOpen, catFontIds, catFontSizes, itemFontIds, itemFontSizes, sloganFontIds, sloganFontSizes, headingFontColors, descriptionFontColors, contentFontColors]);

  useEffect(() => {
    fetchFonts();
  }, [isModalOpen, exclusive]);

  useEffect(() => {
    if (!isModalOpen) return;
    if (adminStartDate) setStartDate(adminStartDate);
    if (adminEndDate) setEndDate(adminEndDate);
  }, [isModalOpen, adminStartDate, adminEndDate]);

  useEffect(() => {
    if (!pdfUrl) return;

    const originalPrint = window.print.bind(window);

    const interceptedPrint = async () => {
      if (isPrintingRef.current) return;
      isPrintingRef.current = true;

      try {
        const response = await fetch(pdfUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to fetch PDF");

        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);

        const isEdge = /Edg\//.test(navigator.userAgent);

        if (isEdge) {
          const newTab = window.open(blobUrl, "_blank");
          if (newTab) {
            newTab.onload = () => {
              setTimeout(() => {
                newTab.focus();
                newTab.print();
              }, 1000);
            };
          }
          // For Edge: release guard when focus returns to this window
          const onFocusBack = () => {
            setTimeout(() => {
              isPrintingRef.current = false;
            }, 500);
            window.removeEventListener("focus", onFocusBack);
          };
          window.addEventListener("focus", onFocusBack);
          return;
        }

        const iframe = document.createElement("iframe");
        iframe.style.cssText =
          "position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
        iframe.src = blobUrl;
        document.body.appendChild(iframe);

        iframe.onload = () => {
          setTimeout(() => {
            try {
              iframe.contentWindow.focus();
              iframe.contentWindow.print();
            } catch {
              window.open(blobUrl, "_blank");
            }
          }, 800);

          // ── KEY FIX: listen for focus returning to the main window ───────
          // This fires every time the print dialog closes (including after
          // the user changes odd/even pages and re-opens the dialog).
          // We re-arm the listener each time so it works for multiple
          // interactions without ever releasing the guard early.
          const armFocusGuard = () => {
            const onWindowFocus = () => {
              // User dismissed the print dialog — keep guard on briefly
              // then re-arm in case they open print again
              setTimeout(() => {
                // Only release if print was not re-triggered
                if (!isPrintingRef.current) return;
                isPrintingRef.current = false;
              }, 800);
              window.removeEventListener("focus", onWindowFocus);
            };
            window.addEventListener("focus", onWindowFocus);
          };

          // Also use beforeprint / afterprint for better browser support
          const onBeforePrint = () => {
            isPrintingRef.current = true;
          };
          const onAfterPrint = () => {
            // Small delay so the modal doesn't close the instant dialog closes
            setTimeout(() => {
              isPrintingRef.current = false;
              document.body.removeChild(iframe);
              URL.revokeObjectURL(blobUrl);
            }, 500);
            window.removeEventListener("beforeprint", onBeforePrint);
            window.removeEventListener("afterprint", onAfterPrint);
          };

          window.addEventListener("beforeprint", onBeforePrint);
          window.addEventListener("afterprint", onAfterPrint);
          armFocusGuard();
        };

        iframe.onerror = () => {
          window.open(pdfUrl, "_blank");
          isPrintingRef.current = false;
        };
      } catch {
        window.open(pdfUrl, "_blank");
        isPrintingRef.current = false;
      }
    };

    window.print = interceptedPrint;

    return () => {
      window.print = originalPrint;
    };
  }, [pdfUrl]);

  useEffect(() => {
    if (!isModalOpen || !mappingId) return;

    const fetchConfig = async () => {
      try {
        const res = await GetReportConfiguration(mappingId, moduleId);
        const config = res?.data?.data?.[0];
        if (!config) {
          // NEW: no configuration found — fall back to all-off defaults
          setReportType(null);
          setMappingType(null);
          setModuleType(null);
          setisDropdownStatus(0);
          setShowAgencyDropdown(false);
          setShowItemDropdown(false);
          setShowCategoryDropdown(false);
          setShowFunctionDropdown(false);
          setisDateStatus(0);
          setShowStatusDropdown(false);
          setSelectedStatus([]);
          setSelectedFunctions([]);
          setFunctionOptions([]);
          setShowFunctionDropdown(false);
          setShowSortingDropdown(false);
          setSelectedSorting("Normal");
          setOptions({
            categorySlogan: false,
            categoryInstruction: false,
            categoryImage: false,
            itemSlogan: false,
            itemInstruction: false,
            CompanyInfo: false,
            companyLogo: false,
            itemImage: false,
            isCombo: false,
            partyDetails: false,
            isWithQty: false,
            isExtraCharges: false,
            isExcel: false,
            isDoc: false,
            isTermsCond: false,
            size1: { label: null, enabled: false },
            size2: { label: null, enabled: false },
            size3: { label: null, enabled: false },
            isWithPrice: false,
            isFunctionWise: false,
            isShowExtraRate: false,
            isContinuous: false,
            isHalfPax: false,
            is3Column: false,
            isFunctionNextPage: false,
            isShowFunctionNotes: false,
            isShowMultiFunction: false,
            isAddDecoration: false,
            isShowPaxs: false,
            isShowManagerDetails: false,
            isOnePage: false,
            isShowEventRemarks: false,
            showAdditional: false,
            isAgencyNextPage: false,
            isItemShow: false,
            storeIssueWise: false,
            isAddStoreIssue: false,
            is5Column: false,
            isTermsConditionNextPage: false,
            isContactNoVisible: false,
            isSignatureVisible: false,
            isShowPackageLabel: false,
            isAddMenu: false,
            isAdvancePayment: false,
            isNotes: false,
            showLastPage: false,
            showAddOnLabel: false,
            withOutBg: false,
            withVendor: false,
            isAllItemTogether: false,
            isShowRoomDetails: false,
            isShowFunctionDetails: false,
            isShowFunctionImg: false,
            isShowInstruction: false,
            isShowBankDetails: false,

          });
          setVisibleOptions([]);
          return;
        }

        setReportType(config.type);
        setMappingType(config.mappingNameEnglish || null);
        setModuleType(config.moduleNameEnglish || null);
        setShowFunctionDropdown(
          !isAdminModuleReport &&
          isFlagOn(getConfigFlag(config, MULTI_FUNCTION_CONFIG_KEY)),
        );
        setShowSortingDropdown(isFlagOn(getConfigFlag(config, "isSorting")));
        setSelectedSorting("Normal");


        // if (config.isRawMaterialCat === 1) {
        //   setisDropdownStatus(1);
        //   setShowCategoryDropdown(true);
        //   setShowAgencyDropdown(false);
        //   setShowItemDropdown(false);
        // }

        if (isAdminModuleReport) {
          setisDropdownStatus(0);
          setShowAgencyDropdown(false);
          setShowItemDropdown(false);
          setShowCategoryDropdown(false);
        } else if (config.isRawMaterialCat === 1) {
          setisDropdownStatus(1);
          setShowCategoryDropdown(true);
          // Show Agency too when the template config has isAgency = 1
          setShowAgencyDropdown(config.isAgency === 1 && agencyType != null);
          setShowItemDropdown(false);
        } else {
          const canShowAgency = config.isAgency === 1 && agencyType != null;
          const canShowItem = config.isItem === 1;

          setShowAgencyDropdown(canShowAgency);
          setShowItemDropdown(canShowItem);
          setShowCategoryDropdown(false);
          setisDropdownStatus(canShowAgency || canShowItem ? 1 : 0);
        }

        if (config.isDate === 1 || config.isStartDate === 1 || config.isEndDate === 1) {
          setisDateStatus(1);
        } else {
          setisDateStatus(0);
        } if (config.isStatus == 1) {
          setShowStatusDropdown(true);
          setSelectedStatus([0, 1, 2, 3]);
          setShowAgencyDropdown(false);
          setShowItemDropdown(false);
          setShowCategoryDropdown(false);
        } else {
          setShowStatusDropdown(false);
          setSelectedStatus([]);
        }

        setOptions({
          categorySlogan: config.isCategorySlogan === 0,
          categoryInstruction: config.isCategoryInstruction === 1,
          categoryImage: config.isCategoryImage === 0,
          itemSlogan: config.isItemSlogan === 0,
          itemInstruction: config.isItemInstruction === 1,
          CompanyInfo: config.isCompanyDetails === 0,
          companyLogo: config.isCompanyLogo === 1,
          itemImage: config.isItemImage === 0,
          isCombo: config.isCombo === 0,
          partyDetails: config.isPartyDetails === 1,
          isWithQty: config.isWithQty === 1,
          isExtraCharges: config.isExtraCharges === 1,
          isExcel: config.isExcel === 0,
          isDoc: config.isDoc === 0,
          isTermsCond: config.isTermsCond === 0,
          size1: { label: config.size1, enabled: Boolean(config.size1 === 1) },
          size2: { label: config.size2, enabled: Boolean(config.size2 === 0) },
          size3: { label: config.size3, enabled: Boolean(config.size3 === 0) },
          isWithPrice: config.isWithPrice === 0,
          isShowExtraRate: config.isShowExtraRate === 1,
          isFunctionWise: config.isFunctionWise === 1,
          isContinuous: config.isContinuous === 1,
          isHalfPax: isDefaultHalfPaxOn ? true : config.isHalfPax === 0,
          is3Column: config.is3Column === 0,
          isFunctionNextPage: config.isFunctionNextPage === 1,
          isShowFunctionNotes: config.isShowFunctionNotes === 0,
          isShowMultiFunction: config.isShowMultiFunction === 0,
          isAddDecoration: canAccessDecor && config.isAddDecoration === 0,
          isShowManagerDetails: config.isShowManagerDetails === 0,
          isShowPaxs: config.isShowPaxs === 1,
          isOnePage: config.isOnePage === 0,
          isShowEventRemarks: config.isShowEventRemarks === 0,
          showAdditional: config.showAdditional === 0,
          isAgencyNextPage: config.isAgencyNextPage === 1,
          isItemShow: config.isItemShow === 1,
          storeIssueWise: canAccessStock ? config.storeIssueWise === 0 : false,
          isAddStoreIssue: canAccessStock ? config.isAddStoreIssue === 0 : false,
          is5Column: config.is5Column === 0,
          isTermsConditionNextPage: config.isTermsConditionNextPage === 0,
          isContactNoVisible: config.isContactNoVisible === 0,
          isSignatureVisible: config.isSignatureVisible === 0,
          isShowPackageLabel: config.isShowPackageLabel === 0,
          isAddMenu: config.isAddMenu === 1,
          isAdvancePayment: config.isAdvancePayment === 1,
          showAddOnLabel: config.showAddOnLabel === 0,
          withOutBg: config.withOutBg === 0,
          withVendor: config.withVendor === 0,
          isAllItemTogether: config.isAllItemTogether === 0,
          isShowFunctionImg: config.isShowFunctionImg === 0,
          isShowInstruction: config.isShowInstruction === 0,
          isShowRoomDetails: canShowRoomDetails ? config.isShowRoomDetails === 0 : false,
          isShowFunctionDetails: config.isShowFunctionDetails === 1,
          isNotes: config.isNotes === 0,
          isShowBankDetails: config.isShowBankDetails === 1,
          isAddShortMenu: false,
          showLastPage: false,
        });

        setVisibleOptions(
          Object.entries({
            CompanyInfo: config.isCompanyDetails,
            categorySlogan: config.isCategorySlogan,
            categoryInstruction: config.isCategoryInstruction,
            categoryImage: config.isCategoryImage,
            itemSlogan: config.isItemSlogan,
            itemInstruction: config.isItemInstruction,
            companyLogo: config.isCompanyLogo,
            itemImage: config.isItemImage,
            isCombo: config.isCombo,
            partyDetails: config.isPartyDetails,
            isWithQty: config.isWithQty,
            size1: !!config.size1,
            size2: !!config.size2,
            size3: !!config.size3,
            isWithPrice: config.isWithPrice,
            isShowExtraRate: config.isShowExtraRate,
            isFunctionWise: config.isFunctionWise,
            isContinuous: config.isContinuous,
            isExtraCharges: config.isExtraCharges,
            isExcel: config.isExcel,
            isTermsCond: config.isTermsCond,
            isDoc: config.isDoc,
            isHalfPax: isDefaultHalfPaxOn ? true : config.isHalfPax,
            is3Column: config.is3Column,
            isFunctionNextPage: config.isFunctionNextPage,
            isShowFunctionNotes: config.isShowFunctionNotes,
            isShowMultiFunction: config.isShowMultiFunction,
            isAddDecoration: canAccessDecor && config.isAddDecoration,
            isShowPaxs: config.isShowPaxs,
            isShowManagerDetails: config.isShowManagerDetails,
            isOnePage: config.isOnePage,
            isShowEventRemarks: config.isShowEventRemarks,
            showAdditional: config.showAdditional,
            isAgencyNextPage: config.isAgencyNextPage,
            isItemShow: config.isItemShow,
            storeIssueWise: canAccessStock ? config.storeIssueWise : false,
            isAddStoreIssue: canAccessStock ? config.isAddStoreIssue : false,
            is5Column: config.is5Column,
            isTermsConditionNextPage: config.isTermsConditionNextPage,
            isContactNoVisible: config.isContactNoVisible,
            isSignatureVisible: config.isSignatureVisible,
            isShowPackageLabel: config.isShowPackageLabel,
            isAddMenu: config.isAddMenu,
            isAdvancePayment: config.isAdvancePayment,
            isNotes: config.isNotes,
            showAddOnLabel: config.showAddOnLabel,
            withOutBg: config.withOutBg,
            withVendor: config.withVendor,
            isAllItemTogether: config.isAllItemTogether,
            isShowFunctionImg: config.isShowFunctionImg,
            isShowInstruction: config.isShowInstruction,
            isShowRoomDetails: canShowRoomDetails ? config.isShowRoomDetails : false,
            isShowFunctionDetails: config.isShowFunctionDetails,
            isShowBankDetails: config.isShowBankDetails,
            isAddShortMenu: isFlagOn(config.isAddShortMenu),
          })
            .filter(([_, value]) => value)
            .map(([key]) => key),
        );
      } catch (err) {
        console.error("Config fetch error", err);
      }
    };
    fetchConfig();
  }, [isModalOpen, mappingId, moduleId, isAdminModuleReport, agencyType, isDefaultHalfPaxOn, canAccessDecor]);

  useEffect(() => {
    if (!isModalOpen || isDropdownStatus !== 1 || isAdminModuleReport) return;

    const fetchAgencies = async () => {
      setLoadingFilters(true);
      try {
        const userId = localStorage.getItem("userId");
        const functionIds = Array.isArray(eventFunctionId)
          ? eventFunctionId.filter((id) => id !== -1)
          : eventFunctionId === -1
            ? []
            : [eventFunctionId];

        const agencyRes = await GetAgenciesForReportFilter(
          functionIds,
          eventId,
          agencyType,
          userId,
        );
        if (agencyRes?.data?.success && agencyRes?.data?.data) {
          const agencyList = agencyRes.data.data;
          setAgencies(agencyList);

          if (preSelectedAgencyId) {
            setSelectedAgency([preSelectedAgencyId]);
          } else {
            setSelectedAgency(agencyList.map((a) => a.id));
          }
        } else {
          setAgencies([]);
          setSelectedAgency([]);
        }
      } catch (err) {
        errorMsgPopup("Failed to load agencies");
        setAgencies([]);
      } finally {
        setLoadingFilters(false);
      }
    };

    fetchAgencies();
  }, [
    isModalOpen,
    showAgencyDropdown,
    eventFunctionId,
    eventId,
    agencyType,
    isAdminModuleReport,
    preSelectedAgencyId,
  ]);
  useEffect(() => {
    if (!isModalOpen) {
      setEventDateLabel("");
      return;
    }
    const numericEventId = Number(eventId);
    if (!eventId || Number.isNaN(numericEventId) || numericEventId <= 0) {
      setEventDateLabel(extractDateLabel(startDate));
      return;
    }
    let cancelled = false;
    const fetchEventDate = async () => {
      try {
        const masterRes = await GetEventMasterById(numericEventId);
        if (cancelled) return;
        const masterEvent = masterRes?.data?.data?.["Event Details"]?.[0];
        const masterDate =
          masterEvent?.eventStartDateTime ||
          masterRes?.data?.data?.eventStartDateTime ||
          "";
        const formattedMaster = extractDateLabel(masterDate);
        if (formattedMaster) {
          setEventDateLabel(formattedMaster);
          return;
        }
      } catch {
        // Fallback to function details below
      }

      try {
        const res = await GetAllfunctioneventbyid(numericEventId);
        if (cancelled) return;
        const list = res?.data?.data?.["Event Function Details"] || [];
        const first = list[0];
        const rawDate =
          first?.event?.eventStartDateTime ||
          first?.functionStartDateTime ||
          first?.eventStartDateTime ||
          res?.data?.data?.eventStartDateTime ||
          "";
        setEventDateLabel(extractDateLabel(rawDate) || extractDateLabel(startDate));
      } catch {
        if (!cancelled) setEventDateLabel(extractDateLabel(startDate));
      }
    };

    fetchEventDate();
    return () => {
      cancelled = true;
    };
  }, [isModalOpen, eventId, startDate]);

  useEffect(() => {
    if (!isModalOpen || !showFunctionDropdown || !eventId) return;
    let cancelled = false;

    (async () => {
      setLoadingFunctions(true);
      try {
        const res = await GetAllfunctioneventbyid(eventId);
        const list = res?.data?.data?.["Event Function Details"] || [];

        const opts = list.map((f) => {
          const name =
            f.function?.nameEnglish || f.functionName || f.nameEnglish || `Function ${f.id}`;
          const datePart = f.functionStartDateTime
            ? String(f.functionStartDateTime).split(" ")[0]
            : "";
          return { value: f.id, label: datePart ? `${name} (${datePart})` : name };
        });
        if (cancelled) return;

        setFunctionOptions(opts);
        const preset = (Array.isArray(eventFunctionId) ? eventFunctionId : [eventFunctionId])
          .filter((id) => id != null && id !== -1)
          .filter((id) => opts.some((o) => o.value === id));
        setSelectedFunctions(preset.length ? preset : opts.map((o) => o.value));
      } catch (err) {
        if (!cancelled) {
          errorMsgPopup("Failed to load functions");
          setFunctionOptions([]);
          setSelectedFunctions([]);
        }
      } finally {
        if (!cancelled) setLoadingFunctions(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isModalOpen, showFunctionDropdown, eventId]);

  useEffect(() => {
    if (!isModalOpen || isAdminModuleReport) return;

    const Fetchmanagers = async () => {
      setLoadingFilters(true);
      try {
        const userId = localStorage.getItem("userId");
        const managerres = await Fetchmanager(userId);
        if (managerres?.data?.success && managerres?.data?.data) {
          const managerList = managerres.data.data["userDetails"];

          setManager(managerList);
        } else {
          setManager([]);
        }
      } catch (err) {
        errorMsgPopup("Failed to load agencies");
        setManager([]);
      } finally {
        setLoadingFilters(false);
      }
    };

    Fetchmanagers();
  }, [isModalOpen, eventFunctionId, eventId, isAdminModuleReport]);

  useEffect(() => {
    if (!isModalOpen || isDropdownStatus !== 1) return;

    const isRawMaterialTab = agencyType === "chef";

    const fetchcategory = async () => {
      setLoadingFilters(true);
      try {
        const categoryres = isRawMaterialTab
          ? await GetRawMaterialcategory(userId)
          : await GetAllRawMaterialAllocationCategory(eventId);

        if (categoryres?.data?.success && categoryres?.data?.data) {
          const categoryList = isRawMaterialTab
            ? categoryres.data.data["Raw Material Category Details"]
            : categoryres.data.data["Raw Material Category Details"];

          setCategory(categoryList || []);
          setSelectedCategory((categoryList || []).map((a) => a.id));
        } else {
          setCategory([]);
          setSelectedCategory([]);
        }
      } catch (err) {
        errorMsgPopup("Failed to load category");
        setCategory([]);
      } finally {
        setLoadingFilters(false);
      }
    };

    fetchcategory();
  }, [isModalOpen, isDropdownStatus, eventId, agencyType, userId]);

  useEffect(() => {
    if (!isModalOpen || isDropdownStatus !== 1 || !showItemDropdown || isAdminModuleReport) {
      setItems([]);
      setSelectedItems([]);
      setMenuCategories([]);
      setSelectedMenuCategories([]);
      return;
    }

    // No Agency dropdown (e.g. date-driven configs, or any isItem-only config)
    // → fetch all items via the simpler menu-preparation endpoint, no party filter.
    const fetchWithoutAgencyFilter = !showAgencyDropdown;

    if (!fetchWithoutAgencyFilter && selectedAgency.length === 0) {
      setItems([]);
      setSelectedItems([]);
      return;
    }

    // const singleFunctionId = Array.isArray(eventFunctionId)
    //   ? (eventFunctionId.find((id) => id !== -1) ?? -1)
    //   : (eventFunctionId ?? -1);

    const fetchItems = async () => {
      setLoadingFilters(true);
      try {
        let itemsRes;

        if (fetchWithoutAgencyFilter) {
          const { sd, ed } = getRangeDates();
          if (!sd || !ed) {
            setItems([]);
            setSelectedItems([]);
            setMenuCategories([]);
            setSelectedMenuCategories([]);
            return;
          }
          itemsRes = await getallmenuselecteditem(sd, ed, userId);
        } else {
          itemsRes = await GetSelectedItemsForReportFilter(eventFunctionId, eventId, selectedAgency);
        }

        if (itemsRes?.data?.success && itemsRes?.data?.data) {
          if (fetchWithoutAgencyFilter) {
            const cats = extractMenuCategories(itemsRes.data.data);
            const flat = flattenMenuItems(itemsRes.data.data);
            setMenuCategories(cats);
            setSelectedMenuCategories(cats.map((c) => c.id)); // all selected by default
            setItems(flat);
            setSelectedItems(flat.map((i) => i.id));
          } else {
            setMenuCategories([]);
            setSelectedMenuCategories([]);
            const list = itemsRes.data.data || [];
            setItems(list);
            setSelectedItems(list.map((i) => i.id)); // select all by default
          }
        } else {
          setItems([]);
          setMenuCategories([]);
          setSelectedMenuCategories([]);
        }
      } catch (err) {
        errorMsgPopup("Failed to load items");
        setItems([]);
      } finally {
        setLoadingFilters(false);
      }
    };
    fetchItems();
  }, [
    isModalOpen,
    isDropdownStatus,
    showItemDropdown,
    showAgencyDropdown,
    selectedAgency,
    eventFunctionId,
    eventId,
    isAdminModuleReport,
    startDate,
    endDate,
    adminStartDate,
    adminEndDate,
    userId,
  ]);
  // Load Short Menu template + its configuration when the flag is on
  useEffect(() => {
    if (!isModalOpen || !addShortMenu) {
      setShortMenuTemplate(null);
      return;
    }
    let cancelled = false;

    const loadShortMenu = async () => {
      try {
        const modRes = await GettemplatebyuserId();
        const backOffice = modRes?.data?.data?.find(
          (m) => m.nameEnglish === SHORT_MENU_MODULE_NAME && m.isActive && !m.isDelete,
        );
        if (!backOffice) {
          errorMsgPopup("Back Office Theme not found for Short Menu Report");
          return;
        }

        const themeRes = await GetAllCustomThemeByUserIdAndModuleId(userId, backOffice.id);
        const theme = themeRes?.data?.data?.find(
          (t) => t.templateMaster?.name === SHORT_MENU_TEMPLATE_NAME,
          // or: t.templateMappingResponseDto?.nameEnglish === "Type 5"
        );
        if (!theme) {
          errorMsgPopup("Short Menu Report template not found");
          return;
        }

        const shortMappingId = theme.templateMappingResponseDto?.id || theme.id;
        const cfgRes = await GetReportConfiguration(shortMappingId, backOffice.id);
        const cfg = cfgRes?.data?.data?.[0];
        if (!cfg || cancelled) return;

        const ctx = { isDefaultHalfPaxOn, canAccessStock, canShowRoomDetails, canAccessDecor };
        setShortMenuOptions(buildOptionsFromConfig(cfg, ctx));
        setShortMenuVisibleOptions(getVisibleOptionKeys(cfg, ctx));
        setShortMenuHasItems(cfg.isItem === 1);
        setShortMenuTemplate({
          id: theme.id, // this is the adminTemplateModuleId (5146 in your sample)
          name: theme.templateMaster?.name || SHORT_MENU_TEMPLATE_NAME,
          type: cfg.type || null,
        });
      } catch (err) {
        console.error("Short menu config error", err);
        errorMsgPopup("Failed to load Short Menu Report configuration");
      }
    };

    loadShortMenu();
    return () => {
      cancelled = true;
    };
  }, [isModalOpen, addShortMenu, userId, isDefaultHalfPaxOn, canAccessStock, canShowRoomDetails, canAccessDecor]);

  // Load items for the Short Menu (its config has isItem = 1)
  useEffect(() => {
    if (!isModalOpen || !addShortMenu || !shortMenuHasItems) {
      setShortMenuItems([]);
      setShortMenuSelectedItems([]);
      return;
    }

    (async () => {
      try {
        const { sd, ed } = getRangeDates();
        if (!sd || !ed) {
          setShortMenuItems([]);
          setShortMenuSelectedItems([]);
          return;
        }
        const res = await getallmenuselecteditem(sd, ed, userId);
        if (res?.data?.success && res?.data?.data) {
          const list = flattenMenuItems(res.data.data);
          setShortMenuItems(list);
          setShortMenuSelectedItems(list.map((i) => i.id));
        }
      } catch {
        errorMsgPopup("Failed to load Short Menu items");
      }
    })();
  }, [isModalOpen, addShortMenu, shortMenuHasItems, startDate, endDate, adminStartDate, adminEndDate, userId]);


  const openWebWhatsApp = (mobile, recipientName) => {
    const greeting = recipientName || eventName || "there";
    const message = buildWaMessage({
      greeting,
      functionName,
      functionDateTime,
      venueName,
      pdfUrl,
    });
    const cleanedMobile = mobile.replace(/\D/g, "");
    const waUrl = `https://wa.me/${cleanedMobile}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
    setShowWhatsAppModal(false);
  };

  const formatAdminDate = (dateString) => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

  const getRangeDates = () => {
    const s = startDate || adminStartDate;
    const e = endDate || adminEndDate;
    return {
      sd: s ? formatAdminDate(s) : null,
      ed: e ? formatAdminDate(e) : null,
    };
  };

  const toggleAll = (checked) => {
    setOptions((prev) => {
      const updated = { ...prev };
      visibleOptions.forEach((key) => {
        if (key !== "size1" && key !== "size2" && key !== "size3")
          updated[key] = checked;
      });
      return updated;
    });
  };

  const toggleOne = (key) => setOptions((prev) => applyToggle(prev, key));

  const toggleShortMenuOne = (key) =>
    setShortMenuOptions((prev) => applyToggle(prev, key));

  const toggleAllShortMenu = (checked) =>
    setShortMenuOptions((prev) => {
      const updated = { ...prev };
      shortMenuVisibleOptions.forEach((key) => {
        if (key !== "size1" && key !== "size2" && key !== "size3") updated[key] = checked;
      });
      return updated;
    });

  const isShortMenuCheckAll =
    shortMenuVisibleOptions.length > 0 &&
    shortMenuVisibleOptions.every((key) => shortMenuOptions[key]);

  const isCheckAll =
    visibleOptions.length > 0 && visibleOptions.every((key) => options[key]);

  const showMenuCategoryDropdown =
    showItemDropdown && !showAgencyDropdown && !isAdminModuleReport;

  const visibleItems = showMenuCategoryDropdown
    ? items.filter((i) => selectedMenuCategories.includes(i.categoryId))
    : items;

  const handleMenuCategoryChange = (ids) => {
    setSelectedMenuCategories(ids);
    // select every item belonging to the chosen categories
    setSelectedItems(
      items.filter((i) => ids.includes(i.categoryId)).map((i) => i.id),
    );
  };

  const buildPayload = (opts, visible, overrides = {}) => {
    const pageSize = opts.size1?.enabled
      ? opts.size1.label
      : opts.size2?.enabled
        ? opts.size2.label
        : opts.size3?.enabled
          ? opts.size3.label
          : "";

    return {
      eventId: eventId || -1,
      customPackageId: customPackageId || 0,
      partyId: selectedParty || -1,
      eventFunctionId: Array.isArray(eventFunctionId)
        ? (eventFunctionId[0] ?? -1)
        : (eventFunctionId ?? -1),
      eventFunctionIds: Array.isArray(eventFunctionId)
        ? eventFunctionId.filter((id) => id !== -1)
        : [],
      adminTemplateModuleId: isAdminModuleReport
        ? (selectedTemplateId ?? mappingId)
        : (selectedTemplateId ?? 0),
      ...(showFunctionDropdown
        ? {
          [MULTI_FUNCTION_CONFIG_KEY]: 1,
          eventFunctionId: selectedFunctions[0] ?? -1,
          eventFunctionIds: selectedFunctions,
        }
        : {}),
      type: agencyType === "inside" ? "inside" : (reportType || null),
      userId,
      lang: selectedLanguage === "english" ? 0 : selectedLanguage === "hindi" ? 1 : 2,
      isCategoryImage: opts.categoryImage,
      isCategoryInstruction: opts.categoryInstruction,
      isCategorySlogan: opts.categorySlogan,
      isItemImage: opts.itemImage,
      isCombo: opts.isCombo,
      isItemInstruction: opts.itemInstruction,
      isItemSlogan: opts.itemSlogan,
      isCompanyDetails: opts.CompanyInfo,
      isCompanyLogo: opts.companyLogo,
      isPartyDetails: opts.partyDetails,
      isWithQty: opts.isWithQty,
      isDoc: visible.includes("isDoc") ? opts.isDoc : false,
      isExcel: visible.includes("isExcel") ? opts.isExcel : false,
      pageSize,
      isWithPrice: opts.isWithPrice,
      isShowExtraRate: opts.isShowExtraRate,
      isFunctionWise: opts.isFunctionWise,
      isContinuous: opts.isContinuous,
      isExtraCharges: opts.isExtraCharges,
      isTermsCond: opts.isTermsCond,
      isHalfPax: opts.isHalfPax,
      is3Column: opts.is3Column,
      isFunctionNextPage: opts.isFunctionNextPage,
      isShowFunctionNotes: opts.isShowFunctionNotes,
      isShowMultiFunction: opts.isShowMultiFunction,
      isAddDecoration: opts.isAddDecoration,
      isShowManagerDetails: opts.isShowManagerDetails,
      isShowPaxs: opts.isShowPaxs,
      isOnePage: opts.isOnePage,
      isShowEventRemarks: opts.isShowEventRemarks,
      showAdditional: opts.showAdditional,
      isAgencyNextPage: opts.isAgencyNextPage,
      isItemShow: opts.isItemShow,
      storeIssueWise: opts.storeIssueWise,
      isAddStoreIssue: opts.isAddStoreIssue,
      is5Column: opts.is5Column,
      isTermsConditionNextPage: opts.isTermsConditionNextPage,
      isContactNoVisible: opts.isContactNoVisible,
      isAddMenu: opts.isAddMenu,
      isAdvancePayment: opts.isAdvancePayment,
      withOutBg: opts.withOutBg,
      withVendor: opts.withVendor,
      isAllItemTogether: opts.isAllItemTogether,
      isShowFunctionImg: opts.isShowFunctionImg,
      isShowInstruction: opts.isShowInstruction,
      isShowRoomDetails: opts.isShowRoomDetails,
      isShowFunctionDetails: opts.isShowFunctionDetails,
      isShowBankDetails: opts.isShowBankDetails,
      isNotes: opts.isNotes,
      showAddOnLabel: opts.showAddOnLabel,
      showLastPage: 1,
      isSignatureVisible: opts.isSignatureVisible,
      isShowPackageLabel: opts.isShowPackageLabel,
      agencyId: selectedAgency,
      managerIds: selectedManager,
      itemId: selectedItems,
      rawMaterialCatIds: selectedCategory,
      ...(() => {
        const { sd, ed } = getRangeDates();
        return {
          ...(sd ? { startDate: sd } : {}),
          ...(ed ? { endDate: ed } : {}),
        };
      })(),
      ...(showStatusDropdown && { eventStatus: selectedStatus }),

      catFontId: catFontId || -1,
      itemFontId: itemFontId || -1,
      sloganFontId: sloganFontId || -1,
      catFontSize: catFontSize || -1,
      itemFontSize: itemFontSize || -1,
      sloganFontSize: sloganFontSize || -1,
      headingFontColor: normalizeColor(headingFontColor),
      descriptionFontColor: normalizeColor(descriptionFontColor),
      contentFontColor: normalizeColor(contentFontColor),
      leadAssignId: 0,
      priority: "",
      sorting: showSortingDropdown ? selectedSorting : "",
      sourceId: 0,
      statusId: 0,
      venueId: Array.isArray(venueId)
        ? (venueId.length > 0 ? venueId : "")
        : venueId != null && Number(venueId) !== -1 && venueId !== ""
          ? [Number(venueId)]
          : "",
      banquetHallId: Array.isArray(banquetHallId)
        ? (banquetHallId.length > 0 ? banquetHallId : "")
        : banquetHallId != null && Number(banquetHallId) !== -1 && banquetHallId !== ""
          ? [Number(banquetHallId)]
          : "",
      ...overrides,
    };
  };

  const submitReport = async (payload) => {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => formData.append(`${key}[]`, v));
      } else {
        formData.append(key, value === true ? "1" : value === false ? "0" : value);
      }
    });
    const { data } = await AddExclusiveReport(formData);
    return data;
  };

  const handleReport = async () => {
    if (isNamePlateTheme) {
      setShowNamePlateUI(true);
      return;
    }

    const payload = buildPayload(options, visibleOptions);
    if (showFunctionDropdown && selectedFunctions.length === 0) {
      errorMsgPopup("Please select at least one function");
      return;
    }
    if (!customPackageId && !payload.eventId) {
      errorMsgPopup("Missing required data");
      return;
    }
    if (!payload.adminTemplateModuleId) {
      errorMsgPopup("Missing required data");
      return;
    }

    // Short Menu payload (only when isAddShortMenu = 1)
    let shortMenuPayload = null;
    if (addShortMenu) {
      if (!shortMenuTemplate) {
        errorMsgPopup("Short Menu Report is still loading, please try again");
        return;
      }
      if (shortMenuHasItems && shortMenuSelectedItems.length === 0) {
        errorMsgPopup("Please select items for Short Menu Report");
        return;
      }
      shortMenuPayload = buildPayload(shortMenuOptions, shortMenuVisibleOptions, {
        adminTemplateModuleId: shortMenuTemplate.id,
        type: shortMenuTemplate.type,
        isDoc: false,   // short menu is always a PDF
        isExcel: false,
        agencyId: [],
        rawMaterialCatIds: [],
        itemId: shortMenuSelectedItems,
        isExtraCharges: options.isExtraCharges,
      });
    }

    setLoading(true);
    setReportProgress(0);
    setReportStep("Generating report...");
    progressCapRef.current = shortMenuPayload ? 45 : 90;
    try {
      const data = await submitReport(payload);
      if (shortMenuPayload) {
        setReportProgress((p) => Math.max(p, 50));
        progressCapRef.current = 85;
        setReportStep("Generating Short Menu Report...");
      } else {
        setReportStep("Finishing up...");
      }

      if (data?.success && data?.report_path) {
        const freshMainUrl = bustCache(data.report_path);
        successMsgPopup(data?.msg || "Report generated");

        const agencyContact =
          Array.isArray(data?.data) && data.data.length === 1 && data.data[0]?.contactNo
            ? data.data[0]
            : null;
        setAutoAgencyContact(agencyContact);

        const fileName = data.report_path.split("/").pop() || "";
        const isPdf = fileName.toLowerCase().endsWith(".pdf");
        const isFileDownload = (options.isDoc || options.isExcel) && !isPdf;

        if (isFileDownload) {
          try {
            const response = await fetch(data.report_path, { cache: "no-store" });
            const blob = await response.blob();
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = blobUrl;
            link.setAttribute(
              "download",
              fileName || (options.isExcel ? "report.xlsx" : "report.docx"),
            );
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(blobUrl);
          } catch {
            window.open(data.report_path, "_blank");
          }
        } else {
          if (!shortMenuPayload) setPdfUrl(freshMainUrl);
          setMainUrl(freshMainUrl);
          if (agencyContact?.contactNo) {
            await handleWhatsAppSend(
              `+91${agencyContact.contactNo.replace(/\D/g, "")}`,
              agencyContact.nameEnglish || "",
              freshMainUrl,
            );
          }
        }

        // ---- NEW: second API call for Short Menu Report ----
        if (shortMenuPayload) {
          try {
            const shortData = await submitReport(shortMenuPayload);

            if (shortData?.success && shortData?.report_path) {
              const freshShortUrl = bustCache(shortData.report_path);
              if (isFileDownload) {
                setShortMenuUrl(freshShortUrl);
                setPdfUrl(freshShortUrl);
              } else {
                try {
                  progressCapRef.current = 97;
                  setReportStep("Merging reports...");
                  const mergedUrl = await mergePdfs([freshMainUrl, freshShortUrl]);
                  setPdfUrl(mergedUrl);
                } catch (mergeErr) {
                  console.error("PDF merge failed", mergeErr);
                  setShortMenuUrl(freshShortUrl);
                  setPdfUrl(freshMainUrl);
                  errorMsgPopup("Could not combine the reports, showing them separately");
                }
              }
            } else {
              if (!isFileDownload) setPdfUrl(data.report_path);
              errorMsgPopup(shortData?.msg || "Failed to generate Short Menu Report");
            }
          } catch (err) {
            if (!isFileDownload) setPdfUrl(data.report_path);
            errorMsgPopup(
              err?.response?.data?.msg || "Failed to generate Short Menu Report",
            );
          }
        }
      } else {
        errorMsgPopup(data?.msg || "Failed to generate report");
      }
    } catch (err) {
      errorMsgPopup(err?.response?.data?.msg || "Something went wrong");
    } finally {
      setReportProgress(100);
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (isPrintingRef.current || document.hidden) return;
    if (pdfUrl?.startsWith("blob:")) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(null);
    setMainUrl(null);
    setReportProgress(0);
    setReportStep("");
    setShortMenuUrl(null);
    setShortMenuTemplate(null);
    setShortMenuSelectedItems([]);
    setShowNamePlateUI(false);
    setIsModalOpen(false);
    setSelectedAgency([]);
    setSelectedAgency([]);
    setSelectedManager([]);
    setSelectedItems([]);
    setStartDate(null);
    setEndDate(null);
    setSelectedStatus([]);
    setMenuCategories([]);
    setSelectedMenuCategories([]);
    setShowStatusDropdown(false);
    setcatFontId(null);
    setItemFontId(null);
    setSloganFontId(null);
    setcatFontSize(null);
    setItemFontSize(null);
    setSloganFontSize(null);
    setAutoAgencyContact(null);
    setWhatsAppSendMode("api");
  };

  // Direct Share: find a recipient automatically, no input asked
  const resolveDirectRecipient = () => {
    if (selectedAgency.length === 1) {
      const agency = agencies.find((a) => a.id === selectedAgency[0]);
      if (agency?.contactNo)
        return { mobile: agency.contactNo, name: agency.nameEnglish || "" };
    }
    if (autoAgencyContact?.contactNo)
      return { mobile: autoAgencyContact.contactNo, name: autoAgencyContact.nameEnglish || "" };
    const client = normalizeMobile(partyMobile);
    if (client.length === 10) return { mobile: client, name: eventName || "" };
    return null;
  };
  const handleWhatsAppShare = (mode) => {
    if (mode !== "web") return;

    // a blob: URL only opens in this browser tab, so share the real server URL
    const shareUrl = stripBust(pdfUrl?.startsWith("blob:") ? mainUrl : pdfUrl); if (!shareUrl) {
      errorMsgPopup("No report available to share");
      return;
    }

    const recipient = resolveDirectRecipient();
    const message = buildWaMessage({
      greeting: recipient?.name || eventName || "there",
      functionName,
      functionDateTime,
      venueName,
      pdfUrl: shareUrl,
    });

    const phone = recipient ? `91${normalizeMobile(recipient.mobile)}` : "";
    const waUrl =
      `https://web.whatsapp.com/send?` +
      (phone ? `phone=${phone}&` : "") +
      `text=${encodeURIComponent(message)}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const handleWhatsAppConfirm = async ({ method, name, mobile }) => {
    if (method === "details") {
      await handleWhatsAppSend(mobile, name);   // calls WhatsAppPdf API
      return;
    }
    const r = resolveDirectRecipient();
    if (!r) {
      errorMsgPopup("No saved WhatsApp number found. Please use 'Share with Details'.");
      return;
    }
    await handleWhatsAppSend(`+91${String(r.mobile).replace(/\D/g, "")}`, r.name);
  };

  const handleWhatsAppSend = async (mobile, recipientName, urlOverride) => {
    const shareUrl = stripBust(
      urlOverride || (pdfUrl?.startsWith("blob:") ? mainUrl : pdfUrl),
    );
    const greeting = recipientName || eventName || "there";
    const message = buildWaMessage({
      greeting,
      functionName,
      functionDateTime,
      venueName,
      pdfUrl,
    });

    try {
      const { companyMobileNo, companyName } = getCompanyAuthInfo();
      const cleanedMobile = mobile.replace(/\D/g, "");
      const res = await WhatsAppPdf({
        companyMobileNo,
        companyName,
        mobileNo: cleanedMobile,
        moduleName: "Menu Report",
        partyName: recipientName || "",
        url: shareUrl, userId: Number(userId) || 0,
      });

      if (res?.data?.success) {
        successMsgPopup("Report sent successfully!");
      } else {
        errorMsgPopup(res?.data?.msg || "Failed to send report");
      }
    } catch (err) {
      console.error("WhatsAppPdf notify failed:", err);
      errorMsgPopup(err?.response?.data?.msg || "Failed to send report");
    }

    setShowWhatsAppModal(false);
  };

  const Toggle = ({ checked, onChange, disabled }) => (
    <button
      type="button"
      onClick={disabled ? undefined : onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? "bg-blue-600" : "bg-gray-300"
        } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? "translate-x-5" : "translate-x-1"
          }`}
      />
    </button>
  );

  return (
    <>
      <WhatsAppShareModal
        isOpen={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
        onShare={handleWhatsAppConfirm}
        defaultName={eventName}
        defaultMobile={partyMobile}
        directHint={
          resolveDirectRecipient()
            ? ""
            : "No saved number found, please use 'Share with Details'."
        }
      />
      <CustomModal
        open={isModalOpen}
        title={selectedTemplateName || "Report"}
        onClose={handleClose}
        width={900}
        maskClosable={false}
        keyboard={false}
        footer={
          pdfUrl ? (
            <div className="flex justify-end gap-2">
              <button
                onClick={handleClose}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition"
              >
                Close
              </button>

              {pdfUrl && !pdfUrl.toLowerCase().endsWith(".docx") && !pdfUrl.toLowerCase().endsWith(".xlsx") && (
                <>
                  {candirectsharewhatapp && (
                    <button
                      onClick={() => setShowWhatsAppModal(true)}
                      className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
                    >
                      Share on WhatsApp
                    </button>
                  )}
                  <button
                    onClick={() => handleWhatsAppShare("web")}
                    className="px-4 py-2 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition"
                    title="Opens web.whatsapp.com with the message pre-filled — you send it manually"
                  >
                    Web WhatsApp
                  </button>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={handleReport}
              disabled={loading}
              className={`px-6 py-2 text-white rounded transition ${loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-[#005BA8] hover:bg-[#004a8d]"
                }`}
            >
              {loading ? `Generating... ${Math.round(reportProgress)}%` : "Generate Report"}
            </button>
          )
        }
      >
        {showNamePlateUI ? (
          <NamePlateReport onClose={() => setShowNamePlateUI(false)} />
        ) : !pdfUrl ? (
          loading ? (
            <PercentLoader percent={reportProgress} label={reportStep} />
          ) : (
            <div className="space-y-6">
              <div>
                <label className="block font-medium mb-2 text-gray-700">
                  Select Language
                </label>
                <div className="flex border rounded-lg overflow-hidden shadow-sm">
                  {languageOptions.map((lang) => (
                    <button
                      key={lang.value}
                      onClick={() => setSelectedLanguage(lang.value)}
                      className={`flex-1 py-2.5 font-medium transition ${selectedLanguage === lang.value
                        ? "bg-[#005BA8] text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
                {/* <div className="flex border rounded-lg overflow-hidden shadow-sm">
                {["english", "hindi", "gujarati"].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setSelectedLanguage(lang)}
                    className={`flex-1 py-2.5 font-medium transition ${selectedLanguage === lang ? "bg-[#005BA8] text-white" : "bg-white text-gray-700 hover:bg-gray-50"}`}
                  >
                    {lang.charAt(0).toUpperCase() + lang.slice(1)}
                  </button>
                ))}
              </div> */}
              </div>


              {(exclusive === true || moduleType === "Decoration Theme") && (

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">
                      Category Font Family
                    </label>
                    <Select
                      className="w-full"
                      value={catFontId ?? undefined}
                      onChange={(val) => setcatFontId(val)}
                      options={[
                        { value: -1, label: "Default" },
                        ...fonts.map((f) => ({ value: f.fontId, label: f.fontName })),
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">
                      Item Font Family
                    </label>
                    <Select
                      className="w-full"
                      value={itemFontId ?? undefined}
                      onChange={(val) => setItemFontId(val)}
                      options={[
                        { value: -1, label: "Default" },
                        ...fonts.map((f) => ({ value: f.fontId, label: f.fontName })),
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">
                      Slogan Font Family
                    </label>
                    <Select
                      className="w-full"
                      value={sloganFontId ?? undefined}
                      onChange={(val) => setSloganFontId(val)}
                      options={[
                        { value: -1, label: "Default" },
                        ...fonts.map((f) => ({ value: f.fontId, label: f.fontName })),
                      ]}
                    />
                  </div>
                </div>
              )}

              {(exclusive === true ||
                moduleType === "Decoration Theme" ||
                (moduleType === "Back Office Theme" && mappingType === "Type 12")) && (
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block font-medium mb-2 text-gray-700">Category Font Size</label>
                      <Select
                        className="w-full"
                        value={catFontSize ?? -1}
                        onChange={(val) => setcatFontSize(val)}
                        options={[
                          { value: -1, label: "Default" },
                          { value: 9, label: "9" }, { value: 10, label: "10" },
                          { value: 11, label: "11" }, { value: 12, label: "12" },
                          { value: 14, label: "14" }, { value: 16, label: "16" },
                          { value: 18, label: "18" }, { value: 20, label: "20" },
                          { value: 22, label: "22" }, { value: 23, label: "23" },
                          { value: 24, label: "24" }, { value: 26, label: "26" },
                        ]}
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-2 text-gray-700">Item Font Size</label>
                      <Select
                        className="w-full"
                        value={itemFontSize ?? -1}
                        onChange={(val) => setItemFontSize(val)}
                        options={[
                          { value: -1, label: "Default" },
                          { value: 9, label: "9" }, { value: 10, label: "10" },
                          { value: 11, label: "11" }, { value: 12, label: "12" },
                          { value: 14, label: "14" }, { value: 16, label: "16" },
                          { value: 18, label: "18" }, { value: 20, label: "20" },
                          { value: 22, label: "22" }, { value: 23, label: "23" },
                          { value: 24, label: "24" }, { value: 26, label: "26" },
                        ]}
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-2 text-gray-700">Slogan Font Size</label>
                      <Select
                        className="w-full"
                        value={sloganFontSize ?? -1}
                        onChange={(val) => setSloganFontSize(val)}
                        options={[
                          { value: -1, label: "Default" },
                          { value: 9, label: "9" }, { value: 10, label: "10" },
                          { value: 11, label: "11" }, { value: 12, label: "12" },
                          { value: 14, label: "14" }, { value: 16, label: "16" },
                          { value: 18, label: "18" }, { value: 20, label: "20" },
                          { value: 22, label: "22" }, { value: 23, label: "23" },
                          { value: 24, label: "24" }, { value: 26, label: "26" },
                        ]}
                      />
                    </div>
                  </div>

                )}
              {exclusive === true && showFontColors && (
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">Heading Color</label>
                    <ColorPicker
                      value={headingFontColor ?? DEFAULT_FONT_COLOR}
                      onChange={(c) => setHeadingFontColor(toRgbaString(c))}
                      showText
                      allowClear={false}
                      getPopupContainer={() => document.body}
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">Description Color</label>
                    <ColorPicker
                      value={descriptionFontColor ?? DEFAULT_FONT_COLOR}
                      onChange={(c) => setDescriptionFontColor(toRgbaString(c))}
                      showText
                      allowClear={false}
                      getPopupContainer={() => document.body}
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2 text-gray-700">Content Color</label>
                    <ColorPicker
                      value={contentFontColor ?? DEFAULT_FONT_COLOR}
                      onChange={(c) => setContentFontColor(toRgbaString(c))}
                      showText
                      allowClear={false}
                      getPopupContainer={() => document.body}
                    />
                  </div>
                </div>
              )}
              {!isAdminModuleReport && (isDateStatus === 1) && (
                <div className="p-5 rounded-xl border-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={startDate || ""}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={endDate || ""}
                        onChange={(e) => setEndDate(e.target.value)}
                        min={startDate || undefined}
                        disabled={!startDate}
                        className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white disabled:bg-gray-100 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>
              )}
              {showSortingDropdown && (
                <div className="p-5 rounded-xl border-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        Sorting
                      </label>
                      <Select
                        value={selectedSorting}
                        onChange={setSelectedSorting}
                        placeholder="Select sorting..."
                        className="w-full"
                        size="large"
                        options={[
                          { value: "Ascending", label: "A-Z" },
                          { value: "Descending", label: "Z-A" },
                          { value: "Normal", label: "Normal" },
                        ]}
                        getPopupContainer={() => document.body}
                        dropdownStyle={{ zIndex: 10000 }}
                      />
                    </div>
                  </div>
                </div>
              )}
              {showFunctionDropdown && !isAdminModuleReport && (
                <div className="p-5 rounded-xl border-2">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                        <AppstoreOutlined className="mr-1" />
                        Functions <span className="text-red-500">*</span>
                      </label>
                      <Select
                        mode="multiple"
                        value={selectedFunctions}
                        onChange={setSelectedFunctions}
                        placeholder="Select functions..."
                        className="w-full"
                        size="large"
                        loading={loadingFunctions}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                        }
                        options={functionOptions}
                        getPopupContainer={() => document.body}
                        dropdownStyle={{ zIndex: 10000 }}
                        maxTagCount="responsive"
                        allowClear
                      />
                    </div>
                  </div>
                </div>
              )}

              {!isAdminModuleReport &&
                (
                  showAgencyDropdown ||
                  showItemDropdown ||
                  showCategoryDropdown) && (
                  <div className="p-5 rounded-xl border-2">
                    <div className="grid grid-cols-2 gap-4">
                      {showAgencyDropdown && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <TeamOutlined className="mr-1" />
                            Agency
                          </label>
                          <Select
                            mode="multiple"
                            value={selectedAgency}
                            onChange={setSelectedAgency}
                            placeholder="Select agencies..."
                            className="w-full"
                            size="large"
                            loading={loadingFilters}
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                            }
                            options={agencies.map((a) => ({ value: a.id, label: a.nameEnglish }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                          />
                        </div>
                      )}
                      {showMenuCategoryDropdown && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <AppstoreOutlined className="mr-1" />
                            Menu Category
                          </label>
                          <Select
                            mode="multiple"
                            value={selectedMenuCategories}
                            onChange={handleMenuCategoryChange}
                            placeholder="Select categories..."
                            className="w-full"
                            size="large"
                            loading={loadingFilters}
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                            }
                            options={menuCategories.map((c) => ({ value: c.id, label: c.name }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                          />
                        </div>
                      )}
                      {showItemDropdown && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <AppstoreOutlined className="mr-1" />
                            Items <span className="text-red-500">*</span>
                          </label>
                          <Select
                            mode="multiple"
                            value={selectedItems}
                            onChange={setSelectedItems}
                            placeholder="Select items..."
                            className="w-full"
                            size="large"
                            loading={loadingFilters}
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                            }
                            options={visibleItems.map((i) => ({ value: i.id, label: i.nameEnglish }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                            disabled={showAgencyDropdown && selectedAgency.length === 0}
                          />
                        </div>
                      )}
                      {showCategoryDropdown && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <AppstoreOutlined className="mr-1" />
                            Category
                          </label>
                          <Select
                            mode="multiple"
                            value={selectedCategory}
                            onChange={setSelectedCategory}
                            placeholder="Select items..."
                            className="w-full"
                            size="large"
                            loading={loadingFilters}
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            options={category.map((i) => ({
                              value: i.id,
                              label: i.nameEnglish,
                            }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                            disabled={setSelectedCategory.length === 0}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

              {!isAdminModuleReport &&
                isManager &&
                !(
                  isDateStatus === 1 ||
                  showAgencyDropdown ||
                  showItemDropdown ||
                  showCategoryDropdown
                ) && (
                  <div className="p-5 rounded-xl border-2">
                    <div className="grid grid-cols-2 gap-4">
                      {isManager && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <TeamOutlined className="mr-1" />
                            Manager
                          </label>
                          <Select
                            mode="multiple"
                            value={selectedManager}
                            onChange={setSelectedManager}
                            placeholder="Select manager..."
                            className="w-full"
                            size="large"
                            loading={loadingFilters}
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "")
                                .toLowerCase()
                                .includes(input.toLowerCase())
                            }
                            options={manager.map((a) => ({
                              value: a.id,
                              label: a.firstName,
                            }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

              {showStatusDropdown && (
                <div className="grid grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                      Status
                    </label>
                    <Select
                      mode="multiple"
                      value={selectedStatus}
                      onChange={setSelectedStatus}
                      placeholder="Select status..."
                      className="w-full"
                      size="large"
                      options={[
                        { value: 0, label: "Inquiry" },
                        { value: 3, label: "Tentative" },
                        { value: 1, label: "Confirm" },
                        { value: 2, label: "Cancel" },
                      ]}
                      allowClear
                      maxTagCount="responsive"
                      getPopupContainer={(trigger) => trigger.parentNode}
                      dropdownStyle={{ zIndex: 9999 }}
                    />
                  </div>
                </div>
              )}

              {!isNamePlateTheme && (
                <>
                  <div className="flex justify-between items-center border-b pb-3 mb-3">
                    <span className="font-semibold text-gray-700">
                      Check All Options
                    </span>
                    <Toggle
                      checked={isCheckAll}
                      onChange={() => toggleAll(!isCheckAll)}
                    />
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {visibleOptions.map((key) => (
                      <div
                        key={key}
                        className="flex justify-between items-center py-2 px-3 rounded-lg hover:bg-gray-50 transition"
                      >
                        <span className="capitalize text-gray-700">
                          {key === "size1" || key === "size2" || key === "size3"
                            ? `Size ${options[key]?.label}`
                            : optionDisplayLabels[key] ||
                            key.replace(/([A-Z])/g, " $1")}
                        </span>
                        <Toggle
                          checked={
                            key === "size1" || key === "size2" || key === "size3"
                              ? options[key]?.enabled
                              : options[key]
                          }
                          disabled={key === "showLastPage" && exclusive}
                          onChange={() => toggleOne(key)}
                        />
                      </div>
                    ))}
                  </div>
                </>

              )}


              {!isNamePlateTheme && addShortMenu && (
                <div className="p-5 rounded-xl border-2 space-y-4">
                  <h3 className="font-semibold text-gray-800">Short Menu Report Configuration</h3>

                  {!shortMenuTemplate ? (
                    <p className="text-sm text-gray-500">Loading Short Menu configuration...</p>
                  ) : (
                    <>
                      {shortMenuHasItems && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                            <AppstoreOutlined className="mr-1" />
                            Items <span className="text-red-500">*</span>
                          </label>
                          <Select
                            mode="multiple"
                            value={shortMenuSelectedItems}
                            onChange={setShortMenuSelectedItems}
                            placeholder="Select items..."
                            className="w-full"
                            size="large"
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                              (option?.label ?? "").toLowerCase().includes(input.toLowerCase())
                            }
                            options={shortMenuItems.map((i) => ({ value: i.id, label: i.nameEnglish }))}
                            getPopupContainer={() => document.body}
                            dropdownStyle={{ zIndex: 10000 }}
                            maxTagCount="responsive"
                            allowClear
                          />
                        </div>
                      )}

                      <div className="flex justify-between items-center border-b pb-3">
                        <span className="font-semibold text-gray-700">Check All Options</span>
                        <Toggle
                          checked={isShortMenuCheckAll}
                          onChange={() => toggleAllShortMenu(!isShortMenuCheckAll)}
                        />
                      </div>

                      <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                        {shortMenuVisibleOptions.map((key) => (
                          <div
                            key={key}
                            className="flex justify-between items-center py-2 px-3 rounded-lg hover:bg-gray-50 transition"
                          >
                            <span className="capitalize text-gray-700">
                              {key === "size1" || key === "size2" || key === "size3"
                                ? `Size ${shortMenuOptions[key]?.label}`
                                : optionDisplayLabels[key] || key.replace(/([A-Z])/g, " $1")}
                            </span>
                            <Toggle
                              checked={
                                key === "size1" || key === "size2" || key === "size3"
                                  ? shortMenuOptions[key]?.enabled
                                  : shortMenuOptions[key]
                              }
                              onChange={() => toggleShortMenuOne(key)}
                            />
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )
        ) : (
          // <div style={{ height: "80vh" }}>
          //   <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
          //     <Viewer fileUrl={pdfUrl} plugins={[pdfPlugin]} />
          //   </Worker>
          // </div>

          /* <div className="flex flex-col items-center justify-center h-[300px] gap-5">
  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  </div>

  <div className="text-center">
    <p className="text-lg font-semibold text-gray-800">Report Generated Successfully!</p>
    <p className="text-sm text-gray-500 mt-1">Click below to open the PDF in a new tab</p>
  </div>

  <button
    onClick={() => window.open(pdfUrl, "_blank")}
    className="flex items-center gap-2 px-6 py-3 bg-[#005BA8] text-white rounded-xl hover:bg-[#004a8d] transition font-medium shadow"
  >
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
    </svg>
    Open PDF
  </button>
</div> */

          <>
            {mainUrl && shortMenuUrl && (
              <div className="flex gap-2 mb-3">
                {[
                  { label: selectedTemplateName || "Report", url: mainUrl },
                  { label: "Short Menu Report", url: shortMenuUrl },
                ].map((t) => (
                  <button
                    key={t.label}
                    onClick={() => setPdfUrl(t.url)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${pdfUrl === t.url
                      ? "bg-[#005BA8] text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            )}

            <div style={{ height: "75vh" }}>
              <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                <Viewer
                  key={pdfUrl}
                  fileUrl={pdfUrl}
                  plugins={[pdfPlugin]}
                  renderLoader={(percentages) => (
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="mt-4 text-gray-600 font-medium">
                        Loading PDF... {Math.round(percentages)}%
                      </p>
                    </div>
                  )}
                />
              </Worker>
            </div>
          </>
        )}
      </CustomModal>
    </>
  );
};

export default MenuReport;
