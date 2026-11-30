import React from "react";
import { ShieldAlert, ShieldCheck, ExternalLink, LogOut } from "lucide-react";
import { useAuthContext } from "@/auth";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/useAuthStore";

const CRM_RIGHTS_KEYS = [
  "Crm Dashboard",
  "Crm Add Lead",
  "Crm All Leads",
  "Crm Department",
  "Crm Event Type",
  "Crm Lead Sources",
  "Crm Lead Status",
  "Crm Report",
  "Crm User Master",
  "CrmLeads",
];

const NoAccess = () => {
  const { logout } = useAuthContext();
  const navigate = useNavigate();
  const rights = useAuthStore((s) => s.rights);
  const token = localStorage.getItem("userToken") || "";

  const hasCrmAccess = CRM_RIGHTS_KEYS.some((key) => {
    if (rights?.[key]?.view === true) return true;
    const lower = key.toLowerCase();
    const matched = Object.keys(rights || {}).find(
      (k) => k.trim().toLowerCase() === lower
    );
    return matched ? rights[matched]?.view === true : false;
  });

  const crmUrl = `https://crm.justcatering.in/sso?t=${encodeURIComponent(token)}`;

  const handleLogout = async () => {
    try {
      if (logout) {
        await logout();
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("userToken");
      localStorage.removeItem("userId");
      navigate("/auth/login", { replace: true });
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[65vh] w-full text-center px-4 py-12">
      {hasCrmAccess ? (
        <>
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-primary mb-5 shadow-sm">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            CRM Access Available
          </h1>

          <p className="text-gray-600 max-w-md mb-8 text-base">
            You don't have access to internal catering pages, but your CRM access
            is active. You can launch CRM from the sidebar or click the button below.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={crmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors shadow-sm cursor-pointer"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open CRM</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors shadow-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-red-100 text-red-600 mb-5 shadow-sm">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-3">No Access</h1>

          <p className="text-gray-600 max-w-md mb-8 text-base">
            You don't have access to any page. Please contact your admin.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary/90 transition-colors shadow-sm cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Log Out</span>
          </button>
        </>
      )}
    </div>
  );
};

export default NoAccess;
