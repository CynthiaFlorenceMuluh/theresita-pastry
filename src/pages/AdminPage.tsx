import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { categories, type CategoryId, type Product } from "../config/bakery";
import { canManageBakery, isAllowlistedEmail, isFirebaseConfigured } from "../config/firebase";
import {
  deleteAdminGalleryItem,
  deleteAdminProduct,
  importStaticMenu,
  listAdminGallery,
  listAdminProducts,
  refreshAdminSession,
  saveAdminGalleryItem,
  saveAdminProduct,
} from "../lib/adminApi";
import { describeAdminError } from "../lib/adminErrors";
import { refreshPublicCatalog } from "../lib/catalog";
import { type GalleryItem } from "../lib/catalogMap";
import { compressImage } from "../lib/compressImage";
import { getFirebaseServices } from "../lib/firebaseApp";
import { sitePageTitle, usePageTitle } from "../lib/page";

const emptyProduct = (): Product => ({
  id: "",
  name: "",
  category: "cakes",
  description: "",
  shortDescription: "",
  priceXaf: 0,
  unit: "each",
  image: "",
  alt: "",
  photo: "bakery",
  available: true,
  visible: true,
  sortOrder: 0,
  occasions: [],
});

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

export function AdminPage() {
  usePageTitle(sitePageTitle("Admin"));
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!configured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [authEpoch, setAuthEpoch] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [galleryDraft, setGalleryDraft] = useState<GalleryItem | null>(null);
  const [progress, setProgress] = useState<{ label: string; percent: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const allowlisted = isAllowlistedEmail(user?.email);
  const verifiedAdmin = canManageBakery(user?.email, user?.emailVerified);

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) return;
    return onAuthStateChanged(services.auth, (next) => {
      void (async () => {
        if (next) {
          try {
            await next.reload();
            await next.getIdToken(true);
          } catch {
            // Save and list calls refresh the token again and show a clear error if it is still stale.
          }
        }
        setUser(services.auth.currentUser);
        setAuthEpoch((value) => value + 1);
        setReady(true);
      })();
    });
  }, []);

  async function refresh() {
    const [nextProducts, nextGallery] = await Promise.all([listAdminProducts(), listAdminGallery()]);
    setProducts(nextProducts);
    setGallery(nextGallery);
    await refreshPublicCatalog();
  }

  useEffect(() => {
    if (!verifiedAdmin) return;
    refresh().catch((error: unknown) => {
      setAuthError(describeAdminError(error, "Could not load the admin data."));
    });
  }, [verifiedAdmin, authEpoch]);

  async function onSignIn(event: FormEvent) {
    event.preventDefault();
    const services = getFirebaseServices();
    if (!services) return;
    setAuthError("");
    setNotice("");
    try {
      await signInWithEmailAndPassword(services.auth, email.trim(), password);
    } catch {
      setAuthError("Could not sign in. Check the email and password.");
    }
  }

  async function onCreateAccount() {
    const services = getFirebaseServices();
    if (!services) return;
    setAuthError("");
    setNotice("");
    const nextEmail = email.trim();
    if (!isAllowlistedEmail(nextEmail)) {
      setAuthError("That email is not on the bakery admin allowlist, so an account was not created.");
      return;
    }
    if (password.length < 6) {
      setAuthError("Choose a password with at least 6 characters.");
      return;
    }
    try {
      const credential = await createUserWithEmailAndPassword(services.auth, nextEmail, password);
      // No actionCodeSettings: the Vercel domain is not authorized, so Firebase's hosted page must handle the link.
      await sendEmailVerification(credential.user);
      setNotice("Account created. Check your inbox for the verification email.");
    } catch (error) {
      const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
      if (code === "auth/email-already-in-use") {
        setAuthError("That email already has an account. Sign in, then verify the email if asked.");
      } else {
        setAuthError("Could not create the account. Check the email and password.");
      }
    }
  }

  async function onResendVerification() {
    const current = getFirebaseServices()?.auth.currentUser;
    if (!current) return;
    setAuthError("");
    try {
      // No actionCodeSettings: keep the default hosted verification page.
      await sendEmailVerification(current);
      setNotice("Verification email sent. Check your inbox, then tap I've verified.");
    } catch {
      setAuthError("Could not send another verification email. Try again in a minute.");
    }
  }

  async function onVerified() {
    const current = getFirebaseServices()?.auth.currentUser;
    if (!current) return;
    setAuthError("");
    setNotice("");
    try {
      await current.reload();
      await current.getIdToken(true);
      const refreshed = getFirebaseServices()?.auth.currentUser ?? null;
      setUser(refreshed);
      setAuthEpoch((value) => value + 1);
      if (!refreshed?.emailVerified) {
        setAuthError("This email is not verified yet. Open the link in your inbox, then tap I've verified again.");
        return;
      }
      await refreshAdminSession();
      setNotice("Email verified. You can manage the menu now.");
    } catch (error) {
      setAuthError(describeAdminError(error, "Could not refresh the sign-in. Try I've verified again."));
    }
  }

  async function onReset() {
    const services = getFirebaseServices();
    if (!services) return;
    setAuthError("");
    try {
      // No actionCodeSettings: a continue URL would require an authorized domain.
      await sendPasswordResetEmail(services.auth, email.trim());
      setNotice("If that email has an account, a reset link is on its way.");
    } catch {
      setAuthError("Could not send a reset link. Check the email address.");
    }
  }

  async function onPhoto(file: File | undefined, apply: (dataUrl: string) => void) {
    if (!file) return;
    setBusy(true);
    setProgress({ label: "Starting upload", percent: 1 });
    try {
      const compressed = await compressImage(file, (percent, label) => setProgress({ label, percent }));
      apply(compressed.dataUrl);
    } catch (error) {
      setSaveError(describeAdminError(error, "Could not compress that photo."));
      setAuthError(describeAdminError(error, "Could not compress that photo."));
    } finally {
      setBusy(false);
      window.setTimeout(() => setProgress(null), 600);
    }
  }

  async function saveProduct(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    setBusy(true);
    setAuthError("");
    setSaveError("");
    try {
      const id = editing.id || slugify(editing.name) || `item-${Date.now()}`;
      await saveAdminProduct({
        ...editing,
        id,
        priceXaf: Math.round(Number(editing.priceXaf) || 0),
        sortOrder: Math.round(Number(editing.sortOrder) || 0),
        shortDescription: editing.shortDescription || editing.description.slice(0, 180),
        alt: editing.alt || editing.name,
      });
      setEditing(null);
      await refresh();
      setNotice("Product saved.");
    } catch (error) {
      const message = describeAdminError(error, "Could not save that product.");
      setSaveError(message);
      setAuthError(message);
    } finally {
      setBusy(false);
    }
  }

  async function saveGallery(event: FormEvent) {
    event.preventDefault();
    if (!galleryDraft) return;
    setBusy(true);
    setAuthError("");
    setSaveError("");
    try {
      const id = galleryDraft.id || `gallery-${Date.now()}`;
      await saveAdminGalleryItem({ ...galleryDraft, id });
      setGalleryDraft(null);
      await refresh();
      setNotice("Gallery photo saved.");
    } catch (error) {
      const message = describeAdminError(error, "Could not save that gallery photo.");
      setSaveError(message);
      setAuthError(message);
    } finally {
      setBusy(false);
    }
  }

  const categoryOptions = useMemo(
    () => categories.filter((category) => category.id !== "all"),
    [],
  );

  if (!configured) {
    return (
      <div className="wrap page form-narrow">
        <p className="eyebrow">Bakery admin</p>
        <h1 className="page-title">Admin is not configured yet</h1>
        <p className="lead">
          The public menu is unchanged. Add the Firebase web config, then reload this page.
        </p>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="wrap page form-narrow">
        <p>Checking sign-in…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="wrap page form-narrow">
        <p className="eyebrow">Bakery admin</p>
        <h1 className="page-title">Sign in</h1>
        <form className="stack" onSubmit={onSignIn}>
          <label>
            Email
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
            />
          </label>
          {authError && <p className="field-error">{authError}</p>}
          {notice && <p className="success-note">{notice}</p>}
          <button className="btn btn-primary btn-block" type="submit">
            Sign in
          </button>
          <button className="btn btn-secondary btn-block" type="button" onClick={onCreateAccount}>
            Create owner account
          </button>
          <button className="btn btn-secondary btn-block" type="button" onClick={onReset}>
            Send password reset link
          </button>
        </form>
      </div>
    );
  }

  if (!allowlisted) {
    return (
      <div className="wrap page form-narrow">
        <h1 className="page-title">This email cannot manage the bakery</h1>
        <p className="lead">
          {user.email} is not on the bakery admin allowlist. Sign out and use an approved owner email.
        </p>
        <button className="btn btn-secondary" type="button" onClick={() => signOut(getFirebaseServices()!.auth)}>
          Sign out
        </button>
      </div>
    );
  }

  if (!verifiedAdmin) {
    return (
      <div className="wrap page form-narrow">
        <p className="eyebrow">Bakery admin</p>
        <h1 className="page-title">Check your inbox</h1>
        <p className="lead">
          We sent a verification email to {user.email}. Open that message on this phone, then tap I've verified.
        </p>
        {authError && <p className="field-error">{authError}</p>}
        {notice && <p className="success-note">{notice}</p>}
        <button className="btn btn-primary btn-block" type="button" onClick={onVerified}>
          I've verified
        </button>
        <button className="btn btn-secondary btn-block" type="button" onClick={onResendVerification}>
          Resend verification email
        </button>
        <button className="btn btn-secondary btn-block" type="button" onClick={() => signOut(getFirebaseServices()!.auth)}>
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="wrap page admin-page">
      <div className="section-head-row">
        <div>
          <p className="eyebrow">Bakery admin</p>
          <h1 className="page-title">Menu and gallery</h1>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => signOut(getFirebaseServices()!.auth)}>
          Sign out
        </button>
      </div>
      <p className="lead">Signed in as {user.email}. Changes appear on the public site after you save.</p>
      {authError && (
        <p className="field-error" role="alert">
          {authError}
        </p>
      )}
      {saveError && saveError !== authError && (
        <p className="field-error" role="alert">
          {saveError}
        </p>
      )}
      {notice && <p className="success-note">{notice}</p>}
      {progress && (
        <div className="upload-progress" role="status">
          <span>{progress.label}</span>
          <progress max={100} value={progress.percent} />
        </div>
      )}

      <div className="admin-actions">
        <button
          className="btn btn-primary"
          type="button"
          disabled={busy}
          onClick={() => setEditing(emptyProduct())}
        >
          Add product
        </button>
        <button
          className="btn btn-secondary"
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            setAuthError("");
            setSaveError("");
            try {
              const result = await importStaticMenu((label, percent) => setProgress({ label, percent }));
              await refresh();
              setNotice(`Imported ${result.products} products and ${result.gallery} gallery photos.`);
            } catch (error) {
              const message = describeAdminError(error, "Could not import the current menu.");
              setSaveError(message);
              setAuthError(message);
            } finally {
              setBusy(false);
              setProgress(null);
            }
          }}
        >
          Import current menu
        </button>
      </div>

      {editing && (
        <form className="form-card stack" onSubmit={saveProduct}>
          <h2>{editing.id ? "Edit product" : "Add product"}</h2>
          <label>
            Name
            <input value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} required />
          </label>
          <label>
            Category
            <select
              value={editing.category}
              onChange={(event) => setEditing({ ...editing, category: event.target.value as CategoryId })}
            >
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Price in FCFA
            <input
              type="number"
              min={0}
              value={editing.priceXaf}
              onChange={(event) => setEditing({ ...editing, priceXaf: Number(event.target.value) })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={editing.description}
              onChange={(event) => setEditing({ ...editing, description: event.target.value })}
              required
            />
          </label>
          <label>
            Sort order
            <input
              type="number"
              min={0}
              value={editing.sortOrder ?? 0}
              onChange={(event) => setEditing({ ...editing, sortOrder: Number(event.target.value) })}
            />
          </label>
          <label>
            Photo
            <input
              type="file"
              accept="image/*"
              onChange={(event) =>
                onPhoto(event.target.files?.[0], (dataUrl) => setEditing({ ...editing, image: dataUrl }))
              }
            />
          </label>
          {editing.image && <img className="admin-preview" src={editing.image} alt="Product preview" />}
          <label className="admin-check">
            <input
              type="checkbox"
              checked={editing.visible !== false}
              onChange={(event) => setEditing({ ...editing, visible: event.target.checked })}
            />
            Show on the public menu
          </label>
          <label className="admin-check">
            <input
              type="checkbox"
              checked={!editing.available}
              onChange={(event) => setEditing({ ...editing, available: !event.target.checked })}
            />
            Sold out
          </label>
          {saveError && (
            <p className="field-error" role="alert">
              {saveError}
            </p>
          )}
          <button className="btn btn-primary btn-block" type="submit" disabled={busy || !editing.image}>
            Save product
          </button>
          <button className="btn btn-secondary btn-block" type="button" onClick={() => setEditing(null)}>
            Cancel
          </button>
        </form>
      )}

      <section className="stack" style={{ marginTop: 24 }}>
        <h2 className="section-title">Products</h2>
        {products.length === 0 && <p className="muted">No products to show.</p>}
        {products.map((product) => (
          <article key={product.id} className="admin-card">
            {product.image && <img src={product.image} alt="" />}
            <div>
              <strong>{product.name}</strong>
              <p className="muted">
                {product.priceXaf.toLocaleString("en-GB")} FCFA · {product.category}
                {product.visible === false ? " · hidden" : ""}
                {!product.available ? " · sold out" : ""}
              </p>
              <div className="admin-card-actions">
                <button className="btn btn-secondary" type="button" onClick={() => setEditing(product)}>
                  Edit
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={async () => {
                    setSaveError("");
                    setAuthError("");
                    try {
                      await saveAdminProduct({ ...product, visible: product.visible === false });
                      await refresh();
                    } catch (error) {
                      const message = describeAdminError(error, "Could not update that product.");
                      setSaveError(message);
                      setAuthError(message);
                    }
                  }}
                >
                  {product.visible === false ? "Show" : "Hide"}
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={async () => {
                    setSaveError("");
                    setAuthError("");
                    try {
                      await saveAdminProduct({ ...product, available: !product.available });
                      await refresh();
                    } catch (error) {
                      const message = describeAdminError(error, "Could not update that product.");
                      setSaveError(message);
                      setAuthError(message);
                    }
                  }}
                >
                  {product.available ? "Mark sold out" : "Mark available"}
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={async () => {
                    setSaveError("");
                    setAuthError("");
                    try {
                      await deleteAdminProduct(product.id);
                      await refresh();
                    } catch (error) {
                      const message = describeAdminError(error, "Could not delete that product.");
                      setSaveError(message);
                      setAuthError(message);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="stack" style={{ marginTop: 32 }}>
        <div className="section-head-row">
          <h2 className="section-title">Our creations</h2>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() =>
              setGalleryDraft({
                id: "",
                src: "",
                alt: "",
                caption: "",
                sortOrder: gallery.length,
                visible: true,
              })
            }
          >
            Add gallery photo
          </button>
        </div>
        {galleryDraft && (
          <form className="form-card stack" onSubmit={saveGallery}>
            <label>
              Caption
              <input
                value={galleryDraft.caption}
                onChange={(event) => setGalleryDraft({ ...galleryDraft, caption: event.target.value })}
                required
              />
            </label>
            <label>
              Photo
              <input
                type="file"
                accept="image/*"
                onChange={(event) =>
                  onPhoto(event.target.files?.[0], (dataUrl) =>
                    setGalleryDraft({ ...galleryDraft, src: dataUrl, alt: galleryDraft.alt || galleryDraft.caption }),
                  )
                }
              />
            </label>
            {galleryDraft.src && <img className="admin-preview" src={galleryDraft.src} alt="Gallery preview" />}
            {saveError && (
              <p className="field-error" role="alert">
                {saveError}
              </p>
            )}
            <label className="admin-check">
              <input
                type="checkbox"
                checked={galleryDraft.visible !== false}
                onChange={(event) => setGalleryDraft({ ...galleryDraft, visible: event.target.checked })}
              />
              Show on the public gallery
            </label>
            <button className="btn btn-primary btn-block" type="submit" disabled={busy || !galleryDraft.src}>
              Save gallery photo
            </button>
            <button className="btn btn-secondary btn-block" type="button" onClick={() => setGalleryDraft(null)}>
              Cancel
            </button>
          </form>
        )}
        {gallery.map((item) => (
          <article key={item.id} className="admin-card">
            <img src={item.src} alt="" />
            <div>
              <strong>{item.caption}</strong>
              {item.visible === false && <p className="muted">Hidden</p>}
              <div className="admin-card-actions">
                <button className="btn btn-secondary" type="button" onClick={() => setGalleryDraft(item)}>
                  Edit
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={async () => {
                    setSaveError("");
                    setAuthError("");
                    try {
                      await saveAdminGalleryItem({ ...item, visible: item.visible === false });
                      await refresh();
                    } catch (error) {
                      const message = describeAdminError(error, "Could not update that gallery photo.");
                      setSaveError(message);
                      setAuthError(message);
                    }
                  }}
                >
                  {item.visible === false ? "Show" : "Hide"}
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={async () => {
                    setSaveError("");
                    setAuthError("");
                    try {
                      await deleteAdminGalleryItem(item.id);
                      await refresh();
                    } catch (error) {
                      const message = describeAdminError(error, "Could not remove that gallery photo.");
                      setSaveError(message);
                      setAuthError(message);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
