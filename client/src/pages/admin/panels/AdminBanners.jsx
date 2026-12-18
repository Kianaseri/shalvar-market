import { useCallback, useEffect, useState } from "react";
import { fetchAdminBanners, saveAdminBanner, updateAdminBannerStatus, deleteAdminBanner, uploadAdminImage, resolveImageUrl } from "../../../services/api";
import { Alert, Empty, Loading, Modal, StatusPill, formatNumber } from "./AdminShared";

const blank = () => ({ image: "", link: "", sortOrder: "0" });

function AdminBanners({ csrfToken }) {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try { setBanners(await fetchAdminBanners()); }
    catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm(blank());
    setError("");
    setShowForm(true);
  };

  const openEdit = (banner) => {
    setEditing(banner);
    setForm({ image: banner.image, link: banner.link || "", sortOrder: String(banner.sort_order || 0) });
    setError("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving || uploading) return;
    setShowForm(false);
    setEditing(null);
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await uploadAdminImage(file, "banners", csrfToken);
      setForm((current) => ({ ...current, image: result.image }));
    } catch (uploadError) { setError(uploadError.message); }
    finally { setUploading(false); }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const payload = { image: form.image, link: form.link.trim() || null, sortOrder: Number(form.sortOrder) };
    if (!payload.image || !Number.isInteger(payload.sortOrder) || payload.sortOrder < 0) {
      setError("تصویر و ترتیب معتبر برای بنر انتخاب کنید.");
      return;
    }
    setSaving(true);
    try {
      await saveAdminBanner(payload, csrfToken, editing?.id || null);
      setSuccess(editing ? "بنر ویرایش شد." : "بنر جدید ثبت شد.");
      setShowForm(false);
      setEditing(null);
      await load();
    } catch (saveError) { setError(saveError.message); }
    finally { setSaving(false); }
  };

  const toggle = async (banner) => {
    const next = Number(banner.is_active) !== 1;
    setError("");
    setSuccess("");
    try {
      await updateAdminBannerStatus(banner.id, next, csrfToken);
      setBanners((current) => current.map((item) => item.id === banner.id ? { ...item, is_active: next ? 1 : 0 } : item));
      setSuccess(next ? "بنر فعال شد." : "بنر غیرفعال شد.");
    } catch (requestError) { setError(requestError.message); }
  };

  const remove = async (banner) => {
    const confirmed = window.confirm(`آیا از حذف بنر شماره ${banner.id} مطمئن هستید؟ این عملیات قابل بازگشت نیست.`);
    if (!confirmed) return;

    setDeletingId(banner.id);
    setError("");
    setSuccess("");
    try {
      await deleteAdminBanner(banner.id, csrfToken);
      setBanners((current) => current.filter((item) => item.id !== banner.id));
      setSuccess("بنر با موفقیت حذف شد.");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading admin-panel__heading--actions">
          <div><h2>بنرهای صفحه اصلی</h2><p>{formatNumber(banners.length)} بنر ثبت‌شده</p></div>
          <button type="button" className="admin-button admin-button--primary" onClick={openCreate} disabled={banners.length >= 5}>افزودن بنر</button>
        </div>
        {loading ? <Loading /> : banners.length === 0 ? <Empty>هنوز بنری ثبت نشده است.</Empty> : (
          <div className="admin-banner-grid">
            {banners.map((banner) => (
              <article className="admin-banner-card" key={banner.id}>
                <img src={resolveImageUrl(banner.image)} alt="" />
                <div className="admin-banner-card__body">
                  <div><strong>بنر #{formatNumber(banner.id)}</strong><StatusPill active={banner.is_active} /></div>
                  <small>{banner.link || "بدون لینک"}</small>
                  <small>ترتیب نمایش: {formatNumber(banner.sort_order)}</small>
                  <div className="admin-actions">
                    <button type="button" className="admin-button admin-button--small" onClick={() => openEdit(banner)}>ویرایش</button>
                    <button type="button" className="admin-button admin-button--small admin-button--ghost" onClick={() => toggle(banner)}>{Number(banner.is_active) === 1 ? "غیرفعال‌سازی" : "فعال‌سازی"}</button>
                    <button type="button" className="admin-button admin-button--small admin-button--ghost" onClick={() => remove(banner)} disabled={deletingId === banner.id}>{deletingId === banner.id ? "در حال حذف..." : "حذف"}</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
      {showForm && <Modal title={editing ? "ویرایش بنر" : "افزودن بنر"} onClose={closeForm}>
        <form className="admin-form" onSubmit={submit}>
          {form.image && <img className="admin-banner-preview" src={resolveImageUrl(form.image)} alt="پیش‌نمایش بنر" />}
          <label className="admin-button admin-button--small admin-upload-button">{uploading ? "در حال بارگذاری..." : "انتخاب تصویر بنر"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} hidden disabled={uploading} /></label>
          <label>لینک مقصد (اختیاری)<input className="admin-input" type="url" dir="ltr" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} maxLength={500} placeholder="https://example.com" /></label>
          <label>ترتیب نمایش<input className="admin-input" type="number" min="0" max="65535" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></label>
          <Alert error={error} />
          <div className="admin-form__actions"><button type="button" className="admin-button" onClick={closeForm} disabled={saving || uploading}>انصراف</button><button type="submit" className="admin-button admin-button--primary" disabled={saving || uploading}>{saving ? "در حال ذخیره..." : "ذخیره بنر"}</button></div>
        </form>
      </Modal>}
    </div>
  );
}

export default AdminBanners;
