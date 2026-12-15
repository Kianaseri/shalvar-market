import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPages.css";

function AdminLoginPage({ onLogin }) {
  const navigate = useNavigate();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await onLogin({ phone, password });
      navigate("/admin", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-auth">
      <section className="admin-auth__card">
        <a href="/" className="admin-auth__brand">
          شالوار مارکت
        </a>

        <h1 className="admin-auth__title">ورود مدیر</h1>

        <p className="admin-auth__description">
          برای ورود به پنل مدیریت، اطلاعات حساب خود را وارد کنید.
        </p>

        <form className="admin-auth__form" onSubmit={handleSubmit}>
          <div className="admin-auth__field">
            <label htmlFor="admin-phone">شماره موبایل</label>
            <input
              id="admin-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="username"
              placeholder="09123456789"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              pattern="09[0-9]{9}"
              maxLength={11}
              required
              disabled={loading}
            />
          </div>

          <div className="admin-auth__field">
            <label htmlFor="admin-password">رمز عبور</label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              placeholder="رمز عبور خود را وارد کنید"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              maxLength={200}
              required
              disabled={loading}
            />
          </div>

          {error && (
            <p className="admin-auth__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="admin-auth__submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "در حال ورود..." : "ورود به پنل مدیریت"}
          </button>
        </form>

        <a href="/" className="admin-auth__back">
          بازگشت به فروشگاه
        </a>
      </section>
    </main>
  );
}

export default AdminLoginPage;
