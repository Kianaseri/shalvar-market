import { useCallback, useEffect, useState } from "react";
import { fetchAdminCategories, saveAdminCategory, uploadAdminImage, resolveImageUrl } from "../../../services/api";
import { Alert, Empty, Loading, Modal, StatusPill, formatNumber } from "./AdminShared";

function AdminCategories({ csrfToken }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", parentId: "", image: "", sortOrder: "0" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try { setCategories(await fetchAdminCategories()); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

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



  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading admin-panel__heading--actions">
          <div><h2>دسته‌بندی‌های فروشگاه</h2><p>{formatNumber(categories.length)} دسته‌بندی</p></div>
          <p>دسته‌بندی‌های اصلی فروشگاه: شلوار و لباس</p>
        </div>
        {loading ? <Loading /> : categories.length === 0 ? <Empty>هنوز دسته‌بندی ثبت نشده است.</Empty> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>عنوان</th><th>اسلاگ</th><th>محصولات</th><th>ترتیب</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td><div className="admin-product-cell">
                      {category.image ? <img src={resolveImageUrl(category.image)} alt="" /> : <span className="admin-product-cell__placeholder">▤</span>}
                      <strong>{category.name}</strong>
                    </div></td>
                    <td dir="ltr">{category.slug}</td>
                    
                    <td>{formatNumber(category.products_count)}</td>
                    <td>{formatNumber(category.sort_order)}</td>
                    <td><StatusPill active={category.is_active} /></td>
                    <td><div className="admin-actions">
                      <button type="button" className="admin-button admin-button--small" onClick={() => openEdit(category)}>ویرایش</button>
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
