import { superAdminMenuItems, allMenuItems } from "@/config/menu.config";
import { useAuthStore } from "@/store/useAuthStore";

export const getFreshAuthData = () => {
  try {
    const raw = localStorage.getItem("auth-storage");
    if (raw) {
      const parsed = JSON.parse(raw);
      const state = parsed?.state || {};
      const user = state.user || null;
      const rights = state.rights || {};
      const roleId = Number(user?.userBasicDetails?.role?.id ?? user?.roleId);
      return { user, rights, roleId };
    }
  } catch (err) {
    console.error("Error reading auth-storage:", err);
  }

  // Fallback to Zustand state if localStorage read fails
  try {
    const state = useAuthStore.getState();
    const user = state?.user || null;
    const rights = state?.rights || {};
    const roleId = Number(user?.userBasicDetails?.role?.id ?? user?.roleId);
    return { user, rights, roleId };
  } catch (err) {
    return { user: null, rights: {}, roleId: null };
  }
};

export const hasRight = (rights, name, action = "view") => {
  if (!name) return true;
  const clean = String(name).trim();
  if (rights?.[clean]?.[action] === true) return true;
  const lower = clean.toLowerCase();
  const matchedKey = Object.keys(rights || {}).find(
    (k) => k.trim().toLowerCase() === lower
  );
  if (matchedKey) return rights[matchedKey]?.[action] === true;

  if (lower === "dashboard") {
    const dashKey = Object.keys(rights || {}).find((k) => {
      const l = k.trim().toLowerCase();
      return l === "dashboard" || l === "super dashboard" || l === "client dashboard";
    });
    if (dashKey) return rights[dashKey]?.[action] === true;
  }

  return false;
};

export const canOpenCalendar = () => {
  const { rights } = getFreshAuthData();
  return rights?.Calendar?.view === true || rights?.["Calendar"]?.view === true;
};

export const getLandingPath = () => {
  const { rights, roleId } = getFreshAuthData();

  // Returns "/" for admins (role id 1 or 2)
  if (roleId === 1 || roleId === 2) {
    return "/";
  }

  const menu = typeof allMenuItems === "function" ? allMenuItems(() => { }) : [];

  const findAllowed = (items) => {
    for (const item of items || []) {
      // Skips items with no path, path "#", or requiresEvent: true
      if (item.path && item.path !== "#" && !item.requiresEvent) {
        const pageName = item.pageName;
        if (
          pageName &&
          (rights?.[pageName]?.view === true ||
            rights?.[pageName.trim()]?.view === true)
        ) {
          return item.path;
        }
      }

      if (item.children && Array.isArray(item.children) && item.children.length > 0) {
        const childPath = findAllowed(item.children);
        if (childPath) return childPath;
      }
    }
    return null;
  };

  const allowedPath = findAllowed(menu);
  return allowedPath || "/no-access";
};

export const getFirstAuthorizedRoute = (menuItems, rights) => {
  const findPath = (items) => {
    for (const item of items || []) {
      if (item.path && item.path !== "#" && item.pageName) {
        if (hasRight(rights, item.pageName)) {
          return item.path;
        }
      }
      if (item.children && item.children.length > 0) {
        const childPath = findPath(item.children);
        if (childPath) return childPath;
      }
    }
    return null;
  };

  return findPath(menuItems);
};

export const getLandingRoute = (userDetails, rights) => {
  const roleId = Number(userDetails?.userBasicDetails?.role?.id);
  const clientId = Number(userDetails?.clientId ?? userDetails?.userBasicDetails?.clientId);

  // Platform Admin (role 1) always goes to super-dashboard
  if (roleId === 1) {
    return "/super-dashboard";
  }

  // Super Admin Member (clientId === 1 and roleId > 2)
  if (clientId === 1) {
    if (hasRight(rights, "Dashboard")) {
      return "/super-dashboard";
    }
    const firstAllowed = getFirstAuthorizedRoute(superAdminMenuItems, rights);
    return firstAllowed || "/403";
  }

  // Client Admin (role 2)
  if (roleId === 2) {
    return "/";
  }

  // Client Member (roleId > 2)
  return getLandingPath();
};
