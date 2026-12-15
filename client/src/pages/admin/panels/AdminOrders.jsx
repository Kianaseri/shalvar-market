import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchAdminOrder,
  fetchAdminOrders,
  updateAdminOrderStatus,
} from "../../../services/api";
import {
  Alert,
  Empty,
  Loading,
  Modal,
  formatDate,
  formatMoney,
  formatNumber,
  statusLabels,
} from "./AdminShared";

const transitions = {
  awaiting_shipping: ["pending_payment", "paid", "cancelled"],
  pending_payment: ["paid", "cancelled"],
  paid: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

function AdminOrders({ csrfToken }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [shippingCost, setShippingCost] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      setOrders(await fetchAdminOrders({ search, status }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    load();
  }, [load]);

  const openOrder = async (order) => {
    setError("");
    try {
      const detail = await fetchAdminOrder(order.id);
      setSelected(detail);
      setNextStatus(transitions[detail.status]?.[0] || "");
      setNote("");
      setShippingCost(
        detail.shipping_cost == null ? "" : String(detail.shipping_cost),
      );
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const closeOrder = () => setSelected(null);

  const availableTransitions = useMemo(
    () => (selected ? transitions[selected.status] || [] : []),
    [selected],
  );

  const saveStatus = async (event) => {
    event.preventDefault();
    if (!selected) return;
    const shippingChanged =
      shippingCost.trim() !== "" &&
      (selected.shipping_cost == null ||
        Number(shippingCost) !== Number(selected.shipping_cost));
    if (!nextStatus && !shippingChanged) return;
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const payload = {};
      if (nextStatus) payload.status = nextStatus;
      if (shippingChanged) payload.shippingCost = Number(shippingCost);
      payload.note = note;
      await updateAdminOrderStatus(selected.id, payload, csrfToken);
      setSuccess(
        nextStatus
          ? `وضعیت سفارش ${selected.public_code} به «${statusLabels[nextStatus]}» تغییر کرد.`
          : `هزینه ارسال سفارش ${selected.public_code} ثبت شد.`,
      );
      setSelected(null);
      await load();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-section">
      <Alert error={error} success={success} />
      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>مدیریت سفارش‌ها</h2>
            <p>مشاهده سفارش‌ها و مدیریت چرخه ارسال</p>
          </div>
        </div>
        <div className="admin-toolbar">
          <input
            className="admin-input admin-toolbar__search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="جست‌وجو با کد سفارش، نام یا شماره تماس..."
          />
          <select
            className="admin-input admin-toolbar__filter"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">همه وضعیت‌ها</option>
            {Object.entries(statusLabels).map(([key, label]) => (
              <option value={key} key={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
        {loading ? (
          <Loading />
        ) : orders.length === 0 ? (
          <Empty>سفارشی با این مشخصات پیدا نشد.</Empty>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>کد سفارش</th>
                  <th>مشتری</th>
                  <th>مبلغ</th>
                  <th>وضعیت</th>
                  <th>تاریخ ثبت</th>
                  <th>عملیات</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.public_code}</strong>
                    </td>
                    <td>
                      {order.customer_name}
                      <small>{order.customer_phone}</small>
                    </td>
                    <td>
                      {formatMoney(
                        order.payable_total ?? order.total ?? order.subtotal,
                      )}
                    </td>
                    <td>
                      <span
                        className={`admin-status ${order.status === "cancelled" ? "is-negative" : order.status === "delivered" ? "is-positive" : "is-neutral"}`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>
                    <td>{formatDate(order.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="admin-button admin-button--small"
                        onClick={() => openOrder(order)}
                      >
                        جزئیات
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selected && (
        <Modal
          title={`جزئیات سفارش ${selected.public_code}`}
          onClose={closeOrder}
          wide
        >
          <div className="admin-order-summary">
            <div>
              <small>مشتری</small>
              <strong>{selected.customer_name}</strong>
            </div>
            <div>
              <small>شماره تماس</small>
              <strong dir="ltr">{selected.customer_phone}</strong>
            </div>
            <div>
              <small>وضعیت فعلی</small>
              <strong>{statusLabels[selected.status]}</strong>
            </div>
            <div>
              <small>تاریخ ثبت</small>
              <strong>{formatDate(selected.created_at)}</strong>
            </div>
          </div>
          <section className="admin-detail-block">
            <h3>اقلام سفارش</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>سایز / رنگ</th>
                    <th>قیمت واحد</th>
                    <th>تعداد</th>
                    <th>جمع</th>
                  </tr>
                </thead>
                <tbody>
                  {(selected.items || []).map((item) => (
                    <tr key={item.id}>
                      <td>{item.product_name}</td>
                      <td>
                        {item.size} / {item.color_name}
                      </td>
                      <td>{formatMoney(item.unit_price)}</td>
                      <td>{formatNumber(item.quantity)}</td>
                      <td>{formatMoney(item.line_total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="admin-order-total">
              <span>جمع اقلام</span>
              <strong>{formatMoney(selected.subtotal)}</strong>
            </div>
            <div className="admin-order-total">
              <span>هزینه ارسال</span>
              <strong>
                {selected.shipping_cost == null
                  ? "تعیین‌نشده"
                  : formatMoney(selected.shipping_cost)}
              </strong>
            </div>
            <div className="admin-order-total admin-order-total--grand">
              <span>مبلغ نهایی</span>
              <strong>
                {formatMoney(selected.total ?? selected.subtotal)}
              </strong>
            </div>
          </section>
          <section className="admin-detail-block">
            <h3>اطلاعات ارسال</h3>
            <p>
              {selected.province}، {selected.city}، {selected.address}
            </p>
            {selected.postal_code && <p>کد پستی: {selected.postal_code}</p>}
            {selected.note && <p>یادداشت مشتری: {selected.note}</p>}
          </section>
          {selected.payments?.length > 0 && (
            <section className="admin-detail-block">
              <h3>پرداخت‌ها</h3>
              {selected.payments.map((payment) => (
                <p key={payment.id}>
                  درگاه: {payment.gateway} — وضعیت: {payment.status} — مبلغ:{" "}
                  {formatMoney(payment.amount)}{" "}
                  {payment.reference_id
                    ? `— کد پیگیری: ${payment.reference_id}`
                    : ""}
                </p>
              ))}
            </section>
          )}
          <section className="admin-detail-block">
            <h3>تاریخچه وضعیت</h3>
            {selected.history?.length ? (
              selected.history.map((item, index) => (
                <div
                  className="admin-history-item"
                  key={`${item.created_at}-${index}`}
                >
                  <strong>
                    {statusLabels[item.to_status] || item.to_status}
                  </strong>
                  <span>
                    {formatDate(item.created_at)} — {item.admin_name || "سیستم"}
                  </span>
                  {item.note && <p>{item.note}</p>}
                </div>
              ))
            ) : (
              <p className="admin-muted">تغییر وضعیت قبلی ثبت نشده است.</p>
            )}
          </section>
          {(availableTransitions.length > 0 ||
            !["shipped", "delivered", "cancelled"].includes(
              selected.status,
            )) && (
            <form
              className="admin-form admin-order-status-form"
              onSubmit={saveStatus}
            >
              <h3>مدیریت سفارش</h3>
              {availableTransitions.length > 0 && (
                <label>
                  وضعیت جدید
                  <select
                    className="admin-input"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    <option value="">بدون تغییر وضعیت</option>
                    {availableTransitions.map((key) => (
                      <option value={key} key={key}>
                        {statusLabels[key]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {!["shipped", "delivered", "cancelled"].includes(
                selected.status,
              ) && (
                <label>
                  هزینه ارسال (تومان)
                  <input
                    className="admin-input"
                    type="number"
                    min="0"
                    step="1"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(e.target.value)}
                    placeholder="هزینه ارسال را وارد کنید"
                  />
                </label>
              )}
              <label>
                یادداشت مدیر (اختیاری)
                <textarea
                  className="admin-input"
                  rows="2"
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              {nextStatus === "shipped" && (
                <p className="admin-warning">
                  با ثبت ارسال، موجودی کالا از انبار کسر و رزرو آن آزاد می‌شود.
                </p>
              )}
              {nextStatus === "cancelled" && (
                <p className="admin-warning">
                  با لغو سفارش، موجودی رزروشده اقلام آزاد می‌شود.
                </p>
              )}
              <button
                className="admin-button admin-button--primary"
                type="submit"
                disabled={
                  saving ||
                  (!nextStatus &&
                    (shippingCost.trim() === "" ||
                      (selected.shipping_cost != null &&
                        Number(shippingCost) ===
                          Number(selected.shipping_cost))))
                }
              >
                {saving ? "در حال ذخیره..." : "ذخیره تغییرات سفارش"}
              </button>
            </form>
          )}
          {availableTransitions.length === 0 &&
            ["shipped", "delivered", "cancelled"].includes(selected.status) && (
              <p className="admin-muted">
                این سفارش در وضعیت نهایی قرار دارد و تغییر دیگری برای آن مجاز
                نیست.
              </p>
            )}
        </Modal>
      )}
    </div>
  );
}

export default AdminOrders;
