import { useEffect, useState } from "react";
import CategoryShowcase from "../../components/categoryShowCase/CategoryShowcase";
import ProductList from "../../components/productList/ProductList";
import { fetchBanners, resolveImageUrl } from "../../services/api";
import "../../App.css";
import "./HomeBanners.css";

function HomePage({ searchTerm, products, loading, error }) {
  const [banners, setBanners] = useState([]);

  useEffect(() => {
    let active = true;
    fetchBanners().then((items) => {
      if (active) setBanners(items || []);
    }).catch(() => {
      if (active) setBanners([]);
    });
    return () => { active = false; };
  }, []);

  return (
    <>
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
            <a className="hero__button" href="#products">مشاهده محصولات</a>
          </div>
        </section>

        {banners.length > 0 && (
          <section className="container home-banners" aria-label="بنرهای فروشگاه">
            {banners.map((banner) => {
              const content = <img src={resolveImageUrl(banner.image)} alt="بنر فروشگاه" loading="lazy" />;
              return banner.link ? (
                <a className="home-banners__item" href={banner.link} key={banner.id}>{content}</a>
              ) : (
                <div className="home-banners__item" key={banner.id}>{content}</div>
              );
            })}
          </section>
        )}

        <CategoryShowcase />
        <ProductList products={products} searchTerm={searchTerm} loading={loading} error={error} />
        <section className="container about-section" id="about">
          <h2>درباره شلوار مارکت</h2>
          <p>ما تلاش می‌کنیم تجربه‌ای ساده و مطمئن برای خرید آنلاین لباس فراهم کنیم.</p>
        </section>
      </main>
      <footer className="site-footer" id="contact">
        <div className="container"><p>شالوار مارکت؛ انتخابی برای استایل تو.</p></div>
      </footer>
    </>
  );
}

export default HomePage;
