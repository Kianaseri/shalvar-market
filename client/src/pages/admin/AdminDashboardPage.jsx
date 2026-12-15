import { useState } from "react";
import { Link } from "react-router-dom";
import AdminOverview from "./panels/AdminOverview";
import AdminProducts from "./panels/AdminProducts";
import AdminCategories from "./panels/AdminCategories";
import AdminOrders from "./panels/AdminOrders";
import AdminInventory from "./panels/AdminInventory";
import AdminCustomers from "./panels/AdminCustomers";
import AdminReports from "./panels/AdminReports";
import AdminBanners from "./panels/AdminBanners";
import { changeAdminPassword } from "../../services/api";
import { Alert, Modal } from "./panels/AdminShared";
import "./AdminPages.css";

const sections = [
  { id: "overview", label: "نمای کلی", icon: "▦" },
  { id: "products", label: "محصولات", icon: "◈" },
  { id: "categories", label: "دسته‌بندی‌ها", icon: "▤" },
  { id: "orders", label: "سفارش‌ها", icon: "▣" },
  { id: "inventory", label: "انبار و موجودی", icon: "▥" },
  { id: "customers", label: "مشتریان", icon: "♙" },
  { id: "reports", label: "گزارش‌ها", icon: "▧" },
  { id: "banners", label: "بنرها", icon: "▱" },
];

function AdminDashboardPage({
  admin,
  csrfToken,
  onLogout,
  onPasswordChanged,
  onProductsChanged,
}) {
  const [activeSection, setActiveSection] = useState("overview");
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleLogout = async () => {
    setLogoutError("");
    setLoggingOut(true);
    try {
      await onLogout();
    } catch (error) {
      setLogoutError(error.message || "خروج از حساب ناموفق بود.");
      setLoggingOut(false);
    }
  };

  const closePasswordForm = () => {
    if (passwordSaving) return;
    setShowPasswordForm(false);
    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordError("");
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("تکرار رمز عبور با رمز جدید مطابقت ندارد.");
      return;
    }

    setPasswordSaving(true);
    try {
      const result = await changeAdminPassword(
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        csrfToken,
      );
      onPasswordChanged?.(result.csrfToken);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setShowPasswordForm(false);
      setPasswordSuccess("رمز عبور با موفقیت تغییر کرد.");
    } catch (requestError) {
      setPasswordError(requestError.message);
    } finally {
      setPasswordSaving(false);
    }
  };

  const sectionProps = { csrfToken, onProductsChanged };

  const renderSection = () => {
    switch (activeSection) {
      case "products":
        return <AdminProducts {...sectionProps} />;
      case "categories":
        return <AdminCategories {...sectionProps} />;
      case "orders":
        return <AdminOrders csrfToken={csrfToken} />;
      case "inventory":
        return <AdminInventory csrfToken={csrfToken} />;
      case "customers":
        return <AdminCustomers />;
      case "reports":
        return <AdminReports />;
      case "banners":
        return <AdminBanners csrfToken={csrfToken} />;
      default:
        return <AdminOverview onNavigate={setActiveSection} />;
    }
  };

  return (
    <main className="admin-dashboard" dir="rtl">
      <header className="admin-topbar">
        <Link
          to="/admin"
          className="admin-brand"
          onClick={() => setActiveSection("overview")}
        >
          <span className="admin-brand__mark">ش</span>
          <span>
            شالوار مارکت<small>مدیریت فروشگاه</small>
          </span>
        </Link>
        <div className="admin-topbar__account">
          <div className="admin-topbar__user">
            <span className="admin-topbar__avatar">
              {(admin?.name || "م").slice(0, 1)}
            </span>
            <span>{admin?.name || "مدیر فروشگاه"}</span>
          </div>
          <button
            type="button"
            className="admin-button admin-button--small"
            onClick={() => {
              setPasswordError("");
              setPasswordSuccess("");
              setShowPasswordForm(true);
            }}
          >
            تغییر رمز
          </button>
          <button
            type="button"
            className="admin-logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "در حال خروج..." : "خروج"}
          </button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar" aria-label="منوی مدیریت">
          <div className="admin-sidebar__caption">مدیریت فروشگاه</div>
          <nav>
            {sections.map((section) => (
              <button
                type="button"
                key={section.id}
                className={`admin-nav-item ${activeSection === section.id ? "is-active" : ""}`}
                onClick={() => setActiveSection(section.id)}
                aria-current={activeSection === section.id ? "page" : undefined}
              >
                <span className="admin-nav-item__icon" aria-hidden="true">
                  {section.icon}
                </span>
                {section.label}
              </button>
            ))}
          </nav>
          <a
            className="admin-sidebar__store"
            href="/"
            target="_blank"
            rel="noreferrer"
          >
            مشاهده فروشگاه <span aria-hidden="true">↗</span>
          </a>
        </aside>

        <section className="admin-main">
          <div className="admin-page-heading">
            <div>
              <p>پنل مدیریت</p>
              <h1>
                {
                  sections.find((section) => section.id === activeSection)
                    ?.label
                }
              </h1>
            </div>
            <span className="admin-page-heading__date">
              {new Intl.DateTimeFormat("fa-IR", { dateStyle: "long" }).format(
                new Date(),
              )}
            </span>
          </div>

          {logoutError && (
            <div className="admin-alert admin-alert--error" role="alert">
              {logoutError}
            </div>
          )}
          {passwordSuccess && (
            <div className="admin-alert admin-alert--success" role="status">
              {passwordSuccess}
            </div>
          )}
          {renderSection()}
        </section>
      </div>

      {showPasswordForm && (
        <Modal title="تغییر رمز عبور مدیر" onClose={closePasswordForm}>
          <form className="admin-form" onSubmit={handlePasswordChange}>
            <label>
              رمز عبور فعلی
              <input
                className="admin-input"
                type="password"
                autoComplete="current-password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                maxLength={200}
                required
              />
            </label>
            <label>
              رمز عبور جدید
              <input
                className="admin-input"
                type="password"
                autoComplete="new-password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                minLength={12}
                maxLength={200}
                required
              />
              <small className="admin-muted">حداقل ۱۲ نویسه انتخاب کنید.</small>
            </label>
            <label>
              تکرار رمز جدید
              <input
                className="admin-input"
                type="password"
                autoComplete="new-password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: e.target.value,
                  })
                }
                minLength={12}
                maxLength={200}
                required
              />
            </label>
            <Alert error={passwordError} />
            <div className="admin-form__actions">
              <button
                type="button"
                className="admin-button"
                onClick={closePasswordForm}
                disabled={passwordSaving}
              >
                انصراف
              </button>
              <button
                type="submit"
                className="admin-button admin-button--primary"
                disabled={passwordSaving}
              >
                {passwordSaving ? "در حال ذخیره..." : "تغییر رمز عبور"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </main>
  );
}

export default AdminDashboardPage;
