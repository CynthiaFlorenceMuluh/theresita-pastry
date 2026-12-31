import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useCatalog } from "./catalog";
import { getProduct, subscribeCatalog } from "./catalogStore";
import { lineKey, lineUnitPrice, orderTotal, type CartLine } from "./messages";
import { readJson, writeStorage } from "./storage";

const STORAGE_KEY = "theresitas-cart";

export type CartAddInput = {
  productId: string;
  quantity?: number;
  sizeId?: string;
  filling?: string;
  cakeMessage?: string;
};

type RemovedLine = { line: CartLine; index: number };

type CartContextValue = {
  items: CartLine[];
  count: number;
  total: number;
  issues: string[];
  add: (input: CartAddInput) => CartLine;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => RemovedLine | null;
  restore: (removed: RemovedLine) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function normaliseLine(raw: Partial<CartLine>): CartLine | null {
  if (typeof raw.productId !== "string" || !raw.productId.trim()) return null;
  const quantity = Number(raw.quantity);
  if (!Number.isFinite(quantity) || quantity < 1) return null;
  const sizeId = typeof raw.sizeId === "string" ? raw.sizeId : undefined;
  const filling = typeof raw.filling === "string" ? raw.filling : undefined;
  const cakeMessage = typeof raw.cakeMessage === "string" ? raw.cakeMessage : undefined;
  return {
    key: lineKey(raw.productId, sizeId, filling, cakeMessage),
    productId: raw.productId,
    quantity: Math.min(99, Math.round(quantity)),
    sizeId,
    filling,
    cakeMessage,
  };
}

function readStoredCart(): CartLine[] {
  const parsed = readJson<Partial<CartLine>[]>(STORAGE_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.map(normaliseLine).filter((line): line is CartLine => Boolean(line));
}

function cartIssues(items: CartLine[]): string[] {
  const issues: string[] = [];
  for (const line of items) {
    const product = getProduct(line.productId);
    if (!product) {
      issues.push("A saved item is no longer on the menu. Please review your cart.");
      continue;
    }
    if (!product.available) {
      issues.push(`${product.name} is currently unavailable. Please review your cart.`);
    }
    if (line.sizeId && product.sizes && !product.sizes.some((size) => size.id === line.sizeId)) {
      issues.push(`${product.name} has an updated size. Please review your cart.`);
    }
  }
  return issues;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { ready } = useCatalog();
  const [items, setItems] = useState<CartLine[]>(() => readStoredCart());
  const [catalogTick, setCatalogTick] = useState(0);

  useEffect(() => {
    return subscribeCatalog(() => setCatalogTick((value) => value + 1));
  }, []);

  useEffect(() => {
    if (!ready) return;
    setItems((current) => {
      const next = current.filter((line) => Boolean(getProduct(line.productId)));
      return next.length === current.length ? current : next;
    });
  }, [ready, catalogTick]);

  useEffect(() => {
    if (!ready) return;
    writeStorage(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((sum, line) => sum + line.quantity, 0);
    void catalogTick;
    return {
      items,
      count,
      total: orderTotal(items),
      issues: cartIssues(items),
      add(input) {
        const quantity = Math.min(99, Math.max(1, input.quantity ?? 1));
        const nextLine: CartLine = {
          key: lineKey(input.productId, input.sizeId, input.filling, input.cakeMessage),
          productId: input.productId,
          quantity,
          sizeId: input.sizeId,
          filling: input.filling,
          cakeMessage: input.cakeMessage?.trim() || undefined,
        };
        setItems((current) => {
          const existing = current.find((line) => line.key === nextLine.key);
          if (!existing) return [...current, nextLine];
          return current.map((line) =>
            line.key === nextLine.key
              ? { ...line, quantity: Math.min(99, line.quantity + quantity) }
              : line,
          );
        });
        return nextLine;
      },
      setQuantity(key, quantity) {
        setItems((current) => {
          if (quantity <= 0) return current.filter((line) => line.key !== key);
          return current.map((line) =>
            line.key === key ? { ...line, quantity: Math.min(99, quantity) } : line,
          );
        });
      },
      remove(key) {
        let removed: RemovedLine | null = null;
        setItems((current) => {
          const index = current.findIndex((line) => line.key === key);
          if (index < 0) return current;
          removed = { line: current[index], index };
          return current.filter((line) => line.key !== key);
        });
        return removed;
      },
      restore(removed) {
        setItems((current) => {
          if (current.some((line) => line.key === removed.line.key)) return current;
          const next = [...current];
          next.splice(Math.min(removed.index, next.length), 0, removed.line);
          return next;
        });
      },
      clear() {
        setItems([]);
      },
    };
  }, [items, catalogTick]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used within CartProvider");
  return value;
}

export function cartLineTotal(line: CartLine): number {
  return lineUnitPrice(line) * line.quantity;
}
