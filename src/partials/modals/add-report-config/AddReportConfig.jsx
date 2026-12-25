import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { CustomModal } from "../../../components/custom-modal/CustomModal";
import {
  GettemplatebyuserId,
  GetAllThemeType,
  AddReportConfiguration,
  GetReportConfigurationById,
} from "@/services/apiServices";

const defaultOptions = {
  advancepay: false,
  categoryImage: false,
  CompanyDetails: false,
  categoryInstruction: false,
  categorySlogan: false,
  isShowRemainingAmount: false,
  CompanyLogo: false,
  ItemImage: false,
  itemInstruction: false,
  itemSlogan: false,
  PartyDetails: false,
  WithQuantity: false,
  isDropDown: false,
  isWithPrice: false,
  isShowExtraRate: false,
  isFunctionWise: false,
  isSorting: false,
  isContinuous: false,
  size1: "",
  size2: "",
  isAgency: false,
  isItem: false,
  isItemColumn: false,
  isItemPage: false,
  isCombo: false,
  isRawMaterialCat: false,
  isStatus: false,
  isExtraCharges: false,
  isExcel: false,
  size3: "",
  isTermCondition: false,
  isDoc: false,
  isHalfPax: false,
  is3Column: false,
  isFunctionNextPage: false,
  isShowFunctionNotes: false,
  isShowMultiFunction: false,
  isAddDecoration: false,
  isAddShortMenu: false,
  isOnePage: false,
  isShowEventRemarks: false,
  isShowPaxs: false,
  isShowManagerDetails: false,
  showAdditional: false,
  isAgencyNextPage: false,
  isItemShow: false,
  isAdvancedPay: false,
  storeIssueWise: false,
  isAddStoreIssue: false,
  is5Column: false,
  isTermsConditionNextPage: false,
  isContactNoVisible: false,
  isSignatureVisible: false,
  isShowChequeAmount: false,
  isShowCashAmount: false,
  isShowPackageLabel: false,
  isAddMenu: false,
  isAdvancePayment: false,
  withOutBg: false,
  withVendor: false,
  isNotes: false,
  showLastPage: false,
  showAddOnLabel: false,
  isAllItemTogether: false,
  isShowRoomDetails: false,
  isShowFunctionDetails: false,
  isShowBankDetails: false,
  isShowFunctionImg: false,
  isShowInstruction: false,
  isSignature: false,
  isEndDate: false,
  isStartDate: false,
};

const optionLabels = {
  storeIssueWise: "Store Issue Wise",
  isShowChequeAmount: "Show Cheque Amount",
  isShowCashAmount: "Show Cash Amount",
  isAddStoreIssue: "Add Store Issue",
  is5Column: "is 5 Column",
  isTermsConditionNextPage: "Terms condition Next Page",
  advancepay: " Advance Pay",
  categoryImage: "Category Image",
  categorySlogan: "Category Slogan",
  CompanyDetails: "Company Details",
  categoryInstruction: "Category Instruction",
  CompanyLogo: "Company Logo",
  ItemImage: "Item Image",
  itemInstruction: "Item Instruction",
  itemSlogan: "Item Slogan",
  PartyDetails: "Party Details",
  WithQuantity: "With Quantity",
  isExcel: "Is Excel",
  size1: "Size1(A4)",
  size2: "Size2(A6)",
  size3: "Size3(A5)",
  isDropDown: "Is DropDown",
  isWithPrice: "Is With Price ",
  isFunctionWise: "Function Wise",
  isSorting: "sorting",
  isShowExtraRate: "Show Extra Rate",
  isContinuous: "Continuous",
  isAgency: "Is Agency",
  isItem: "Is Item",
  isItemColumn: "Is Item Column",
  isItemPage: "Is Item Page",
  isCombo: "Is Combo",
  isRawMaterialCat: "Is Rawmaterial Category",
  isStatus: "Is Status",
  isExtraCharges: "Is Extra Charges",
  isTermCondition: "Is Term Condition",
  isDoc: "Is Doc",
  isHalfPax: "Is Half Pax",
  is3Column: "IS 3 Column",
  isFunctionNextPage: "Is Function Next Page",
  isShowFunctionNotes: "Is Show Function Notes",
  isShowMultiFunction: "Is Show Multi Function",
  isAddDecoration: "is Add Decoration",
  isShowManagerDetails: "is Show Manager Details",
  isShowPaxs: "is Show Pax",
  isOnePage: "is One Page",
  isShowEventRemarks: "is Show Event Remarks",
  showAdditional: " Show Additional",
  isAgencyNextPage: "is Agency Next Page",
  isItemShow: "Item show",
  isAdvancedPay: "is Advanced Pay",
  isContactNoVisible: "Is Contact No Visible",
  isSignatureVisible: "is Signature Visible",
  isShowPackageLabel: "is Show Package Label",
  isAddMenu: "is Add Menu",
  isAdvancePayment: "is Advance Payment",
  isNotes: "is Notes",
  showLastPage: "is Show Last Page ",
  showAddOnLabel: "is Show Add On Label",
  withOutBg: "With Out Background",
  withVendor: "With Vendor",
  isAllItemTogether: "Is All Item Together",
  isShowRoomDetails: " Show Room Details",
  isShowFunctionDetails: "Show Function Details",
  isShowBankDetails: "Show Bank Details",
  isShowFunctionImg: "is Show function Img",
  isShowInstruction: " show instruction",
  isSignature: "Is signature",
  isEndDate: "Is End Date",
  isStartDate: "Is start Date",
  isAddShortMenu: "Is Add Short Menu Report",
  isShowRemainingAmount: "show remining amount",
};

const AddReportConfig = ({
  isModalOpen,
  setIsModalOpen,
  editId = null,
  onSave,
}) => {
  const [templateId, setTemplateId] = useState("");
  const [templateModuleId, setTemplateModuleId] = useState("");
  const [templateOptions, setTemplateOptions] = useState([]);
  const [moduleOptions, setModuleOptions] = useState([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [options, setOptions] = useState(defaultOptions);
  const [labourType, setLabourType] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    if (!isModalOpen) {
      setTemplateId("");
      setTemplateModuleId("");
      setTemplateOptions([]);
      setModuleOptions([]);
      setOptions(defaultOptions);
      setLabourType("");
      setSearchTerm("");
    }
  }, [isModalOpen]);

  useEffect(() => {
    if (!isModalOpen) return;

    const fetchTemplates = async () => {
      setIsLoadingTemplates(true);
      try {
        const res = await GettemplatebyuserId();
        if (res?.data?.success) {
          setTemplateOptions(
            res.data.data.map((t) => ({
              id: t.id,
              name: t.nameEnglish || t.templateName || t.title,
            })),
          );
        }
      } catch {
        Swal.fire("Warning", "Unable to load templates", "warning");
      } finally {
        setIsLoadingTemplates(false);
      }
    };
    fetchTemplates();
  }, [isModalOpen]);

  useEffect(() => {
    if (!templateId) return;

    const fetchModules = async () => {
      setIsLoadingModules(true);
      try {
        const res = await GetAllThemeType(templateId);
        if (res?.data?.success) {
          setModuleOptions(
            res.data.data.map((m) => ({
              id: m.id,
              name: m.nameEnglish || m.name || m.moduleName,
            })),
          );
        } else {
          setModuleOptions([]);
        }
      } catch {
        Swal.fire("Error", "Unable to load modules", "error");
        setModuleOptions([]);
      } finally {
        setIsLoadingModules(false);
      }
    };
    fetchModules();
  }, [templateId]);

  useEffect(() => {
    if (!editId || !isModalOpen) return;

    const fetchData = async () => {
      try {
        const res = await GetReportConfigurationById(editId);

        if (res?.data?.success) {
          const data = res.data.data;

          setLabourType(data?.type || "");

          setTemplateId(data.templateModuleId);
          setTemplateModuleId(data.templateMappingId || "");

          setOptions({
            advancepay: !!data.isAdvancedPay,
            categoryImage: !!data.isCategoryImage,
            CompanyDetails: !!data.isCompanyDetails,
            categorySlogan: !!data.isCategorySlogan,
            isShowRemainingAmount: !!data.isShowRemainingAmount,
            CompanyLogo: !!data.isCompanyLogo,
            categoryInstruction: !!data.isCategoryInstruction,
            ItemImage: !!data.isItemImage,
            itemInstruction: !!data.isItemInstruction,
            itemSlogan: !!data.isItemSlogan,
            PartyDetails: !!data.isPartyDetails,
            WithQuantity: !!data.isWithQty,
            isFunctionWise: !!data.isFunctionWise,
            isSorting: !!data.isSorting,
            isContinuous: !!data.isContinuous,
            size1: data.size1 || "",
            size2: data.size2 || "",
            size3: data.size3 || "",
            isDropDown: !!data.isDropDown,
            isWithPrice: !!data.isWithPrice,
            isShowExtraRate: !!data.isShowExtraRate,
            isAgency: !!data.isAgency,
            isItem: !!data.isItem,
            isItemColumn: !!data.isItemColumn,
            isItemPage: !!data.isItemPage,
            isCombo: !!data.isCombo,
            isRawMaterialCat: !!data.isRawMaterialCat,
            isExtraCharges: !!data.isExtraCharges,
            isExcel: !!data.isExcel,
            isStatus: !!data.isStatus,
            isTermCondition: !!data.isTermCondition,
            isDoc: !!data.isDoc,
            isHalfPax: !!data.isHalfPax,
            is3Column: !!data.is3Column,
            isFunctionNextPage: !!data.isFunctionNextPage,
            isShowFunctionNotes: !!data.isShowFunctionNotes,
            isShowMultiFunction: !!data.isShowMultiFunction,
            isAddDecoration: !!data.isAddDecoration,
            isShowPaxs: !!data.isShowPaxs,
            isShowManagerDetails: !!data.isShowManagerDetails,
            isAddShortMenu: !!data.isAddShortMenu,
            isOnePage: !!data.isOnePage,
            isShowEventRemarks: !!data.isShowEventRemarks,
            showAdditional: !!data.showAdditional,
            isAgencyNextPage: !!data.isAgencyNextPage,
            isItemShow: !!data.isItemShow,
            storeIssueWise: !!data.storeIssueWise,
            isShowChequeAmount: !!data.isShowChequeAmount,
            isShowCashAmount: !!data.isShowCashAmount,
            isAddStoreIssue: !!data.isAddStoreIssue,
            is5Column: !!data.is5Column,
            isTermsConditionNextPage: !!data.isTermsConditionNextPage,
            isContactNoVisible: !!data.isContactNoVisible,
            isSignatureVisible: !!data.isSignatureVisible,
            isShowPackageLabel: !!data.isShowPackageLabel,
            isAddMenu: !!data.isAddMenu,
            isAdvancePayment: !!data.isAdvancePayment,
            isNotes: !!data.isNotes,
            showLastPage: !!data.showLastPage,
            showAddOnLabel: !!data.showAddOnLabel,
            withOutBg: !!data.withOutBg,
            withVendor: !!data.withVendor,
            isAllItemTogether: !!data.isAllItemTogether,
            isShowRoomDetails: !!data.isShowRoomDetails,
            isShowFunctionDetails: !!data.isShowFunctionDetails,
            isShowBankDetails: !!data.isShowBankDetails,
            isShowFunctionImg: !!data.isShowFunctionImg,
            isShowInstruction: !!data.isShowInstruction,
            isSignature: !!data.isSignature,
            isStartDate: !!data.isStartDate,
            isEndDate: !!data.isEndDate,
          });
        }
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, [editId, isModalOpen]);

  const optionKeys = Object.keys(options);
  const filteredKeys = optionKeys.filter((key) =>
    (optionLabels[key] || key)
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase()),
  );

  const isCheckAll = optionKeys.every((key) => options[key]);
  const toggleAll = (checked) => {
    const updated = {};
    optionKeys.forEach((key) => {
      if (key === "size1") updated.size1 = checked ? "A4" : "";
      else if (key === "size2") updated.size2 = checked ? "A6" : "";
      else if (key === "size3") updated.size3 = checked ? "A5" : "";
      else updated[key] = checked;
    });
    setOptions(updated);
  };
  const toggleOne = (key) => {
    setOptions((prev) => {
      if (key === "size1") {
        const newSize1Value = prev.size1 === "A4" ? "" : "A4";
        return {
          ...prev,
          size1: newSize1Value,
        };
      }
      if (key === "size2") {
        const newSize2Value = prev.size2 === "A6" ? "" : "A6";
        return {
          ...prev,
          size2: newSize2Value,
        };
      }
      if (key === "size3") {
        const newSize3Value = prev.size3 === "A5" ? "" : "A5";
        return {
          ...prev,
          size3: newSize3Value,
        };
      }
      return {
        ...prev,
        [key]: !prev[key],
      };
    });
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${checked ? "bg-blue-600" : "bg-gray-300"
        }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white transition ${checked ? "translate-x-5" : "translate-x-1"
          }`}
      />
    </button>
  );

  const booleanToNumber = (val) => (val ? 1 : 0);

  const handleSave = async () => {
    if (!templateId) {
      Swal.fire("Required", "Please select Template Name", "warning");
      return;
    }

    setIsSaving(true); // 🔹 start loading

    const payload = {
      id: editId || -1,
      type: labourType,
      templateModuleId: Number(templateId),
      templateMappingId: templateModuleId ? Number(templateModuleId) : 0,
      isAdvancedPay: booleanToNumber(options.advancepay),
      isCategoryImage: booleanToNumber(options.categoryImage),
      isCategoryInstruction: booleanToNumber(options.categoryInstruction),
      isCategorySlogan: booleanToNumber(options.categorySlogan),
      isCompanyDetails: booleanToNumber(options.CompanyDetails),
      isCompanyLogo: booleanToNumber(options.CompanyLogo),
      isItemImage: booleanToNumber(options.ItemImage),
      isItemInstruction: booleanToNumber(options.itemInstruction),
      isItemSlogan: booleanToNumber(options.itemSlogan),
      isPartyDetails: booleanToNumber(options.PartyDetails),
      isWithQty: booleanToNumber(options.WithQuantity),
      isFunctionWise: booleanToNumber(options.isFunctionWise),
      isSorting: booleanToNumber(options.isSorting),
      isShowExtraRate: booleanToNumber(options.isShowExtraRate),
      isContinuous: booleanToNumber(options.isContinuous),
      isDropDown: booleanToNumber(options.isDropDown),
      isWithPrice: booleanToNumber(options.isWithPrice),
      isAgency: booleanToNumber(options.isAgency),
      isItem: booleanToNumber(options.isItem),
      isItemColumn: booleanToNumber(options.isItemColumn),
      isItemPage: booleanToNumber(options.isItemPage),
      size1: options.size1,
      size2: options.size2,
      size3: options.size3,
      isCombo: booleanToNumber(options.isCombo),
      isRawMaterialCat: booleanToNumber(options.isRawMaterialCat),
      isStatus: booleanToNumber(options.isStatus),
      isExtraCharges: booleanToNumber(options.isExtraCharges),
      isExcel: booleanToNumber(options.isExcel),
      isTermsCond: booleanToNumber(options.isTermCondition),
      isDoc: booleanToNumber(options.isDoc),
      isHalfPax: booleanToNumber(options.isHalfPax),
      is3Column: booleanToNumber(options.is3Column),
      isFunctionNextPage: booleanToNumber(options.isFunctionNextPage),
      isShowFunctionNotes: booleanToNumber(options.isShowFunctionNotes),
      isShowMultiFunction: booleanToNumber(options.isShowMultiFunction),
      isAddDecoration: booleanToNumber(options.isAddDecoration),
      isShowManagerDetails: booleanToNumber(options.isShowManagerDetails),
      isShowPaxs: booleanToNumber(options.isShowPaxs),
      isAddShortMenu: booleanToNumber(options.isAddShortMenu),
      isOnePage: booleanToNumber(options.isOnePage),
      isShowEventRemarks: booleanToNumber(options.isShowEventRemarks),
      showAdditional: booleanToNumber(options.showAdditional),
      isAgencyNextPage: booleanToNumber(options.isAgencyNextPage),
      isItemShow: booleanToNumber(options.isItemShow),
      storeIssueWise: booleanToNumber(options.storeIssueWise),
      isShowChequeAmount: booleanToNumber(options.isShowChequeAmount),
      isShowCashAmount: booleanToNumber(options.isShowCashAmount),
      isAddStoreIssue: booleanToNumber(options.isAddStoreIssue),
      is5Column: booleanToNumber(options.is5Column),
      isTermsConditionNextPage: booleanToNumber(options.isTermsConditionNextPage),
      isContactNoVisible: booleanToNumber(options.isContactNoVisible),
      isSignatureVisible: booleanToNumber(options.isSignatureVisible),
      isShowPackageLabel: booleanToNumber(options.isShowPackageLabel),
      isAddmenu: booleanToNumber(options.isAddMenu),
      isAdvancePayment: booleanToNumber(options.isAdvancePayment),
      isNotes: booleanToNumber(options.isNotes),
      showLastPage: booleanToNumber(options.showLastPage),
      showAddOnLabel: booleanToNumber(options.showAddOnLabel),
      withOutBg: booleanToNumber(options.withOutBg),
      withVendor: booleanToNumber(options.withVendor),
      isAllItemTogether: booleanToNumber(options.isAllItemTogether),
      isShowRoomDetails: booleanToNumber(options.isShowRoomDetails),
      isShowFunctionDetails: booleanToNumber(options.isShowFunctionDetails),
      isShowBankDetails: booleanToNumber(options.isShowBankDetails),
      isShowFunctionImg: booleanToNumber(options.isShowFunctionImg),
      isShowInstruction: booleanToNumber(options.isShowInstruction),
      isSignature: booleanToNumber(options.isSignature),
      isStartDate: booleanToNumber(options.isStartDate),
      isEndDate: booleanToNumber(options.isEndDate),
    };

    try {
      const res = await AddReportConfiguration(payload);

      // 🔹 check both possible response structures
      const success = res?.data?.success || res?.success;
      const messageText = res?.data?.message || res?.message || "";

      if (success) {
        Swal.fire(
          "Success",
          editId ? "Updated successfully" : "Saved successfully",
          "success",
        );

        if (onSave && typeof onSave === "function") onSave(); // refresh table
        setIsModalOpen(false);
      } else {
        Swal.fire("Failed", messageText || "Save failed", "error");
      }
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong", "error");
    } finally {
      setIsSaving(false); // 🔹 stop loading
    }
  };

  return (
    <CustomModal
      open={isModalOpen}
      title={editId ? "Edit Report Configuration" : "Add Report Configuration"}
      onClose={() => setIsModalOpen(false)}
      width={900}
      footer={
        <div className="flex justify-end gap-2">
          <button
            onClick={() => setIsModalOpen(false)}
            className="px-6 py-2 border rounded text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-[#005BA8] text-white rounded hover:bg-[#004a8f] disabled:opacity-60"
          >
            {isSaving ? "Saving..." : editId ? "Update" : "Save"}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium mb-1">
            Template Name <span className="text-red-500">*</span>
          </label>
          <select
            value={templateId}
            onChange={(e) => {
              setTemplateId(e.target.value);
              setTemplateModuleId("");
            }}
            className="w-full border rounded px-3 py-2"
            disabled={isLoadingTemplates}
          >
            <option value="">
              {isLoadingTemplates ? "Loading..." : "Select Template"}
            </option>
            {templateOptions.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Template Module
          </label>
          <select
            value={templateModuleId}
            onChange={(e) => setTemplateModuleId(e.target.value)}
            className="w-full border rounded px-3 py-2"
            disabled={!templateId || isLoadingModules}
          >
            <option value="">
              {!templateId
                ? "Select Template First"
                : isLoadingModules
                  ? "Loading..."
                  : "Select Module"}
            </option>
            {moduleOptions.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Vendor Type</label>
          <select
            value={labourType}
            onChange={(e) => setLabourType(e.target.value)}
            className="w-full border rounded px-3 py-2"
          >
            <option value="">Select Labour Type</option>
            <option value="outside">Outside</option>
            <option value="inside">Inside</option>
            <option value="chef">Chef</option>
            <option value="labor">Labour</option>
          </select>
        </div>
      </div>
      <div className="relative mb-3">
        <i className="ki-filled ki-magnifier absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search options..."
          className="w-full border rounded px-3 py-2 ps-9 text-sm focus:outline-none focus:border-[#005BA8]"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            aria-label="Clear search"
          >
            &times;
          </button>
        )}
      </div>
      <div className="flex justify-between border-b pb-3 mb-3">
        <span className="font-semibold">Check All</span>
        <Toggle checked={isCheckAll} onChange={() => toggleAll(!isCheckAll)} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredKeys.length === 0 && (
          <p className="col-span-full text-center text-sm text-gray-400 py-6">
            No options match "{searchTerm}"
          </p>
        )}
        {filteredKeys.map((key) => (
          <div
            key={key}
            className="flex justify-between items-center p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition"
          >
            <span className="text-sm font-medium text-gray-700">
              {optionLabels[key]}
            </span>
            <Toggle
              checked={
                key === "size1"
                  ? options.size1 === "A4"
                  : key === "size2"
                    ? options.size2 === "A6"
                    : key === "size3"
                      ? options.size3 === "A5"
                      : options[key]
              }
              onChange={() => toggleOne(key)}
            />
          </div>
        ))}
      </div>
    </CustomModal>
  );
};

export default AddReportConfig;
