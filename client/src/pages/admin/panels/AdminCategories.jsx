import { useCallback, useEffect, useState } from "react";
import { fetchAdminCategories, saveAdminCategory, updateAdminCategoryStatus, uploadAdminImage, resolveImageUrl } from "../../../services/api";
import { Alert, Empty, Loading, Modal, StatusPill, formatNumber } from "./AdminShared";

const blankCategory = () => ({ name: "", slug: "", parentId: "", image: "", sortOrder: "0" });

function AdminCategories({ csrfToken }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blankCategory);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try { setCategories(await fetchAdminCategories()); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(blankCategory());
    setError("");
    setShowForm(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      slug: category.slug,
      parentId: category.parent_id ? String(category.parent_id) : "",
      image: category.image || "",
      sortOrder: String(category.sort_order || 0),
    });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving || uploading) return;
    setShowForm(false);
    setEditing(null);
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadAdminImage(file, "categories", csrfToken);
      setForm((current) => ({ ...current, image: result.image }));
    } catch (uploadError) { setError(uploadError.message); }
    finally { setUploading(false); }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      parentId: form.parentId || null,
      image: form.image || null,
      sortOrder: Number(form.sortOrder),
    };
    if (!Number.isInteger(payload.sortOrder) || payload.sortOrder < 0) {
      setError("ترتیب نمایش باید یک عدد صحیح نامنفی باشد.");
      return;
    }
    setSaving(true);
    try {
      await saveAdminCategory(payload, csrfToken, editing?.id || null);
      setSuccess(editing ? "دسته‌بندی ویرایش شد." : "دسته‌بندی جدید ایجاد شد.");
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (saveError) { setError(saveError.message); }
    finally { setSaving(false); }
  };

  const toggle = async (category) => {
    const active = Number(category.is_active) !== 1;
    setError("");
    setSuccess("");
    try {
      await updateAdminCategoryStatus(category.id, active, csrfToken);
      setCategories((current) => current.map((item) =>
        item.id === category.id ? { ...item, is_active: active ? 1 : 0 } : item,
      ));
      setSuccess(active ? "دسته‌بندی فعال شد." : "دسته‌بندی غیرفعال شد.");
    } catch (requestError) { setError(requestError.message); }
  };

  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading admin-panel__heading--actions">
          <div><h2>دسته‌بندی‌های فروشگاه</h2><p>{formatNumber(categories.length)} دسته‌بندی</p></div>
          <button type="button" className="admin-button admin-button--primary" onClick={openCreate}>افزودن دسته‌بندی</button>
        </div>
        {loading ? <Loading /> : categories.length === 0 ? <Empty>هنوز دسته‌بندی ثبت نشده است.</Empty> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>عنوان</th><th>اسلاگ</th><th>والد</th><th>محصولات</th><th>ترتیب</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td><div className="admin-product-cell">
                      {category.image ? <img src={resolveImageUrl(category.image)} alt="" /> : <span className="admin-product-cell__placeholder">▤</span>}
                      <strong>{category.name}</strong>
                    </div></td>
                    <td dir="ltr">{category.slug}</td>
                    <td>{category.parent_name || "—"}</td>
                    <td>{formatNumber(category.products_count)}</td>
                    <td>{formatNumber(category.sort_order)}</td>
                    <td><StatusPill active={category.is_active} /></td>
                    <td><div className="admin-actions">
                      <button type="button" className="admin-button admin-button--small" onClick={() => openEdit(category)}>ویرایش</button>
                      <button type="button" className="admin-button admin-button--small admin-button--ghost" onClick={() => toggle(category)}>{Number(category.is_active) === 1 ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <Modal title={editing ? "ویرایش دسته‌بندی" : "دسته‌بندی جدید"} onClose={closeForm}>
          <form className="admin-form" onSubmit={submit}>
            <label>نام دسته‌بندی<input className="admin-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} required /></label>
            <label>اسلاگ انگلیسی<input className="admin-input" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} maxLength={120} required /></label>
            <label>دسته‌بندی والد<select className="admin-input" value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}><option value="">بدون والد (اصلی)</option>{categories.filter((item) => String(item.id) !== String(editing?.id)).map((item) => <option key={item.id} value={item.id} disabled={Number(item.is_active) !== 1}>{item.name}{Number(item.is_active) !== 1 ? " (غیرفعال)" : ""}</option>)}</select></label>
            <label>ترتیب نمایش<input className="admin-input" type="number" min="0" max="65535" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
            <div className="admin-upload-row">
              {form.image && <img src={resolveImageUrl(form.image)} alt="پیش‌نمایش دسته‌بندی" />}
              <label className="admin-button admin-button--small admin-upload-button">{uploading ? "در حال بارگذاری..." : "انتخاب تصویر"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadImage} hidden disabled={uploading} /></label>
              {form.image && <button type="button" className="admin-link-danger" onClick={() => setForm({ ...form, image: "" })}>حذف تصویر</button>}
            </div>
            <Alert error={error} />
            <div className="admin-form__actions">
              <button type="button" className="admin-button" onClick={closeForm} disabled={saving || uploading}>انصراف</button>
              <button type="submit" className="admin-button admin-button--primary" disabled={saving || uploading}>{saving ? "در حال ذخیره..." : "ذخیره دسته‌بندی"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default AdminCategories;
