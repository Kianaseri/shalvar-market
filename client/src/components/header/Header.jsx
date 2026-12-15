import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
          <Link className="site-header__logo" to="/">
            شلوار مارکت
          </Link>

          <nav className="site-header__desktop-nav" aria-label="منوی اصلی">
            <Link to="/">صفحه اصلی</Link>
            <Link to="/#products">محصولات</Link>
            <Link to="/#about">درباره ما</Link>
            <Link to="/#contact">تماس با ما</Link>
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

            <Link className="site-header__cart" to="/cart">
              سبد خرید
              <span className="site-header__cart-count">{cartCount}</span>
            </Link>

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
          <Link to="/" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            صفحه اصلی
          </Link>

          <Link
            to="/#products"
            onClick={closeMenu}
            tabIndex={isMenuOpen ? 0 : -1}
          >
            محصولات
          </Link>

          <Link to="/#about" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            درباره ما
          </Link>

          <Link
            to="/#contact"
            onClick={closeMenu}
            tabIndex={isMenuOpen ? 0 : -1}
          >
            تماس با ما
          </Link>

          <Link to="/cart" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>
            سبد خرید ({cartCount})
          </Link>
        </nav>

        <div className="mobile-menu__footer">
          <p>شلوار مارکت؛ انتخابی برای استایل تو.</p>
        </div>
      </aside>
    </>
  );
}

export default Header;
