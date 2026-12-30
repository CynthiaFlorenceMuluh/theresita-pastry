import type { Fulfilment } from "./messages";
import { readJson, writeStorage } from "./storage";

export type OrderDraft = {
  name: string;
  phone: string;
  occasion: string;
  fulfilment: Fulfilment | "";
  address: string;
  date: string;
  time: string;
  notes: string;
};

const KEY = "theresitas-order-details";

export const emptyDraft = (): OrderDraft => ({
  name: "",
  phone: "",
  occasion: "",
  fulfilment: "",
  address: "",
  date: "",
  time: "",
  notes: "",
});

export function readOrderDraft(): OrderDraft {
  return { ...emptyDraft(), ...readJson<Partial<OrderDraft>>(KEY, {}) };
}

export function writeOrderDraft(draft: OrderDraft) {
  writeStorage(KEY, JSON.stringify(draft));
}

export type CustomDraft = {
  occasion: string;
  flavour: string;
  size: string;
  decoration: string;
  colours: string;
  notes: string;
  date: string;
  time: string;
  fulfilment: Fulfilment | "";
  address: string;
  name: string;
  phone: string;
  referencePhoto: boolean;
};

const CUSTOM_KEY = "theresitas-custom-cake";

export const emptyCustomDraft = (): CustomDraft => ({
  occasion: "",
  flavour: "",
  size: "",
  decoration: "",
  colours: "",
  notes: "",
  date: "",
  time: "",
  fulfilment: "",
  address: "",
  name: "",
  phone: "",
  referencePhoto: false,
});

export function readCustomDraft(): CustomDraft {
  return { ...emptyCustomDraft(), ...readJson<Partial<CustomDraft>>(CUSTOM_KEY, {}) };
}

export function writeCustomDraft(draft: CustomDraft) {
  writeStorage(CUSTOM_KEY, JSON.stringify(draft));
}
