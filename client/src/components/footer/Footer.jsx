import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="site-footer__main">
          <div className="site-footer__brand">
            <a className="site-footer__logo" href="/">شلوار مارکت</a>
            <p>انتخاب‌هایی برای استایل هر روز تو؛ ساده، کاربردی و با سلیقه.</p>
            <div className="site-footer__socials" aria-label="شبکه‌های اجتماعی">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">اینستاگرام</a>
              <a href="https://t.me/" target="_blank" rel="noreferrer">تلگرام</a>
            </div>
          </div>

          <div className="site-footer__column">
            <h3>دسترسی سریع</h3>
            <a href="/">صفحه اصلی</a>
            <a href="/category/pants">مجموعه شلوار</a>
            <a href="/category/clothing">مجموعه لباس</a>
            <a href="/cart">سبد خرید</a>
          </div>

          <div className="site-footer__column">
            <h3>درباره فروشگاه</h3>
            <a href="/#about">درباره ما</a>
            <a href="/#contact">تماس با ما</a>
            <p>برای اطلاع از راه‌های ارتباطی و پشتیبانی، شبکه‌های اجتماعی فروشگاه را دنبال کنید.</p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>شلوار مارکت؛ انتخابی برای استایل تو.</span>
          <span>تمامی حقوق این وب‌سایت محفوظ است.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
