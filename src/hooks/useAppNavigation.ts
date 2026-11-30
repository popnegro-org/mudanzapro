import { useEffect, useState } from "react";
import { getPageFromPath } from "../routes";

export function useAppNavigation() {
  const [activePage, setActivePage] = useState<string>(() => {
    if (typeof window !== "undefined") return getPageFromPath(window.location.pathname);
    const serverPath = (globalThis as typeof globalThis & {
      __MUDANZAPRO_SSR_PATH__?: string;
    }).__MUDANZAPRO_SSR_PATH__;
    return getPageFromPath(serverPath ?? "/");
  });
  const [selectedGeographicZone, setSelectedGeographicZone] = useState<string>("Gran Mendoza");
  const [viewMode, setViewMode] = useState<"user" | "dashboard">("user");

  useEffect(() => {
    const handlePopState = () => setActivePage(getPageFromPath(window.location.pathname));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  return { activePage, setActivePage, selectedGeographicZone, setSelectedGeographicZone, viewMode, setViewMode };
}
