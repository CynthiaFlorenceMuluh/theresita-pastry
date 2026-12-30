import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { categories, type CategoryId, type Product } from "../config/bakery";
import { isAllowlistedEmail, isFirebaseConfigured } from "../config/firebase";
import {
  deleteAdminGalleryItem,
  deleteAdminProduct,
  importStaticMenu,
  listAdminGallery,
  listAdminProducts,
  saveAdminGalleryItem,
  saveAdminProduct,
} from "../lib/adminApi";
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
  const [notice, setNotice] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);
  const [galleryDraft, setGalleryDraft] = useState<GalleryItem | null>(null);
  const [progress, setProgress] = useState<{ label: string; percent: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const allowlisted = isAllowlistedEmail(user?.email);

  useEffect(() => {
    const services = getFirebaseServices();
    if (!services) return;
    return onAuthStateChanged(services.auth, (next) => {
      setUser(next);
      setReady(true);
    });
  }, []);

  async function refresh() {
    const [nextProducts, nextGallery] = await Promise.all([listAdminProducts(), listAdminGallery()]);
    setProducts(nextProducts);
    setGallery(nextGallery);
  }

  useEffect(() => {
    if (!allowlisted) return;
    refresh().catch((error: unknown) => {
      setAuthError(error instanceof Error ? error.message : "Could not load the admin data.");
    });
  }, [allowlisted]);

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

  async function onReset() {
    const services = getFirebaseServices();
    if (!services) return;
    setAuthError("");
    try {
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
      setAuthError(error instanceof Error ? error.message : "Could not compress that photo.");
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
    try {
      const id = editing.id || slugify(editing.name) || `item-${Date.now()}`;
      await saveAdminProduct({
        ...editing,
        id,
        shortDescription: editing.shortDescription || editing.description.slice(0, 180),
        alt: editing.alt || editing.name,
      });
      setEditing(null);
      await refresh();
      setNotice("Product saved.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not save that product.");
    } finally {
      setBusy(false);
    }
  }

  async function saveGallery(event: FormEvent) {
    event.preventDefault();
    if (!galleryDraft) return;
    setBusy(true);
    setAuthError("");
    try {
      const id = galleryDraft.id || `gallery-${Date.now()}`;
      await saveAdminGalleryItem({ ...galleryDraft, id });
      setGalleryDraft(null);
      await refresh();
      setNotice("Gallery photo saved.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Could not save that gallery photo.");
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
        <h1 className="page-title">This account cannot manage the bakery</h1>
        <p className="lead">Signed in as {user.email}. Only the bakery allowlist can open this page.</p>
        <button className="btn btn-secondary" type="button" onClick={() => signOut(getFirebaseServices()!.auth)}>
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
      {authError && <p className="field-error">{authError}</p>}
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
            try {
              const result = await importStaticMenu((label, percent) => setProgress({ label, percent }));
              await refresh();
              setNotice(`Imported ${result.products} products and ${result.gallery} gallery photos.`);
            } catch (error) {
              setAuthError(error instanceof Error ? error.message : "Could not import the current menu.");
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
        {products.length === 0 && <p className="muted">No Firestore products yet. Import the current menu to start.</p>}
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
                    await saveAdminProduct({ ...product, visible: product.visible === false });
                    await refresh();
                  }}
                >
                  {product.visible === false ? "Show" : "Hide"}
                </button>
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={async () => {
                    await saveAdminProduct({ ...product, available: !product.available });
                    await refresh();
                  }}
                >
                  {product.available ? "Mark sold out" : "Mark available"}
                </button>
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={async () => {
                    await deleteAdminProduct(product.id);
                    await refresh();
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
              <div className="admin-card-actions">
                <button
                  className="btn btn-danger"
                  type="button"
                  onClick={async () => {
                    await deleteAdminGalleryItem(item.id);
                    await refresh();
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
