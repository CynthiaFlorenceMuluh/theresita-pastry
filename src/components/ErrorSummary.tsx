import { useEffect, useRef } from "react";
import type { FieldError } from "../lib/validate";

export function ErrorSummary({ errors }: { errors: FieldError[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errors.length > 0) ref.current?.focus();
  }, [errors]);

  if (errors.length === 0) return null;

  const heading =
    errors.length === 1 ? "Please check 1 detail" : `Please check ${errors.length} details`;

  return (
    <div className="error-summary" ref={ref} tabIndex={-1} role="alert">
      <h2>{heading}</h2>
      <ul>
        {errors.map((item) => (
          <li key={`${item.field}-${item.error}`}>
            <a href={`#${item.field}`}>{item.error}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
