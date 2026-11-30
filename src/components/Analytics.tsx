import { useEffect } from "react";
import { getRouteById } from "../routes";

type AnalyticsEventParams = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;

export function trackEvent(
  eventName: string,
  params: AnalyticsEventParams = {},
) {
  if (!import.meta.env.PROD || typeof window === "undefined" || !window.gtag) {
    return;
  }

  window.gtag("event", eventName, params);
}

interface AnalyticsProps {
  activePage: string;
}

/** Loads GA4 only in production when a valid measurement ID is configured. */
export default function Analytics({ activePage }: AnalyticsProps) {
  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      !measurementId ||
      !/^G-[A-Z0-9]+$/.test(measurementId)
    ) {
      return;
    }

    if (!document.querySelector('script[data-mudanzapro-ga4="true"]')) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]) => {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", measurementId, { send_page_view: false });

      const script = document.createElement("script");
      script.async = true;
      script.dataset.mudanzaproGa4 = "true";
      script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
      document.head.appendChild(script);
    }

    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      if (anchor.href.startsWith("tel:")) {
        trackEvent("phone_click", { link_url: "tel:" });
      }
      if (/wa\.me|api\.whatsapp\.com/.test(anchor.hostname)) {
        trackEvent("whatsapp_click", { placement: "link" });
      }
    };

    document.addEventListener("click", handleDocumentClick);
    return () => document.removeEventListener("click", handleDocumentClick);
  }, []);

  useEffect(() => {
    if (
      !import.meta.env.PROD ||
      !measurementId ||
      !/^G-[A-Z0-9]+$/.test(measurementId)
    ) {
      return;
    }

    const route = getRouteById(activePage);
    trackEvent("page_view", {
      page_path: activePage === "inicio" ? "/" : `/${activePage}`,
      page_title: route?.seoTitle ?? document.title,
    });
  }, [activePage]);

  return null;
}
