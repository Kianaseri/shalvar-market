import { Link } from "react-router-dom";
import { resolveImageUrl } from "../../services/api";
import "./ProductList.css";

function ProductList({
  products = [],
  searchTerm = "",
  categoryId = "",
  title = "محصولات فروشگاه",
  description = "انتخاب‌هایی برای استایل روزمره شما",
  loading = false,
  error = "",
}) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesCategory = !categoryId || product.category_slug === categoryId;

    const matchesSearch =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      (product.category_name || "").toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesSearch;
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(Number(price));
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

      {loading ? (
        <div className="products-section__empty">در حال دریافت محصولات...</div>
      ) : error ? (
        <div className="products-section__empty">{error}</div>
      ) : filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <Link
              className="product-card"
              to={`/product/${product.slug}`}
              key={product.id}
            >
              <div className="product-card__image">
                {product.image ? (
                  <img src={resolveImageUrl(product.image)} alt={product.name} loading="lazy" />
                ) : (
                  <span aria-hidden="true">👗</span>
                )}
              </div>

              <div className="product-card__content">
                <p className="product-card__category">
                  {product.category_name}
                </p>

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
