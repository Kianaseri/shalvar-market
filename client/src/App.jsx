import "./app.css";
function App() {
  return (
    <>
      <header className="site-header">
        <div className="container site-header__container">
          <a className="site-header__logo" href="/">
            شلوار مارکت
          </a>

          <nav className="site-header__nav" aria-label="منوی اصلی">
            <a href="/">صفحه اصلی</a>
            <a href="#products">محصولات</a>
            <a href="#about">درباره ما</a>
            <a href="#contact">تماس با ما</a>
          </nav>

          <a className="site-header__cart" href="#cart">
            سبد خرید
          </a>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero__content">
            <p className="hero__eyebrow">استایل ساده، انتخاب هوشمندانه</p>

            <h1 className="hero__title">
              استایل مورد علاقه‌ات
              <br />
              از اینجا شروع می‌شه
            </h1>

            <p className="hero__description">
              مجموعه‌ای از لباس‌های شیک و کاربردی برای سلیقه‌های متفاوت.
            </p>

            <a className="hero__button" href="#products">
              مشاهده محصولات
            </a>
          </div>
        </section>

        <section className="container products-section" id="products">
          <div className="products-section__heading">
            <h2>محصولات فروشگاه</h2>
            <p>انتخاب‌هایی برای استایل روزمره شما</p>
          </div>

          <div className="products-section__empty">
            محصولات به‌زودی در این بخش نمایش داده می‌شوند.
          </div>
        </section>

        <section className="container about-section" id="about">
          <h2>درباره شلوار مارکت</h2>
          <p>
            ما تلاش می‌کنیم تجربه‌ای ساده و مطمئن برای خرید آنلاین لباس فراهم
            کنیم.
          </p>
        </section>
      </main>

      <footer className="site-footer" id="contact">
        <div className="container">
          <p>شلوار مارکت؛ انتخابی برای استایل تو.</p>
        </div>
      </footer>
    </>
  );
}

export default App;
