import { useEffect, useState } from "react";
import "./Header.css";

function Header({ searchTerm, onSearchChange, cartCount = 0 }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  function handleSearchChange(event) {
    onSearchChange(event.target.value);
    closeMenu();
  }

  useEffect(() => {
    if (!isMenuOpen) return;

    const previousOverflow = document.body.style.overflow;

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isMenuOpen]);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__container">
          <a className="site-header__logo" href="/">
            شلوار مارکت
          </a>

          <nav className="site-header__desktop-nav" aria-label="منوی اصلی">
            <a href="/">صفحه اصلی</a>
            <a href="#products">محصولات</a>
            <a href="#about">درباره ما</a>
            <a href="#contact">تماس با ما</a>
          </nav>

          <div className="site-header__actions">
            <label className="site-header__search">
              <span className="visually-hidden">جست‌وجوی محصولات</span>
              <input
                type="search"
                placeholder="جست‌وجوی محصول..."
                value={searchTerm}
                onChange={handleSearchChange}
              />
            </label>

            <a className="site-header__cart" href="#cart">
              سبد خرید
              <span className="site-header__cart-count">{cartCount}</span>
            </a>

            <button
              className="site-header__menu-toggle"
              type="button"
              aria-label="باز کردن منو"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setIsMenuOpen(true)}
            >
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <div
        className={`mobile-menu-overlay ${
          isMenuOpen ? "mobile-menu-overlay--visible" : ""
        }`}
        onClick={closeMenu}
        aria-hidden="true"
      ></div>

      <aside
        id="mobile-navigation"
        className={`mobile-menu ${isMenuOpen ? "mobile-menu--open" : ""}`}
        aria-label="منوی موبایل"
        aria-hidden={!isMenuOpen}
        inert={!isMenuOpen}
      >
        <div className="mobile-menu__header">
          <span className="mobile-menu__logo">شلوار مارکت</span>

          <button
            className="mobile-menu__close"
            type="button"
            aria-label="بستن منو"
            onClick={closeMenu}
            tabIndex={isMenuOpen ? 0 : -1}
          >
            &times;
          </button>
        </div>

        <nav className="mobile-menu__nav" aria-label="منوی موبایل">
          <a href="/" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            صفحه اصلی
          </a>

          <a
            href="#products"
            onClick={closeMenu}
            tabIndex={isMenuOpen ? 0 : -1}
          >
            محصولات
          </a>

          <a href="#about" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            درباره ما
          </a>

          <a href="#contact" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            تماس با ما
          </a>
        </nav>

        <div className="mobile-menu__footer">
          <p>شلوار مارکت؛ انتخابی برای استایل تو.</p>
        </div>
      </aside>
    </>
  );
}

export default Header;
