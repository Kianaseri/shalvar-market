import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "../searchBar/SearchBar";
import TrackOrderForm from "../trackOrder/TrackOrderForm";
import "./Header.css";

function Header({ searchTerm, onSearchChange, cartCount = 0 }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  useEffect(() => {
    if (!isMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    function handleEscape(event) {
      if (event.key === "Escape") closeMenu();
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
          <button
            className="site-header__menu-toggle"
            type="button"
            aria-label="باز کردن منو"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen(true)}
          >
            <span></span><span></span><span></span>
          </button>

          <Link className="site-header__logo" to="/">شلوار مارکت</Link>

          <nav className="site-header__desktop-nav" aria-label="منوی اصلی">
            <Link to="/">صفحه اصلی</Link>
            <Link to="/category/pants">شلوار</Link>
            <Link to="/category/clothing">لباس</Link>
            <a href="/#about">درباره ما</a>
            <a href="/#contact">تماس با ما</a>
            <button type="button" onClick={() => setIsTrackingOpen((value) => !value)}>پیگیری سفارش</button>
          </nav>

          <div className="site-header__actions">
            <Link className="site-header__cart" to="/cart" aria-label={`سبد خرید، ${cartCount} کالا`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 10.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" /><circle cx="10" cy="20" r="1.3" /><circle cx="18" cy="20" r="1.3" /></svg>
              <span className="site-header__cart-count">{cartCount}</span>
            </Link>
            <SearchBar searchTerm={searchTerm} onSearchChange={onSearchChange} />
          </div>
        </div>
        {isTrackingOpen && <div className="site-header__tracking"><div className="container"><TrackOrderForm /></div></div>}
      </header>

      <div className={`mobile-menu-overlay ${isMenuOpen ? "mobile-menu-overlay--visible" : ""}`} onClick={closeMenu} aria-hidden="true"></div>
      <aside id="mobile-navigation" className={`mobile-menu ${isMenuOpen ? "mobile-menu--open" : ""}`} aria-label="منوی موبایل" aria-hidden={!isMenuOpen} inert={!isMenuOpen}>
        <div className="mobile-menu__header">
          <span className="mobile-menu__logo">شلوار مارکت</span>
          <button className="mobile-menu__close" type="button" aria-label="بستن منو" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>&times;</button>
        </div>
        <nav className="mobile-menu__nav" aria-label="منوی موبایل">
          <Link to="/" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>صفحه اصلی</Link>
          <Link to="/category/pants" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>شلوار</Link>
          <Link to="/category/clothing" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>لباس</Link>
          <a href="/#about" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>درباره ما</a>
          <a href="/#contact" onClick={closeMenu} tabIndex={isMenuOpen ? 0 : -1}>تماس با ما</a>
          <button type="button" onClick={() => { setIsTrackingOpen(true); closeMenu(); }} tabIndex={isMenuOpen ? 0 : -1}>پیگیری سفارش</button>
        </nav>
        <div className="mobile-menu__footer"><p>شلوار مارکت؛ انتخابی برای استایل تو.</p></div>
      </aside>
    </>
  );
}

export default Header;
