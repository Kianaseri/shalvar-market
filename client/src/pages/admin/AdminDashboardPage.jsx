import { useState } from "react";
import { Link } from "react-router-dom";
import "./AdminPages.css";

function AdminDashboardPage({ admin, onLogout }) {
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const handleLogout = async () => {
    setError("");
    setLoggingOut(true);

    try {
      await onLogout();
    } catch (logoutError) {
      setError(logoutError.message);
      setLoggingOut(false);
    }
  };

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard__header">
        <Link to="/admin" className="admin-dashboard__brand">
          شالوار مارکت
          <span>پنل مدیریت</span>
        </Link>

        <button
          className="admin-dashboard__logout"
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "در حال خروج..." : "خروج از حساب"}
        </button>
      </header>

      <section className="admin-dashboard__content">
        <div className="admin-dashboard__welcome">
          <p>پنل مدیریت</p>
          <h1>خوش آمدید، {admin.name}</h1>
          <span>شما با حساب مدیر وارد شده‌اید.</span>
        </div>

        {error && (
          <p className="admin-dashboard__error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-dashboard__card">
          <h2>داشبورد فروشگاه</h2>
          <p>
            ورود مدیر با موفقیت انجام شده است. بخش‌های مدیریت فروشگاه در مراحل
            بعدی به این قسمت اضافه خواهند شد.
          </p>
        </div>
      </section>
    </main>
  );
}

export default AdminDashboardPage;
