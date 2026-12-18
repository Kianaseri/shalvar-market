import { Link } from "react-router-dom";
import { resolveImageUrl } from "../../services/api";
import "./CartPage.css";

function CartPage({ cartItems, onUpdateQuantity, onRemoveItem }) {
  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  if (cartItems.length === 0) {
    return (
      <main className="container cart-page">
        <h1 className="cart-page__title">سبد خرید</h1>

        <div className="cart-empty">
          <h2>سبد خریدت خالیه!</h2>
          <p>هنوز محصولی به سبد خرید اضافه نکردی.</p>

          <Link className="cart-empty__button" to="/">
            مشاهده محصولات
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container cart-page">
      <h1 className="cart-page__title">سبد خرید</h1>

      <div className="cart-layout">
        <section className="cart-items" aria-label="محصولات سبد خرید">
          {cartItems.map((item) => (
            <article className="cart-item" key={item.key}>
              <div className="cart-item__image">
                {item.image ? <img src={resolveImageUrl(item.image)} alt={item.name} /> : <span aria-hidden="true">{item.symbol}</span>}
              </div>

              <div className="cart-item__content">
                <h2 className="cart-item__title">{item.name}</h2>

                <p className="cart-item__option">سایز: {item.size}</p>

                <p className="cart-item__option">رنگ: {item.color}</p>

                <p className="cart-item__price">
                  {formatPrice(item.price)} تومان
                </p>

                <div className="cart-item__actions">
                  <div
                    className="cart-item__quantity"
                    aria-label="تغییر تعداد محصول"
                  >
                    <button
                      type="button"
                      aria-label="افزایش تعداد"
                      onClick={() => onUpdateQuantity(item.key, 1)}
                    >
                      +
                    </button>

                    <span>{formatPrice(item.quantity)}</span>

                    <button
                      type="button"
                      aria-label="کاهش تعداد"
                      disabled={item.quantity <= 1}
                      onClick={() => onUpdateQuantity(item.key, -1)}
                    >
                      −
                    </button>
                  </div>

                  <button
                    className="cart-item__remove"
                    type="button"
                    onClick={() => onRemoveItem(item.key)}
                  >
                    حذف محصول
                  </button>
                </div>
              </div>

              <p className="cart-item__subtotal">
                {formatPrice(item.price * item.quantity)} تومان
              </p>
            </article>
          ))}
        </section>

        <aside className="cart-summary">
          <h2>خلاصه سفارش</h2>

          <div className="cart-summary__row">
            <span>تعداد محصولات</span>
            <span>
              {formatPrice(
                cartItems.reduce((total, item) => total + item.quantity, 0),
              )}
            </span>
          </div>

          <div className="cart-summary__row cart-summary__total">
            <span>مبلغ کل</span>
            <span>{formatPrice(totalPrice)} تومان</span>
          </div>

          <Link className="cart-summary__button" to="/checkout">
            ادامه فرایند خرید
          </Link>

          <p className="cart-summary__note">
            هزینه ارسال در مرحله ثبت سفارش محاسبه خواهد شد.
          </p>
        </aside>
      </div>
    </main>
  );
}

export default CartPage;
