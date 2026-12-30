import { useEffect } from "react";
import { bakery } from "../config/bakery";

export function sitePageTitle(section?: string) {
  return section ? `${section} · ${bakery.name}` : `${bakery.name} · Molyko, Buea`;
}

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
