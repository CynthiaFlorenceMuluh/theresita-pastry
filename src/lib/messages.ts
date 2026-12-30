import { bakery, type Product } from "../config/bakery";
import { getProduct } from "./catalogStore";
import { formatPrice } from "./format";
import { formatScheduleLabel } from "./schedule";

export type Fulfilment = "pickup" | "delivery";

export type CartLine = {
  key: string;
  productId: string;
  quantity: number;
  sizeId?: string;
  filling?: string;
  cakeMessage?: string;
};

export type StandardOrder = {
  name: string;
  phone: string;
  occasion: string;
  fulfilment: Fulfilment;
  address: string;
  date: string;
  time: string;
  notes: string;
  items: CartLine[];
};

export type CustomCakeRequest = {
  name: string;
  phone: string;
  occasion: string;
  flavour: string;
  size: string;
  decoration: string;
  colours: string;
  notes: string;
  date: string;
  time: string;
  fulfilment: Fulfilment;
  address: string;
  referencePhoto: boolean;
};

export function lineKey(
  productId: string,
  sizeId = "",
  filling = "",
  cakeMessage = "",
): string {
  return [productId, sizeId, filling, cakeMessage.trim()].join("|");
}

export function unitPrice(product: Product, sizeId?: string): number {
  if (sizeId && product.sizes) {
    return product.sizes.find((size) => size.id === sizeId)?.priceXaf ?? product.priceXaf;
  }
  return product.priceXaf;
}

export function lineUnitPrice(line: CartLine): number {
  const product = getProduct(line.productId);
  if (!product) return 0;
  return unitPrice(product, line.sizeId);
}

export function orderTotal(items: CartLine[]): number {
  return items.reduce((sum, line) => sum + lineUnitPrice(line) * line.quantity, 0);
}

export function lineOptions(line: CartLine, product: Product): string {
  const parts: string[] = [];
  const size = product.sizes?.find((item) => item.id === line.sizeId);
  if (size) parts.push(size.label);
  if (line.filling) parts.push(line.filling.toLowerCase());
  if (line.cakeMessage?.trim()) parts.push(`Message: ${line.cakeMessage.trim()}`);
  if (parts.length === 0) return product.unit;
  return parts.join(" · ");
}

export function lineDisplayOptions(line: CartLine, product: Product): string {
  const parts: string[] = [];
  const size = product.sizes?.find((item) => item.id === line.sizeId);
  if (size) parts.push(size.label);
  if (line.filling) parts.push(line.filling.toLowerCase());
  if (line.cakeMessage?.trim()) parts.push(`Message: ${line.cakeMessage.trim()}`);
  if (parts.length === 0) return product.unit;
  return parts.join(" · ");
}

function subtotalLabel(amount: number): string {
  const prefix = bakery.pricesArePlaceholder ? "Subtotal (sample prices)" : "Subtotal";
  return `${prefix}: ${formatPrice(amount)}`;
}

export function buildStandardOrderMessage(order: StandardOrder): string {
  const name = order.name.trim();
  const phone = order.phone.trim();
  const notes = order.notes.trim() || "None";
  const subtotal = orderTotal(order.items);
  const lines = [
    `Hello ${bakery.name}, I'd like to place an order.`,
    "",
    `Name: ${name}`,
    `Phone: ${phone}`,
  ];

  if (order.occasion.trim()) {
    lines.push(`Occasion: ${order.occasion.trim()}`);
  }

  lines.push(`Fulfilment: ${order.fulfilment === "delivery" ? "Delivery" : "Pickup"}`);

  if (order.fulfilment === "delivery") {
    lines.push(`Address: ${order.address.trim()}`);
  }

  lines.push(`Date and time: ${formatScheduleLabel(order.date, order.time)}`, "", "Items:");

  for (const line of order.items) {
    const product = getProduct(line.productId);
    if (!product || line.quantity < 1) continue;
    const options = lineOptions(line, product);
    const optionText = options ? ` (${options})` : "";
    const lineTotal = unitPrice(product, line.sizeId) * line.quantity;
    lines.push(`- ${product.name}${optionText} x ${line.quantity} = ${formatPrice(lineTotal)}`);
  }

  lines.push("");

  if (order.fulfilment === "delivery") {
    lines.push(subtotalLabel(subtotal));
    if (bakery.delivery.feeXaf == null) {
      lines.push("Delivery fee: to be confirmed by the bakery");
      lines.push(`Estimated total: ${formatPrice(subtotal)} + delivery fee`);
    } else {
      lines.push(`Delivery fee: ${formatPrice(bakery.delivery.feeXaf)}`);
      lines.push(`Total: ${formatPrice(subtotal + bakery.delivery.feeXaf)}`);
    }
    lines.push(`Notes: ${notes}`);
  } else {
    lines.push(subtotalLabel(subtotal));
    lines.push(`Total: ${formatPrice(subtotal)}`);
    lines.push(`Notes: ${notes}`);
  }

  lines.push("", "Please confirm availability and the final price.");
  return lines.join("\n");
}

export function buildCustomCakeMessage(request: CustomCakeRequest): string {
  const lines = [
    `Hello ${bakery.name}, I'd like a quote for a custom cake.`,
    `Name: ${request.name.trim()}`,
    `Phone: ${request.phone.trim()}`,
    `Occasion: ${request.occasion.trim()}`,
    `Flavour: ${request.flavour.trim()}`,
    `Size: ${request.size.trim()}`,
    `Decoration: ${request.decoration.trim()}`,
  ];

  if (request.colours.trim()) {
    lines.push(`Colours and cake message: ${request.colours.trim()}`);
  }

  lines.push(
    `Needed by: ${formatScheduleLabel(request.date, request.time)}`,
    `Fulfilment: ${request.fulfilment === "delivery" ? "Delivery" : "Pickup"}`,
  );

  if (request.fulfilment === "delivery") {
    lines.push(`Address: ${request.address.trim()}`);
  }

  lines.push(`Notes: ${request.notes.trim() || "None"}`);

  if (request.referencePhoto) {
    lines.push("Reference photo: I'll attach one in this chat.");
  }

  return lines.join("\n");
}

export function buildQuestionMessage(name: string, message: string): string {
  return `Hello ${bakery.name}, my name is ${name.trim()}.\n\n${message.trim()}`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${bakery.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

export function whatsappChatUrl(): string {
  return `https://wa.me/${bakery.whatsappDigits}`;
}

export function mailtoUrl(subject: string, message: string): string {
  return `mailto:${bakery.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}
