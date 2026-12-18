import { useState } from "react";
import { Link } from "react-router-dom";
import { createOrder } from "../../services/api";
import "./CheckoutPage.css";

const toEnglishDigits = (value) => String(value).replace(/[۰-۹٠-٩]/g, (digit) =>
  String("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩".indexOf(digit) % 10),
);

function CheckoutPage({ cartItems, onOrderSuccess }) {
  const [formData, setFormData] = useState({
    customerName: "",
    customerPhone: "",
    province: "",
    city: "",
    address: "",
    postalCode: "",
    note: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [order, setOrder] = useState(null);

  const formatPrice = (price) => new Intl.NumberFormat("fa-IR").format(price);

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: name === "customerPhone" ? toEnglishDigits(value).replace(/[^0-9]/g, "").slice(0, 11) : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setError("");
    if (!/^09[0-9]{9}$/.test(formData.customerPhone)) {
      setError("شماره موبایل معتبر نیست؛ شماره باید با 09 شروع شود و ۱۱ رقم باشد.");
      return;
    }
    setIsSubmitting(true);

    try {
      const result = await createOrder({
        ...formData,
        items: cartItems.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
        })),
      });

      setOrder(result);
      onOrderSuccess();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (order) {
    return (
      <main className="container checkout-page">
        <section className="checkout-success">
          <h1>سفارش شما با موفقیت ثبت شد!</h1>
          <p>سفارش شما در انتظار تعیین هزینه ارسال است.</p>

          <div className="checkout-success__code">
            <span>کد سفارش</span>
            <strong>{order.orderCode}</strong>
          </div>

          <p>مبلغ سفارش: {formatPrice(order.subtotal)} تومان</p>

          <Link className="checkout-button" to="/">
            بازگشت به فروشگاه
          </Link>
        </section>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className="container checkout-page">
        <section className="checkout-empty">
          <h1>سبد خرید شما خالی است.</h1>
          <Link className="checkout-button" to="/">
            مشاهده محصولات
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <h1 className="checkout-page__title">تکمیل اطلاعات سفارش</h1>

      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>اطلاعات گیرنده</h2>

          <div className="checkout-form__field">
            <label htmlFor="customerName">نام و نام خانوادگی</label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              maxLength={120}
              autoComplete="name"
              value={formData.customerName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-form__field">
            <label htmlFor="customerPhone">شماره موبایل</label>
            <input
              id="customerPhone"
              name="customerPhone"
              type="tel"
              inputMode="numeric"
              maxLength={11}
              title="شماره موبایل باید با 09 شروع شود و ۱۱ رقم باشد."
              autoComplete="tel"
              value={formData.customerPhone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-form__row">
            <div className="checkout-form__field">
              <label htmlFor="province">استان</label>
              <input
                id="province"
                name="province"
                type="text"
                maxLength={80}
                autoComplete="address-level1"
                value={formData.province}
                onChange={handleChange}
                required
              />
            </div>

            <div className="checkout-form__field">
              <label htmlFor="city">شهر</label>
              <input
                id="city"
                name="city"
                type="text"
                maxLength={80}
                autoComplete="address-level2"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="checkout-form__field">
            <label htmlFor="address">آدرس کامل</label>
            <textarea
              id="address"
              name="address"
              rows={4}
              maxLength={600}
              autoComplete="street-address"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="checkout-form__field">
            <label htmlFor="postalCode">کد پستی (اختیاری)</label>
            <input
              id="postalCode"
              name="postalCode"
              type="text"
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
              autoComplete="postal-code"
              value={formData.postalCode}
              onChange={handleChange}
            />
          </div>

          <div className="checkout-form__field">
            <label htmlFor="note">توضیحات سفارش (اختیاری)</label>
            <textarea
              id="note"
              name="note"
              rows={3}
              maxLength={600}
              value={formData.note}
              onChange={handleChange}
            />
          </div>

          {error && (
            <p className="checkout-form__error" role="alert">
              {error}
            </p>
          )}

          <button
            className="checkout-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "در حال ثبت سفارش..." : "ثبت نهایی سفارش"}
          </button>
        </form>

        <aside className="checkout-summary">
          <h2>خلاصه سفارش</h2>

          {cartItems.map((item) => (
            <div className="checkout-summary__item" key={item.key}>
              <div>
                <strong>{item.name}</strong>
                <p>
                  سایز: {item.size} | رنگ: {item.color}
                </p>
                <p>تعداد: {formatPrice(item.quantity)}</p>
              </div>

              <span>{formatPrice(item.price * item.quantity)} تومان</span>
            </div>
          ))}

          <div className="checkout-summary__total">
            <span>مبلغ محصولات</span>
            <strong>{formatPrice(totalPrice)} تومان</strong>
          </div>

          <p className="checkout-summary__note">
            هزینه ارسال پس از بررسی سفارش توسط فروشگاه تعیین می‌شود.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default CheckoutPage;
