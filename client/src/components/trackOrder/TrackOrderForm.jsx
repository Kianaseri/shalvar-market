import { useState } from "react";
import { trackOrder } from "../../services/api";

const toEnglishDigits = (value) => String(value).replace(/[۰-۹٠-٩]/g, (digit) =>
  String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10),
);

function TrackOrderForm() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setResult(null);
    if (!/^09\d{9}$/.test(phone)) {
      setError("شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد.");
      return;
    }
    setLoading(true);
    try {
      setResult(await trackOrder(code.trim(), phone));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="track-order-form" onSubmit={submit}>
      <strong>پیگیری سفارش</strong>
      <div className="track-order-form__fields">
        <input value={code} onChange={(event) => setCode(event.target.value)} placeholder="کد پیگیری سفارش" required maxLength={24} />
        <input value={phone} onChange={(event) => setPhone(toEnglishDigits(event.target.value).replace(/[^0-9]/g, "").slice(0, 11))} placeholder="شماره موبایل" inputMode="numeric" dir="ltr" required />
        <button type="submit" disabled={loading}>{loading ? "در حال بررسی..." : "پیگیری"}</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {result && <div className="track-order-form__result"><span>وضعیت: {result.statusLabel}</span><span>تاریخ ثبت: {result.createdAt}</span></div>}
    </form>
  );
}
export default TrackOrderForm;
