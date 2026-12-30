import { useState, useEffect, useMemo, useCallback } from "react";
import { GetAllfunctioneventbyid } from "@/services/apiServices";

/**
 * Shared hook for the Function single-select dropdown (with "All Functions")
 * in Summary Item modals (Chef Labour, Outside Agency, InHouse Cook).
 */
export function useSummaryFunctionFilter({
  open,
  eventId,
  eventFunctionId,
  eventFunctionsFromParent = [],
}) {
  const [functionList, setFunctionList] = useState([]);
  const [selectedFunctionId, setSelectedFunctionId] = useState(-1);

  useEffect(() => {
    if (!open) return;
    setSelectedFunctionId(-1);
  }, [open, eventFunctionId]);

  useEffect(() => {
    if (!open || !eventId) return;
    let cancelled = false;

    GetAllfunctioneventbyid(eventId)
      .then((res) => {
        if (cancelled) return;
        const list = res?.data?.data?.["Event Function Details"];
        if (Array.isArray(list) && list.length > 0) {
          setFunctionList(list);
        } else if (Array.isArray(eventFunctionsFromParent) && eventFunctionsFromParent.length > 0) {
          setFunctionList(eventFunctionsFromParent);
        } else {
          setFunctionList([]);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setFunctionList(
          Array.isArray(eventFunctionsFromParent) ? eventFunctionsFromParent : [],
        );
      });

    return () => {
      cancelled = true;
    };
  }, [open, eventId, eventFunctionsFromParent]);

  const functionOptions = useMemo(() => {
    const mapped = (functionList || []).map((f) => {
      const name =
        f.function?.nameEnglish ||
        f.functionName ||
        f.nameEnglish ||
        `Function ${f.id}`;
      const datePart = f.functionStartDateTime
        ? String(f.functionStartDateTime).split(" ")[0]
        : "";
      return {
        value: f.id,
        label: datePart ? `${name} (${datePart})` : name,
      };
    });
    return [{ value: -1, label: "All Functions" }, ...mapped];
  }, [functionList]);

  const handleFunctionChange = useCallback((val) => {
    setSelectedFunctionId(val ?? -1);
  }, []);

  const isAllSelected = selectedFunctionId === -1;
  const effectiveFunctionId = selectedFunctionId;
  const effectiveFunctionIds = isAllSelected ? [] : [selectedFunctionId];
  const isMultiFunction = isAllSelected;

  return {
    functionOptions,
    selectedFunctionId,
    handleFunctionChange,
    isAllSelected,
    effectiveFunctionId,
    effectiveFunctionIds,
    isMultiFunction,
  };
}
