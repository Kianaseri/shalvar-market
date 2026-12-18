import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createAdminProduct,
  fetchAdminProducts,
  resolveImageUrl,
  updateAdminProduct,
  updateAdminProductStatus,
  uploadAdminImage,
} from "../../../services/api";
import { Alert, Empty, Loading, Modal, StatusPill, formatMoney, formatNumber } from "./AdminShared";

const toEnglishDigits = (value) => String(value).replace(/[۰-۹٠-٩]/g, (digit) =>
  String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10),
);

const emptyVariant = () => ({
  id: null, sku: "", size: "", colorName: "", colorHex: "#222222",
  stock: "0", reserved_stock: 0, is_active: true,
});
const emptyForm = () => ({
  categoryId: "", name: "", slug: "", description: "", price: "",
  variants: [emptyVariant()], images: [],
});

function AdminProducts({ csrfToken, onProductsChanged }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(async () => {
    setError("");
    try {
      const result = await fetchAdminProducts();
      setProducts(result.products || []);
      setCategories(result.categories || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.slug, product.category_name]
        .some((value) => String(value || "").toLowerCase().includes(query)),
    );
  }, [products, search]);

  const startCreate = () => {
    setEditing(null);
    setShowForm(true);
    setForm({ ...emptyForm(), categoryId: String(categories[0]?.id || "") });
    setError("");
    setSuccess("");
  };

  const startEdit = (product) => {
    setEditing(product);
    setShowForm(true);
    setForm({
      categoryId: String(product.category_id),
      name: product.name || "",
      slug: product.slug || "",
      description: product.description || "",
      price: new Intl.NumberFormat("en-US").format(Number(product.price ?? 0)),
      variants: (product.variants || []).map((variant) => ({
        id: Number(variant.id),
        sku: variant.sku || "",
        size: variant.size,
        colorName: variant.color_name,
        colorHex: variant.color_hex || "#222222",
        stock: String(variant.stock),
        reserved_stock: Number(variant.reserved_stock || 0),
        is_active: Number(variant.is_active) === 1,
      })),
      images: (product.images || []).map((image) => ({
        image: image.image,
        sortOrder: Number(image.sort_order),
        isPrimary: Number(image.is_primary) === 1,
      })),
    });
    setError("");
    setSuccess("");
  };

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const updateVariant = (index, field, value) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, i) => i === index ? { ...variant, [field]: value } : variant),
    }));
  };

  const removeVariant = (index) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setUploading(true);
    setError("");
    try {
      const uploaded = [];
      for (const file of files) {
        const result = await uploadAdminImage(file, "products", csrfToken);
        uploaded.push({
          image: result.image,
          sortOrder: form.images.length + uploaded.length,
          isPrimary: form.images.length === 0 && uploaded.length === 0,
        });
      }
      setForm((current) => ({ ...current, images: [...current.images, ...uploaded] }));
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  const setPrimaryImage = (index) => {
    updateForm("images", form.images.map((image, i) => ({ ...image, isPrimary: i === index })));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedPrice = toEnglishDigits(form.price).replace(/[٬,\s]/g, "");
    const price = Number(normalizedPrice);
    const categoryId = Number(form.categoryId);
    if (!Number.isSafeInteger(price) || price < 1 || !Number.isInteger(categoryId) || categoryId < 1) {
      setError("دسته‌بندی و قیمت محصول را به‌درستی وارد کنید.");
      return;
    }
    const slug = form.slug.trim();
    if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(slug)) {
      setError("اسلاگ باید انگلیسی و شامل حروف، اعداد و خط تیره باشد.");
      return;
    }
    if (!form.name.trim()) {
      setError("نام محصول را وارد کنید.");
      return;
    }

    const variants = form.variants.map((variant) => ({
      ...(variant.id ? { id: Number(variant.id) } : {}),
      sku: variant.sku.trim() || null,
      size: variant.size.trim(),
      colorName: variant.colorName.trim(),
      colorHex: variant.colorHex,
      stock: Number(variant.stock),
      isActive: Boolean(variant.is_active),
    }));

    if (variants.length === 0 || variants.some((variant) =>
      !variant.size || !variant.colorName || !Number.isSafeInteger(variant.stock) ||
      variant.stock < 0 || variant.stock < (form.variants.find((item) => item.id === variant.id)?.reserved_stock || 0)
    )) {
      setError("حداقل یک تنوع معتبر لازم است و موجودی نباید کمتر از مقدار رزروشده باشد.");
      return;
    }

    const productData = {
      categoryId,
      name: form.name.trim(),
      slug,
      description: form.description.trim() || null,
      price,
      variants,
      images: form.images.map((image, index) => ({
        image: image.image,
        sortOrder: index,
        isPrimary: Boolean(image.isPrimary),
      })),
    };

    setSaving(true);
    try {
      if (editing) {
        await updateAdminProduct(editing.id, productData, csrfToken);
        setSuccess("محصول و تنوع‌های آن با موفقیت به‌روزرسانی شد.");
      } else {
        await createAdminProduct(productData, csrfToken);
        setSuccess("محصول جدید با موفقیت ثبت شد.");
      }
      setEditing(null);
      setShowForm(false);
      setForm(emptyForm());
      await load();
      await onProductsChanged?.();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleProduct = async (product) => {
    const next = Number(product.is_active) !== 1;
    setError("");
    setSuccess("");
    try {
      await updateAdminProductStatus(product.id, next, csrfToken);
      setProducts((current) => current.map((item) =>
        String(item.id) === String(product.id) ? { ...item, is_active: next ? 1 : 0 } : item,
      ));
      setSuccess(next ? "محصول فعال شد." : "محصول غیرفعال شد.");
      await onProductsChanged?.();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const closeForm = () => {
    if (saving || uploading) return;
    setEditing(null);
    setShowForm(false);
    setForm(emptyForm());
    setError("");
  };

  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading admin-panel__heading--actions">
          <div><h2>فهرست محصولات</h2><p>{formatNumber(products.length)} محصول در کاتالوگ</p></div>
          <button type="button" className="admin-button admin-button--primary" onClick={startCreate} disabled={!categories.length}>افزودن محصول</button>
        </div>
        <div className="admin-toolbar">
          <input className="admin-input admin-toolbar__search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجوی نام، اسلاگ یا دسته‌بندی..." />
        </div>
        {loading ? <Loading /> : filtered.length === 0 ? <Empty>محصولی با این مشخصات پیدا نشد.</Empty> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>محصول</th><th>دسته‌بندی</th><th>قیمت</th><th>تنوع فعال</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id}>
                    <td><div className="admin-product-cell">
                      {product.image ? <img src={resolveImageUrl(product.image)} alt="" /> : <span className="admin-product-cell__placeholder">◈</span>}
                      <div><strong>{product.name}</strong><small dir="ltr">{product.slug}</small></div>
                    </div></td>
                    <td>{product.category_name}</td>
                    <td>{formatMoney(product.price)}</td>
                    <td>{formatNumber(product.variants_count)}</td>
                    <td><StatusPill active={product.is_active} /></td>
                    <td><div className="admin-actions">
                      <button type="button" className="admin-button admin-button--small" onClick={() => startEdit(product)}>ویرایش</button>
                      <button type="button" className="admin-button admin-button--small admin-button--ghost" onClick={() => toggleProduct(product)}>{Number(product.is_active) === 1 ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <Modal title={editing ? "ویرایش محصول" : "افزودن محصول جدید"} onClose={closeForm} wide>
          <form className="admin-form" onSubmit={handleSubmit}>
            <div className="admin-form-grid">
              <label>نام محصول<input className="admin-input" value={form.name} onChange={(e) => updateForm("name", e.target.value)} maxLength={150} required /></label>
              <label>اسلاگ انگلیسی<input className="admin-input" dir="ltr" value={form.slug} onChange={(e) => updateForm("slug", e.target.value)} maxLength={160} required /></label>
              <label>دسته‌بندی<select className="admin-input" value={form.categoryId} onChange={(e) => updateForm("categoryId", e.target.value)} required><option value="">انتخاب دسته‌بندی</option>{categories.map((category) => <option key={category.id} value={category.id} disabled={Number(category.is_active) !== 1 && String(category.id) !== String(editing?.category_id)}>{category.name}{Number(category.is_active) !== 1 ? " (غیرفعال)" : ""}</option>)}</select></label>
              <label>قیمت به تومان<input className="admin-input" type="text" inputMode="numeric" dir="ltr" value={form.price} onChange={(e) => { const digits = toEnglishDigits(e.target.value).replace(/[^0-9]/g, ""); updateForm("price", digits ? new Intl.NumberFormat("en-US").format(Number(digits)) : ""); }} placeholder="مثلاً 1,250,000" required /></label>
            </div>
            <label>توضیحات<textarea className="admin-input" rows="3" value={form.description} onChange={(e) => updateForm("description", e.target.value)} /></label>

            <div className="admin-subsection">
              <div className="admin-subsection__heading"><h3>تنوع‌ها و موجودی</h3><button type="button" className="admin-button admin-button--small" onClick={() => updateForm("variants", [...form.variants, emptyVariant()])}>افزودن تنوع</button></div>
              {form.variants.map((variant, index) => (
                <div className="admin-variant-card" key={variant.id || `new-${index}`}>
                  <div className="admin-form-grid admin-form-grid--variant">
                    <label>سایز<input className="admin-input" value={variant.size} onChange={(e) => updateVariant(index, "size", e.target.value)} maxLength={30} required /></label>
                    <label>رنگ<input className="admin-input" value={variant.colorName} onChange={(e) => updateVariant(index, "colorName", e.target.value)} maxLength={60} required /></label>
                    <label>کد رنگ<input className="admin-input admin-color-input" type="color" value={variant.colorHex} onChange={(e) => updateVariant(index, "colorHex", e.target.value)} /></label>
                    <label>موجودی کل<input className="admin-input" type="number" min={variant.reserved_stock || 0} step="1" value={variant.stock} onChange={(e) => updateVariant(index, "stock", e.target.value)} required /></label>
                    <label>SKU<input className="admin-input" dir="ltr" value={variant.sku} onChange={(e) => updateVariant(index, "sku", e.target.value)} maxLength={80} /></label>
                    <label className="admin-checkbox-label"><input type="checkbox" checked={variant.is_active} onChange={(e) => updateVariant(index, "is_active", e.target.checked)} /> تنوع فعال باشد</label>
                  </div>
                  {variant.id && <p className="admin-muted">رزروشده: {formatNumber(variant.reserved_stock)} عدد — برای حفظ سوابق سفارش، تنوع موجود حذف نمی‌شود و می‌توان آن را غیرفعال کرد.</p>}
                  {!variant.id && form.variants.length > 1 && <button type="button" className="admin-link-danger" onClick={() => removeVariant(index)}>حذف تنوع جدید</button>}
                </div>
              ))}
            </div>

            <div className="admin-subsection">
              <div className="admin-subsection__heading"><h3>تصاویر محصول</h3><label className="admin-button admin-button--small admin-upload-button">{uploading ? "در حال بارگذاری..." : "بارگذاری تصویر"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleImageUpload} disabled={uploading} hidden /></label></div>
              <p className="admin-muted">فرمت‌های JPG، PNG و WebP؛ حداکثر ۵ مگابایت برای هر تصویر.</p>
              <div className="admin-image-grid">
                {form.images.map((image, index) => (
                  <div className={`admin-image-item ${image.isPrimary ? "is-primary" : ""}`} key={`${image.image}-${index}`}>
                    <img src={resolveImageUrl(image.image)} alt={`تصویر محصول ${index + 1}`} />
                    <div><button type="button" onClick={() => setPrimaryImage(index)}>{image.isPrimary ? "تصویر اصلی" : "انتخاب به‌عنوان اصلی"}</button><button type="button" className="admin-link-danger" onClick={() => updateForm("images", form.images.filter((_, i) => i !== index))}>حذف</button></div>
                  </div>
                ))}
              </div>
            </div>

            <Alert error={error} />
            <div className="admin-form__actions">
              <button type="button" className="admin-button" onClick={closeForm} disabled={saving || uploading}>انصراف</button>
              <button type="submit" className="admin-button admin-button--primary" disabled={saving || uploading}>{saving ? "در حال ذخیره..." : "ذخیره محصول"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default AdminProducts;
