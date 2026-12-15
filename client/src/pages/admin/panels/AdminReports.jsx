import { useCallback, useEffect, useState } from "react";
import { fetchAdminReports } from "../../../services/api";
import {
  Alert,
  Empty,
  Loading,
  formatMoney,
  formatNumber,
  statusLabels,
} from "./AdminShared";

const today = new Date();
const dateString = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function AdminReports() {
  const [to, setTo] = useState(dateString(today));
  const [from, setFrom] = useState(
    dateString(new Date(today.getFullYear(), today.getMonth(), 1)),
  );
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setReport(await fetchAdminReports(from, to));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="admin-section">
      <Alert error={error} />
      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div>
            <h2>گزارش عملکرد فروشگاه</h2>
            <p>گزارش بر اساس تاریخ ثبت سفارش‌ها</p>
          </div>
        </div>
        <div className="admin-report-filters">
          <label>
            از تاریخ
            <input
              className="admin-input"
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
          </label>
          <label>
            تا تاریخ
            <input
              className="admin-input"
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="admin-button admin-button--primary"
            onClick={load}
            disabled={loading}
          >
            به‌روزرسانی گزارش
          </button>
        </div>
      </section>
      {loading ? (
        <Loading />
      ) : (
        report && (
          <>
            <div className="admin-stat-grid admin-stat-grid--compact">
              <article className="admin-stat-card">
                <p>درآمد تأییدشده</p>
                <strong>{formatMoney(report.summary?.revenue)}</strong>
                <small>سفارش‌های پرداخت‌شده و نهایی</small>
              </article>
              <article className="admin-stat-card">
                <p>کل سفارش‌ها</p>
                <strong>{formatNumber(report.summary?.orders_count)}</strong>
                <small>در بازه انتخاب‌شده</small>
              </article>
              <article className="admin-stat-card">
                <p>سفارش‌های تأییدشده</p>
                <strong>
                  {formatNumber(report.summary?.paid_orders_count)}
                </strong>
                <small>شامل پرداخت‌شده تا تحویل</small>
              </article>
              <article className="admin-stat-card">
                <p>میانگین مبلغ سفارش</p>
                <strong>
                  {formatMoney(report.summary?.average_order_value)}
                </strong>
                <small>
                  {formatNumber(report.summary?.cancelled_count)} سفارش لغوشده
                </small>
              </article>
            </div>

            <section className="admin-panel">
              <div className="admin-panel__heading">
                <div>
                  <h2>روند فروش روزانه</h2>
                  <p>درآمد سفارش‌های تأییدشده در هر روز</p>
                </div>
              </div>
              {report.daily?.length ? (
                <div className="admin-sales-list">
                  {report.daily.map((day) => {
                    const max = Math.max(
                      ...report.daily.map((item) => Number(item.revenue)),
                      1,
                    );
                    return (
                      <div className="admin-sales-row" key={day.sale_date}>
                        <span>
                          {new Intl.DateTimeFormat("fa-IR", {
                            dateStyle: "medium",
                          }).format(new Date(`${day.sale_date}T12:00:00`))}
                        </span>
                        <div className="admin-sales-row__track">
                          <span
                            style={{
                              width: `${Math.max(3, (Number(day.revenue) / max) * 100)}%`,
                            }}
                          />
                        </div>
                        <strong>{formatMoney(day.revenue)}</strong>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty>در این بازه سفارشی ثبت نشده است.</Empty>
              )}
            </section>

            <div className="admin-grid-two">
              <section className="admin-panel">
                <div className="admin-panel__heading">
                  <div>
                    <h2>محصولات پرفروش</h2>
                    <p>بر اساس تعداد فروش تأییدشده</p>
                  </div>
                </div>
                {report.topProducts?.length ? (
                  <div className="admin-ranking-list">
                    {report.topProducts.map((item, index) => (
                      <div
                        className="admin-ranking-item"
                        key={`${item.product_name}-${index}`}
                      >
                        <span className="admin-ranking-item__number">
                          {formatNumber(index + 1)}
                        </span>
                        <div>
                          <strong>{item.product_name}</strong>
                          <small>{formatNumber(item.quantity)} عدد</small>
                        </div>
                        <b>{formatMoney(item.gross_sales)}</b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty>داده فروش کافی نیست.</Empty>
                )}
              </section>
              <section className="admin-panel">
                <div className="admin-panel__heading">
                  <div>
                    <h2>وضعیت سفارش‌ها</h2>
                    <p>توزیع سفارش‌ها در بازه انتخابی</p>
                  </div>
                </div>
                {report.statuses?.length ? (
                  <div className="admin-ranking-list">
                    {report.statuses.map((item) => (
                      <div className="admin-ranking-item" key={item.status}>
                        <div>
                          <strong>
                            {statusLabels[item.status] || item.status}
                          </strong>
                        </div>
                        <b>{formatNumber(item.count)} سفارش</b>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty>داده‌ای موجود نیست.</Empty>
                )}
              </section>
            </div>
          </>
        )
      )}
    </div>
  );
}

export default AdminReports;
