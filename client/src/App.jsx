import { useState } from "react";
import Header from "./components/header/Header";
import "./App.css";

function App() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={0}
      />

      <main>
        <section className="hero">
          <div className="container hero__content">
            <p className="hero__eyebrow">
              استایل ساده، انتخاب هوشمندانه
            </p>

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

          {searchTerm.trim() !== "" && (
            <p className="products-section__search-message">
              عبارت جست‌وجو: {searchTerm}
            </p>
          )}

          <div className="products-section__empty">
            محصولات به‌زودی در این بخش نمایش داده می‌شوند.
          </div>
        </section>

        <section className="container about-section" id="about">
          <h2>درباره شلوار مارکت</h2>
          <p>
            ما تلاش می‌کنیم تجربه‌ای ساده و مطمئن برای خرید آنلاین لباس فراهم کنیم.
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
