import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCategories, resolveImageUrl } from "../../services/api";
import "./CategoryShowcase.css";

const categoryOrder = [
  {
    slug: "pants",
    path: "/category/pants",
    number: "01",
    englishTitle: "THE PANTS EDIT",
    description: "انتخاب‌هایی برای استایلی که امضای توست.",
  },
  {
    slug: "clothing",
    path: "/category/clothing",
    number: "02",
    englishTitle: "THE CLOTHING EDIT",
    description: "جزئیاتی که حال‌وهوای استایلت را کامل می‌کنند.",
  },
];

function CategoryShowcase() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    fetchCategories()
      .then((items) => {
        if (active) setCategories(items || []);
      })
      .catch((error) => {
        console.error("دریافت دسته‌بندی‌ها ناموفق بود:", error);
        if (active) setCategories([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleCategories = categoryOrder
    .map((item) => {
      const category = categories.find((entry) => entry.slug === item.slug);
      return category ? { ...item, ...category } : null;
    })
    .filter(Boolean);

  return (
    <section className="container category-showcase">
      <div className="category-showcase__heading">
        <div>
          <span className="category-showcase__eyebrow">EXPLORE THE COLLECTION</span>
          <h2>انتخابی برای استایل تو</h2>
          <p>از میان مجموعه‌های شلوار مارکت، حال‌وهوای دلخواهت را پیدا کن.</p>
        </div>
        <span className="category-showcase__heading-mark" aria-hidden="true">SM / 01</span>
      </div>

      {loading ? (
        <div className="category-showcase__loading">در حال دریافت مجموعه‌ها...</div>
      ) : visibleCategories.length > 0 ? (
        <div className="category-showcase__editorial">
          {visibleCategories.map((category, index) => (
            <Link
              className={`category-card category-card--${category.slug}`}
              to={category.path}
              key={category.id}
            >
              {category.image ? (
                <img
                  className="category-card__image"
                  src={resolveImageUrl(category.image)}
                  alt={category.name}
                  loading="lazy"
                />
              ) : (
                <span className="category-card__image-placeholder" aria-hidden="true" />
              )}
              <span className="category-card__shade" aria-hidden="true" />
              <span className="category-card__number">{category.number} / COLLECTION</span>
              <span className="category-card__content">
                <span className="category-card__english">{category.englishTitle}</span>
                <span className="category-card__title">{category.name}</span>
                <span className="category-card__description">{category.description}</span>
                <span className="category-card__link">
                  مشاهده مجموعه
                  <span aria-hidden="true">←</span>
                </span>
              </span>
            </Link>
          ))}
          <div className="category-showcase__note">
            <span className="category-showcase__note-mark">A NOTE ON STYLE</span>
            <p>سادگی، کیفیت و انتخاب‌هایی که با سلیقه تو معنا پیدا می‌کنند.</p>
            <span className="category-showcase__note-line" aria-hidden="true" />
          </div>
        </div>
      ) : (
        <div className="category-showcase__loading">
          در حال حاضر مجموعه‌ای برای نمایش وجود ندارد.
        </div>
      )}
    </section>
  );
}

export default CategoryShowcase;
