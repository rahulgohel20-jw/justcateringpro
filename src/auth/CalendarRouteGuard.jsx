import React from "react";
import { Navigate } from "react-router-dom";
import CalendarPage from "@/pages/Event/CalendarPage";
import { useAuthContext } from "@/auth";
import { getLandingPath, canOpenCalendar, getFreshAuthData } from "@/auth/landingRoute";

const CalendarRouteGuard = () => {
  const { currentUser } = useAuthContext();
  const { roleId: storedRoleId } = getFreshAuthData();
  const roleId = Number(currentUser?.userBasicDetails?.role?.id ?? storedRoleId);
  const isAdmin = roleId === 1 || roleId === 2;

  if (!isAdmin && !canOpenCalendar()) {
    return <Navigate to={getLandingPath()} replace />;
  }

  return <CalendarPage />;
};

export default CalendarRouteGuard;
