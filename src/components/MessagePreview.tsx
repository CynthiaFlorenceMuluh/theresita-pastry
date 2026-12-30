import { bakery } from "../config/bakery";

export function MessagePreview({ message }: { message: string }) {
  return (
    <div className="preview-panel">
      <p>
        <strong>To: {bakery.name}</strong>
      </p>
      <p className="small muted">WhatsApp · {bakery.phoneDisplay}</p>
      <pre className="preview-text">{message}</pre>
    </div>
  );
}
