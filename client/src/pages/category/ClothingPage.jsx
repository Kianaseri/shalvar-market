import { Link } from "react-router-dom";
import { resolveImageUrl } from "../../services/api";
import "./CategoryPages.css";

function ClothingPage({ categories, loading, error }) {
  const parentCategory = categories.find(
    (category) => category.slug === "clothing",
  );

  const subcategories = parentCategory
    ? categories.filter(
        (category) => String(category.parent_id) === String(parentCategory.id),
      )
    : [];

  return (
    <main className="container category-page">
      <h1 className="category-page__title">دسته‌بندی لباس</h1>
      <p className="category-page__description">دسته مورد نظرت رو انتخاب کن.</p>

      {loading ? (
        <p>در حال دریافت دسته‌بندی‌ها...</p>
      ) : error ? (
        <p>{error}</p>
      ) : subcategories.length > 0 ? (
        <div className="subcategory-grid">
          {subcategories.map((category) => (
            <Link
              className="subcategory-card"
              to={`/category/clothing/${category.slug}`}
              key={category.id}
            >
              {category.image && <img src={resolveImageUrl(category.image)} alt="" />}
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      ) : (
        <p>دسته‌بندی‌ای برای نمایش وجود ندارد.</p>
      )}
    </main>
  );
}

export default ClothingPage;
