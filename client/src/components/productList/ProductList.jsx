import { Link } from "react-router-dom";
import products from "../../data/products";
import "./ProductList.css";

function ProductList({
  searchTerm = "",
  categoryId = "",
  title = "محصولات فروشگاه",
  description = "انتخاب‌هایی برای استایل روزمره شما",
}) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesCategory = !categoryId || product.categoryId === categoryId;

    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  return (
    <section className="container products-section" id="products">
      <div className="products-section__heading">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>

      {normalizedSearch && (
        <p className="products-section__search-message">
          نتایج جست‌وجو برای: {searchTerm}
        </p>
      )}

      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <Link
              className="product-card"
              to={`/product/${product.slug}`}
              key={product.id}
            >
              <div className="product-card__image">
                <span aria-hidden="true">{product.symbol}</span>

                {product.label && (
                  <span className="product-card__badge">{product.label}</span>
                )}
              </div>

              <div className="product-card__content">
                <p className="product-card__category">{product.category}</p>

                <h3 className="product-card__title">{product.name}</h3>

                <p className="product-card__price">
                  {formatPrice(product.price)} تومان
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="products-section__empty">
          محصولی با این مشخصات پیدا نشد.
        </div>
      )}
    </section>
  );
}

export default ProductList;
