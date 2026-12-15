import { useEffect, useState } from "react";
import { fetchAdminDashboard } from "../../../services/api";
import { Empty, Loading, formatDate, formatMoney, formatNumber, statusLabels } from "./AdminShared";

function AdminOverview({ onNavigate }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminDashboard()
      .then((result) => { if (active) setData(result); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <Loading />;
  if (error) return <div className="admin-alert admin-alert--error">{error}</div>;
  if (!data) return <Empty />;

  const summary = data.summary || {};
  const cards = [
    { label: "مجموع فروش تأییدشده", value: formatMoney(summary.revenue), hint: "پرداخت‌شده و سفارش‌های نهایی", icon: "↗" },
    { label: "کل سفارش‌ها", value: formatNumber(summary.orders_count), hint: `${formatNumber(summary.pending_orders_count)} سفارش در انتظار`, icon: "▣" },
    { label: "محصولات فعال", value: formatNumber(summary.active_products_count), hint: `${formatNumber(summary.products_count)} محصول ثبت‌شده`, icon: "◈" },
    { label: "مشتریان", value: formatNumber(summary.customers_count), hint: "بر اساس شماره تماس سفارش‌ها", icon: "♙" },
    { label: "موجودی رو به اتمام", value: formatNumber(summary.low_stock_count), hint: "تنوع با موجودی قابل فروش حداکثر ۵", icon: "!" },
    { label: "سفارش‌های تحویل‌شده", value: formatNumber(summary.delivered_orders_count), hint: `${formatNumber(summary.categories_count)} دسته‌بندی ثبت‌شده`, icon: "✓" },
  ];

  return (
    <div className="admin-section">
      <div className="admin-stat-grid">
        {cards.map((card) => (
          <article className="admin-stat-card" key={card.label}>
            <span className="admin-stat-card__icon">{card.icon}</span>
            <p>{card.label}</p>
            <strong>{card.value}</strong>
            <small>{card.hint}</small>
          </article>
        ))}
      </div>

      <div className="admin-grid-two">
        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div><h2>آخرین سفارش‌ها</h2><p>جدیدترین سفارش‌های ثبت‌شده</p></div>
            <button type="button" className="admin-text-button" onClick={() => onNavigate("orders")}>همه سفارش‌ها</button>
          </div>
          {data.recentOrders?.length ? (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>کد سفارش</th><th>مشتری</th><th>مبلغ</th><th>وضعیت</th><th>تاریخ</th></tr></thead>
                <tbody>
                  {data.recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.public_code}</strong></td>
                      <td>{order.customer_name}<small>{order.customer_phone}</small></td>
                      <td>{formatMoney(order.total)}</td>
                      <td><span className={`admin-status ${order.status === "cancelled" ? "is-negative" : "is-neutral"}`}>{statusLabels[order.status] || order.status}</span></td>
                      <td>{formatDate(order.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty>هنوز سفارشی ثبت نشده است.</Empty>}
        </section>

        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div><h2>پرفروش‌ترین محصولات</h2><p>بر اساس تعداد فروش ثبت‌شده</p></div>
            <button type="button" className="admin-text-button" onClick={() => onNavigate("reports")}>گزارش کامل</button>
          </div>
          {data.topProducts?.length ? (
            <div className="admin-ranking-list">
              {data.topProducts.map((product, index) => (
                <div className="admin-ranking-item" key={`${product.product_name}-${index}`}>
                  <span className="admin-ranking-item__number">{formatNumber(index + 1)}</span>
                  <div><strong>{product.product_name}</strong><small>{formatNumber(product.quantity)} عدد فروخته‌شده</small></div>
                  <b>{formatMoney(product.revenue)}</b>
                </div>
              ))}
            </div>
          ) : <Empty>هنوز فروش تأییدشده‌ای ثبت نشده است.</Empty>}
        </section>
      </div>

      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div><h2>فروش روزانه</h2><p>مجموع سفارش‌های پرداخت‌شده در هفت روز اخیر</p></div>
          <button type="button" className="admin-text-button" onClick={() => onNavigate("reports")}>مشاهده گزارش‌ها</button>
        </div>
        {data.sales?.length ? (
          <div className="admin-sales-list">
            {data.sales.map((day) => (
              <div className="admin-sales-row" key={day.sale_date}>
                <span>{new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(new Date(`${day.sale_date}T12:00:00`))}</span>
                <div className="admin-sales-row__track"><span style={{ width: `${Math.max(3, (Number(day.amount) / Math.max(...data.sales.map((item) => Number(item.amount)), 1)) * 100)}%` }} /></div>
                <strong>{formatMoney(day.amount)}</strong>
              </div>
            ))}
          </div>
        ) : <Empty>در این بازه فروش تأییدشده‌ای وجود ندارد.</Empty>}
      </section>
    </div>
  );
}

export default AdminOverview;
