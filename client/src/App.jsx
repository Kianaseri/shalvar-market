import { useState } from "react";
import Header from "./components/header/Header";
import CategoryShowcase from "./components/categoryShowCase/CategoryShowcase";
import ProductList from "./components/productList/ProductList";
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

        <CategoryShowcase />

        <ProductList searchTerm={searchTerm} />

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
          <p>شالوار مارکت؛ انتخابی برای استایل تو.</p>
        </div>
      </footer>
    </>
  );
}

export default App;
