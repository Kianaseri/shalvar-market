import { useCallback, useEffect, useMemo, useState } from "react";
import { adjustAdminInventory, fetchAdminInventory } from "../../../services/api";
import { Alert, Empty, Loading, Modal, formatDate, formatNumber } from "./AdminShared";

function AdminInventory({ csrfToken }) {
  const [variants, setVariants] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [stock, setStock] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    try {
      const result = await fetchAdminInventory(search);
      setVariants(result.variants || []);
      setMovements(result.movements || []);
    } catch (requestError) { setError(requestError.message); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const lowStock = useMemo(() => variants.filter((item) => Number(item.available_stock) <= 5 && Number(item.is_active) === 1), [variants]);

  const openAdjust = (variant) => {
    setSelected(variant);
    setStock(String(variant.stock));
    setNote("");
    setError("");
  };

  const save = async (event) => {
    event.preventDefault();
    const nextStock = Number(stock);
    if (!Number.isSafeInteger(nextStock) || nextStock < Number(selected.reserved_stock)) {
      setError("موجودی جدید باید عدد صحیح و حداقل برابر با موجودی رزروشده باشد.");
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await adjustAdminInventory({
        variantId: Number(selected.variant_id),
        stock: nextStock,
        note: note.trim(),
      }, csrfToken);
      setSuccess(`موجودی «${selected.product_name}» به‌روزرسانی شد.`);
      setSelected(null);
      await load();
    } catch (requestError) { setError(requestError.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading"><div><h2>انبار و موجودی</h2><p>موجودی کل، رزروشده و قابل فروش هر تنوع</p></div><span className="admin-counter-warning">{formatNumber(lowStock.length)} مورد رو به اتمام</span></div>
        <div className="admin-toolbar"><input className="admin-input admin-toolbar__search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جست‌وجوی محصول، SKU، سایز یا رنگ..." /></div>
        {loading ? <Loading /> : variants.length === 0 ? <Empty>تنوعی برای نمایش وجود ندارد.</Empty> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>محصول</th><th>SKU</th><th>سایز / رنگ</th><th>موجودی کل</th><th>رزروشده</th><th>قابل فروش</th><th>وضعیت</th><th>عملیات</th></tr></thead>
              <tbody>{variants.map((item) => (
                <tr key={item.variant_id}>
                  <td><strong>{item.product_name}</strong></td>
                  <td dir="ltr">{item.sku || "—"}</td>
                  <td><span className="admin-color-dot" style={{ backgroundColor: item.color_hex }} />{item.size} / {item.color_name}</td>
                  <td>{formatNumber(item.stock)}</td><td>{formatNumber(item.reserved_stock)}</td>
                  <td><strong className={Number(item.available_stock) <= 5 ? "admin-text-danger" : ""}>{formatNumber(item.available_stock)}</strong></td>
                  <td>{Number(item.is_active) === 1 ? "فعال" : "غیرفعال"}</td>
                  <td><button type="button" className="admin-button admin-button--small" onClick={() => openAdjust(item)}>اصلاح موجودی</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-panel">
        <div className="admin-panel__heading"><div><h2>آخرین تغییرات انبار</h2><p>سوابق ثبت‌شده اصلاح موجودی</p></div></div>
        {movements.length ? (
          <div className="admin-table-wrap"><table className="admin-table">
            <thead><tr><th>محصول</th><th>تنوع</th><th>موجودی قبلی</th><th>موجودی جدید</th><th>تغییر</th><th>مدیر</th><th>تاریخ</th><th>یادداشت</th></tr></thead>
            <tbody>{movements.map((item) => <tr key={item.id}>
              <td>{item.product_name_snapshot}</td><td>{item.variant_snapshot}</td><td>{formatNumber(item.previous_stock)}</td><td>{formatNumber(item.new_stock)}</td>
              <td className={Number(item.change_amount) < 0 ? "admin-text-danger" : "admin-text-success"}>{Number(item.change_amount) > 0 ? "+" : ""}{formatNumber(item.change_amount)}</td>
              <td>{item.admin_name || "—"}</td><td>{formatDate(item.created_at)}</td><td>{item.note || "—"}</td>
            </tr>)}</tbody>
          </table></div>
        ) : <Empty>هنوز تغییری در موجودی ثبت نشده است.</Empty>}
      </section>

      {selected && <Modal title="اصلاح موجودی انبار" onClose={() => setSelected(null)}>
        <form className="admin-form" onSubmit={save}>
          <div className="admin-readonly-card"><strong>{selected.product_name}</strong><span>{selected.size} / {selected.color_name}</span><small>موجودی رزروشده: {formatNumber(selected.reserved_stock)}</small></div>
          <label>موجودی کل جدید<input className="admin-input" type="number" min={selected.reserved_stock} step="1" value={stock} onChange={(e) => setStock(e.target.value)} required /></label>
          <label>دلیل اصلاح موجودی<textarea className="admin-input" rows="3" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="مثلاً ورود بار جدید، اصلاح شمارش انبار..." /></label>
          <Alert error={error} />
          <div className="admin-form__actions"><button type="button" className="admin-button" onClick={() => setSelected(null)} disabled={saving}>انصراف</button><button type="submit" className="admin-button admin-button--primary" disabled={saving}>{saving ? "در حال ذخیره..." : "ثبت موجودی جدید"}</button></div>
        </form>
      </Modal>}
    </div>
  );
}

export default AdminInventory;
