import { Link } from "react-router-dom";
import clothingCategories from "../../data/clothingCategories";
import "./CategoryPages.css";

function ClothingPage() {
  return (
    <main className="container category-page">
      <h1 className="category-page__title">دسته‌بندی لباس</h1>
      <p className="category-page__description">دسته مورد نظرت رو انتخاب کن.</p>

      <div className="subcategory-grid">
        {clothingCategories.map((category) => (
          <Link
            className="subcategory-card"
            to={`/category/clothing/${category.id}`}
            key={category.id}
          >
            {category.title}
          </Link>
        ))}
      </div>
    </main>
  );
}

export default ClothingPage;
