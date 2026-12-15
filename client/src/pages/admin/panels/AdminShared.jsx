import { useEffect } from "react";

export const statusLabels = {
  awaiting_shipping: "در انتظار بررسی",
  pending_payment: "در انتظار پرداخت",
  paid: "پرداخت‌شده",
  processing: "در حال آماده‌سازی",
  shipped: "ارسال‌شده",
  delivered: "تحویل‌شده",
  cancelled: "لغوشده",
};

export const formatMoney = (value) =>
  `${Number(value || 0).toLocaleString("fa-IR")} تومان`;

export const formatNumber = (value) =>
  Number(value || 0).toLocaleString("fa-IR");

export const formatDate = (value) =>
  value
    ? new Intl.DateTimeFormat("fa-IR", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(String(value).replace(" ", "T")))
    : "—";

export function Alert({ error, success }) {
  return (
    <>
      {error && <div className="admin-alert admin-alert--error" role="alert">{error}</div>}
      {success && <div className="admin-alert admin-alert--success" role="status">{success}</div>}
    </>
  );
}

export function Loading({ children = "در حال دریافت اطلاعات..." }) {
  return <div className="admin-empty"><span className="admin-spinner" />{children}</div>;
}

export function Empty({ children = "اطلاعاتی برای نمایش وجود ندارد." }) {
  return <div className="admin-empty">{children}</div>;
}

export function Modal({ title, onClose, children, wide = false }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="admin-modal" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section
        className={`admin-modal__content ${wide ? "admin-modal__content--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="admin-modal__header">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} aria-label="بستن پنجره">×</button>
        </header>
        {children}
      </section>
    </div>
  );
}

export function StatusPill({ status, active }) {
  const isActive = active !== undefined ? Boolean(Number(active)) : status !== "cancelled";
  const label = statusLabels[status] || (isActive ? "فعال" : "غیرفعال");
  return <span className={`admin-status ${isActive ? "is-positive" : "is-negative"}`}>{label}</span>;
}
