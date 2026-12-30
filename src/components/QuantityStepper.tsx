type Props = {
  value: number;
  label: string;
  onChange: (value: number) => void;
};

export function QuantityStepper({ value, label, onChange }: Props) {
  return (
    <div className="qty">
      <button
        type="button"
        aria-label={`Decrease quantity of ${label}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <strong aria-live="polite">{value}</strong>
      <button
        type="button"
        aria-label={`Increase quantity of ${label}`}
        disabled={value >= 99}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  );
}
