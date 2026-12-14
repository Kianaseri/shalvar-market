import { Link } from "react-router-dom";
import "./CategoryShowcase.css";

const categories = [
  {
    id: "pants",
    title: "شلوار",
    path: "/category/pants",
    image:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1000&q=85",
  },
  {
    id: "clothing",
    title: "لباس",
    path: "/category/clothing",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=85",
  },
];

function CategoryShowcase() {
  return (
    <section className="container category-showcase">
      <div className="category-showcase__heading">
        <h2>دسته‌بندی محصولات</h2>
        <p>دنیای استایل مورد علاقه‌ات را انتخاب کن</p>
      </div>

      <div className="category-showcase__grid">
        {categories.map((category) => (
          <Link className="category-card" to={category.path} key={category.id}>
            <img
              className="category-card__image"
              src={category.image}
              alt={category.title}
            />

            <div className="category-card__overlay">
              <h3 className="category-card__title">{category.title}</h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default CategoryShowcase;
