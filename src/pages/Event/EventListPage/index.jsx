import { Fragment, useEffect, useState } from "react";
import { BadgeDollarSign, FileText, Receipt } from "lucide-react";
import { Tooltip, Input, Select, Tabs } from "antd";
import { Container } from "@/components/container";
import { Breadcrumbs } from "@/layouts/demo1/breadcrumbs/Breadcrumbs";
import { TableComponent } from "@/components/table/TableComponent";
import { columns, functionColumns } from "./constant";
import useStyle from "./style";
import { Link } from "react-router-dom";
import { underConstruction } from "@/underConstruction";
import {
  GetEventMaster,
  DeleteEventMaster,
  
} from "@/services/apiServices";
import { errorMsgPopup, successMsgPopup } from "../../../underConstruction";
import ViewEventDetail from "../../../partials/modals/view-event-detail/ViewEventDetail";
import MenuReport from "@/partials/modals/menu-report/MenuReport";
import Swal from "sweetalert2";
import { FormattedMessage, useIntl } from "react-intl";
import { useLanguage } from "@/i18n";
import { usePermission } from "../../../hooks/usePermission";
import { Spin } from "antd";

const { Option } = Select;
const { TabPane } = Tabs;

const EventListPage = () => {
  const [loading, setLoading] = useState(false);
  const permissions = usePermission("Event List");
  const invoicePermissions = usePermission("Invoice");
  const quotationPermissions = usePermission("Quotation");
  const classes = useStyle();
  const intl = useIntl();
  const { isRTL } = useLanguage();
  const [tableData, setTableData] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [viewEventModal, setViewEventModal] = useState(false);
  const [isMenuReport, setIsMenuReport] = useState(false);
  const [menuReportEventId, setMenuReportEventId] = useState(null);
  const [allTableData, setAllTableData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedFunction, setSelectedFunction] = useState("");
  const [clientOptions, setClientOptions] = useState([]);
  const [functionOptions, setFunctionOptions] = useState([]);
  const [currentLang, setCurrentLang] = useState("");
  const [activeView, setActiveView] = useState("event");
  const [functionTableData, setFunctionTableData] = useState([]);
  const [allFunctionData, setAllFunctionData] = useState([]);

  let Id = localStorage.getItem("userId");
    const authStorage = JSON.parse(localStorage.getItem("auth-storage") || "{}");
const isChildUser = authStorage?.state?.user?.ischilduser ?? false;

  const getCurrentLanguage = () => {
    const i18nConfig = localStorage.getItem("i18nConfig");
    if (i18nConfig) {
      try {
        const parsedConfig = JSON.parse(i18nConfig);
        return parsedConfig.code || "en";
      } catch (e) {
        return "en";
      }
    }
    return "en";
  };


  useEffect(() => {
    const lang = getCurrentLanguage();
    setCurrentLang(lang);
    FetchEvent();
  }, []);

  // Re-fetch when language changes
  useEffect(() => {
    const checkLanguageChange = setInterval(() => {
      const newLang = getCurrentLanguage();
      if (newLang !== currentLang) {
        setCurrentLang(newLang);
        FetchEvent();
      }
    }, 500); // Check every 500ms

    return () => clearInterval(checkLanguageChange);
  }, [currentLang]);

  

  const getLocalizedText = (obj, field) => {
  if (!obj) return "";
  const lang = getCurrentLanguage();

  switch (lang) {
    case "hi":
      return obj[`${field}Hindi`] || obj[`${field}English`] || "";
    case "gu":
    case "mr":
    case "ta":
    case "te":
    case "ml":
      return obj[`${field}Gujarati`] || obj[`${field}English`] || "";
    default:
      return obj[`${field}English`] || "";
  }
};

 const FetchEvent = async () => {
  setLoading(true);
  try {
    const res = await GetEventMaster(Id, isChildUser);
    const eventDetails = res?.data?.data?.["Event Details"] || [];

    // The API receives the current user and child-user flag, and returns only
    // the events that user may access. Do not apply a second client-side hall
    // filter here: an empty/unhydrated banquetRights list otherwise removes all
    // server-authorized events for child users.
    const formatted = eventDetails.slice().map((cust, index) => ({
      sr_no: index + 1,
      eventid: cust.id,
      event_id: cust.eventNo || "-",
      event_date:
        cust.eventStartDateTime.split(" ")[0] +
        " To " +
        cust.eventEndDateTime.split(" ")[0],
      location: cust.banquetHallId
        ? cust.banquetHallName || "-"
        : cust.venue?.nameEnglish || "-",
      customer: getLocalizedText(cust.party, "name"),
      event_type: getLocalizedText(cust.eventType, "name"),
      function_names: (cust.eventFunctions || []).map((fn) =>
        getLocalizedText(fn.function, "name")
      ).filter(Boolean),

      proforma_invoice: (
        <Tooltip className="cursor-pointer" title="Proforma Invoice">
          <div
            className="flex justify-center items-center w-full"
            onClick={underConstruction}
          >
            <FileText className="w-5 h-5 text-primary" />
          </div>
        </Tooltip>
      ),
      invoice: (
        <Link
          to={`/add-invoice/${cust.id}`}
          state={{ eventId: cust.id, eventTypeId: cust.eventType.id }}
        >
          <Tooltip className="cursor-pointer" title="Invoice">
            <div className="flex justify-center items-center w-full">
              <Receipt className="w-5 h-5 text-success" />
            </div>
          </Tooltip>
        </Link>
      ),
      quotation: (
        <Link to={`/quotation/${cust.id}`}>
          <Tooltip className="cursor-pointer" title="Quotation">
            <div className="flex justify-center items-center w-full">
              <BadgeDollarSign className="w-5 h-5 text-blue-600" />
            </div>
          </Tooltip>
        </Link>
      ),
    }));

    const functionRows = eventDetails.flatMap((cust) =>
      (cust.eventFunctions || []).map((fn) => {
        const splitDateTime = (value) => {
          if (!value) return { date: "-", time: "-" };
          const match = value.match(/^(.+?)\s+(\d{1,2}:\d{2}(?:\s*[AP]M)?)$/i);
          return match
            ? { date: match[1], time: match[2].trim() }
            : { date: value, time: "-" };
        };
        const start = splitDateTime(fn.functionStartDateTime);
        const end = splitDateTime(fn.functionEndDateTime);

        return {
          sr_no: 0,
          eventid: cust.id,
          event_id: cust.eventNo || "-",
          event_type: getLocalizedText(cust.eventType, "name"),
          customer: getLocalizedText(cust.party, "name"),
          location: cust.banquetHallId
            ? cust.banquetHallName || "-"
            : cust.venue?.nameEnglish || "-",
          function_name: getLocalizedText(fn.function, "name") || "-",
          function_date: end.date !== "-" && end.date !== start.date
            ? `${start.date} To ${end.date}`
            : start.date,
          function_time: end.time !== "-" && end.time !== start.time
            ? `${start.time} To ${end.time}`
            : start.time,
          pax: fn.pax || "-",
        };
      })
    ).map((row, index) => ({ ...row, sr_no: index + 1 }));

    setAllTableData(formatted);
    setTableData(formatted);
    setFunctionTableData(functionRows);
    setAllFunctionData(functionRows); // Keep a separate original function-wise dataset

    const uniqueClients = [...new Set(formatted.map((row) => row.customer).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b));
    setClientOptions(uniqueClients);

    const uniqueFunctions = [...new Set(formatted.flatMap((row) => row.function_names || []))]
      .sort((a, b) => a.localeCompare(b));
    setFunctionOptions(uniqueFunctions);
  } catch (error) {
    console.error("Error fetching events:", error);
  } finally {
    setLoading(false);
  }
};

  const applyFilters = ({ search = searchTerm, client = selectedClient, fn = selectedFunction } = {}) => {
    const value = search.trim().toUpperCase();

    const filteredEvents = allTableData.filter((row) => {
      const searchable = [row.event_id, row.customer, row.event_type, row.location, row.event_date, ...(row.function_names || [])]
        .join(" ").toUpperCase();
      return (!value || searchable.includes(value))
        && (!client || row.customer === client)
        && (!fn || (row.function_names || []).includes(fn));
    });

    const filteredFunctions = allFunctionData.filter((row) => {
      const searchable = [row.event_id, row.customer, row.event_type, row.location, row.function_name, row.function_date, row.function_time]
        .join(" ").toUpperCase();
      return (!value || searchable.includes(value))
        && (!client || row.customer === client)
        && (!fn || row.function_name === fn);
    });

    setTableData(filteredEvents.map((row, index) => ({ ...row, sr_no: index + 1 })));
    setFunctionTableData(filteredFunctions.map((row, index) => ({ ...row, sr_no: index + 1 })));
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    applyFilters({ search: value });
  };

  const handleClientChange = (client) => {
    setSelectedClient(client || "");
    setSelectedFunction("");

    const clientRows = client
      ? allTableData.filter((row) => row.customer === client)
      : allTableData;

    const clientFunctions = [...new Set(clientRows.flatMap((row) => row.function_names || []))]
      .sort((a, b) => a.localeCompare(b));
    setFunctionOptions(clientFunctions);

    applyFilters({ client: client || "", fn: "" });
  };

  const handleFunctionChange = (fn) => {
    setSelectedFunction(fn || "");
    applyFilters({ fn: fn || "" });
  };

  const DeleteEvent = (eventid) => {
    Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        DeleteEventMaster(eventid)
          .then((response) => {
            if (response && (response.success || response.status === 200)) {
              FetchEvent();
              Swal.fire({
                title: "Removed!",
                text: "Event has been removed successfully.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false,
              });
            } else {
              throw new Error(response?.message || "API call failed");
            }
          })
          .catch((error) => {
            error.data?.msg && errorMsgPopup(error.data.msg);
            console.error("Error deleting event:", error);
          });
      }
    });
  };

  const viewEvent = (eventId) => {
    setSelectedEventId(eventId);
    setViewEventModal(true);
  };

  const openMenuReport = (eventId) => {
    setMenuReportEventId(eventId);
    setIsMenuReport(true);
  };

  return (
    <Fragment>
      <Container>
        {/* Breadcrumbs */}
        <div className="gap-2 mb-3">
          <Breadcrumbs
            items={[
              {
                title: intl.formatMessage({
                  id: "USER.DASHBOARD.DASHBOARD_CALENDAR_HEADER_EVENT",
                  defaultMessage: "Events / Function",
                }),
              },
            ]}
          />
        </div>
        {/* filters */}
        <div className="filters flex flex-wrap items-center justify-between gap-2 mb-3">
          <div
            className={`flex flex-wrap items-center gap-2 ${classes.customStyle}`}
          >
            <Input
              allowClear
              prefix={<i className="ki-filled ki-magnifier text-primary"></i>}
              className="w-56"
              placeholder={intl.formatMessage({
                id: "COMMON.SEARCH",
                defaultMessage: "Search...",
              })}
              value={searchTerm}
              onChange={handleSearch}
            />

            <Select
              className="w-56"
              value={selectedClient || undefined}
              onChange={handleClientChange}
              placeholder="All Clients"
              allowClear
              showSearch
              optionFilterProp="label"
              options={clientOptions.map((client) => ({
                label: client,
                value: client,
              }))}
            />

            <Select
              className="w-56"
              value={selectedFunction || undefined}
              onChange={handleFunctionChange}
              placeholder="All Functions"
              allowClear
              showSearch
              optionFilterProp="label"
              options={functionOptions.map((fn) => ({
                label: fn,
                value: fn,
              }))}
            />

            {(selectedClient || selectedFunction || searchTerm) && (
              <button
                type="button"
                className="btn btn-light"
                onClick={() => {
                  setSelectedClient("");
                  setSelectedFunction("");
                  setSearchTerm("");
                  setFunctionOptions([
                    ...new Set(allTableData.flatMap((row) => row.function_names || [])),
                  ].sort((a, b) => a.localeCompare(b)));
                  setTableData(allTableData);
                  setFunctionTableData(allFunctionData);
                }}
              >
                <i className="ki-filled ki-cross"></i>
                Clear
              </button>
            )}
          </div>
          {permissions.add && (
            <div className="flex flex-wrap items-center gap-2">
              <Link to="/add-event">
                <button className="btn btn-primary" title="Add Event">
                  <i className="ki-filled ki-plus"></i>{" "}
                  <FormattedMessage
                    id="USER.DASHBOARD.DASHBOARD_CALENDAR_ADD_EVENT_BUTTON"
                    defaultMessage="Add Event"
                  />
                </button>
              </Link>
            </div>
          )}
        </div>

        <ViewEventDetail
          isModalOpen={viewEventModal}
          setIsModalOpen={setViewEventModal}
          eventId={selectedEventId}
        />
       {loading ? (
  <div className="card">
    <div className="card-body text-center py-8">
      <Spin size="large" />
      <p className="mt-2 text-gray-600">Loading...</p>
    </div>
  </div>
) : (
  <Tabs
    activeKey={activeView === "function" ? "2" : "1"}
    onChange={(key) => setActiveView(key === "2" ? "function" : "event")}
    className="mb-4"
  >
    <TabPane
      tab={intl.formatMessage({
        id: "USER.DASHBOARD.EVENTS_TAB_EVENT_WISE",
        defaultMessage: "Event-wise",
      })}
      key="1"
    >
      <TableComponent
        columns={columns(
          DeleteEvent,
          viewEvent,
          openMenuReport,
          permissions,
          invoicePermissions,
          quotationPermissions,
        )}
        data={tableData}
        paginationSize={10}
      />
    </TabPane>
    <TabPane
      tab={intl.formatMessage({
        id: "USER.DASHBOARD.EVENTS_TAB_FUNCTION_WISE",
        defaultMessage: "Function-wise",
      })}
      key="2"
    >
      <TableComponent
        columns={functionColumns(
          DeleteEvent,
          viewEvent,
          openMenuReport,
          permissions,
          invoicePermissions,
          quotationPermissions,
        )}
        data={functionTableData}
        paginationSize={10}
      />
    </TabPane>
  </Tabs>
)}
        <MenuReport
          isModalOpen={isMenuReport}
          setIsModalOpen={setIsMenuReport}
          eventId={menuReportEventId}
        />
      </Container>
    </Fragment>
  );
};

export default EventListPage;
