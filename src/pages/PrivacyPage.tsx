import { bakery } from "../config/bakery";
import { sitePageTitle, usePageTitle } from "../lib/page";

export function PrivacyPage() {
  usePageTitle(sitePageTitle("Privacy"));

  return (
    <div className="wrap page form-narrow stack">
      <h1 className="page-title">Privacy</h1>
      <p>
        This website does not create customer accounts and does not take online payment. Your cart,
        unfinished order details and custom cake request are saved in this browser so you can come
        back to them.
      </p>
      <p>
        When you open WhatsApp or email, the message you reviewed is shared with {bakery.name} at{" "}
        {bakery.phoneDisplay} or {bakery.email}. The bakery uses those details to confirm your order.
      </p>
      <p>
        You can clear the saved cart from the WhatsApp handoff screen, or clear this site's data in
        your browser.
      </p>
    </div>
  );
}
