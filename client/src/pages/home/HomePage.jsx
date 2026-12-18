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

  useEffect(() => {
    const slides = Array.from(document.querySelectorAll(".home-banners__slide"));
    const dots = Array.from(document.querySelectorAll(".home-banners__dots button"));
    if (slides.length < 2) return;
    let activeIndex = 0;
    const show = (next) => {
      activeIndex = (next + slides.length) % slides.length;
      slides.forEach((slide, index) => slide.classList.toggle("is-active", index === activeIndex));
      dots.forEach((dot, index) => dot.classList.toggle("is-active", index === activeIndex));
    };
    const next = () => show(activeIndex + 1);
    const previous = () => show(activeIndex - 1);
    const go = (event) => show(Number(event.detail) || 0);
    window.addEventListener("shalvar-banner-next", next);
    window.addEventListener("shalvar-banner-prev", previous);
    window.addEventListener("shalvar-banner-go", go);
    const timer = window.setInterval(next, 5000);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("shalvar-banner-next", next);
      window.removeEventListener("shalvar-banner-prev", previous);
      window.removeEventListener("shalvar-banner-go", go);
    };
  }, [banners]);

  return (
    <>
      <main>
        {banners.length > 0 && (
          <section className="home-banners" aria-label="بنرهای فروشگاه">
            <div className="home-banners__track">
              {banners.slice(0, 5).map((banner, index) => {
                const image = <img src={resolveImageUrl(banner.image)} alt={`بنر فروشگاه ${index + 1}`} loading={index === 0 ? "eager" : "lazy"} />;
                return banner.link
                  ? <a className={`home-banners__slide ${index === 0 ? "is-active" : ""}`} href={banner.link} key={banner.id}>{image}</a>
                  : <div className={`home-banners__slide ${index === 0 ? "is-active" : ""}`} key={banner.id}>{image}</div>;
              })}
            </div>
            {banners.length > 1 && (
              <>
                <button className="home-banners__arrow home-banners__arrow--prev" type="button" aria-label="بنر قبلی" onClick={() => window.dispatchEvent(new Event("shalvar-banner-prev"))}>‹</button>
                <button className="home-banners__arrow home-banners__arrow--next" type="button" aria-label="بنر بعدی" onClick={() => window.dispatchEvent(new Event("shalvar-banner-next"))}>›</button>
                <div className="home-banners__dots">{banners.slice(0, 5).map((banner, index) => <button key={banner.id} type="button" aria-label={`نمایش بنر ${index + 1}`} className={index === 0 ? "is-active" : ""} onClick={() => window.dispatchEvent(new CustomEvent("shalvar-banner-go", { detail: index }))} />)}</div>
              </>
            )}
          </section>
        )}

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



        <CategoryShowcase />
        <ProductList products={products} searchTerm={searchTerm} loading={loading} error={error} />
        <section className="container about-section" id="about">
          <h2>درباره شلوار مارکت</h2>
          <p>ما تلاش می‌کنیم تجربه‌ای ساده و مطمئن برای خرید آنلاین لباس فراهم کنیم.</p>
        </section>
      </main>
    </>
  );
}

export default HomePage;
