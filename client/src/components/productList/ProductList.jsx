import "./ProductList.css";

const products = [
  {
    id: 1,
    name: "شلوار پارچه‌ای راسته",
    category: "شلوار زنانه",
    price: 890000,
    symbol: "👖",
    label: "پرفروش",
  },
  {
    id: 2,
    name: "مانتو کژوال",
    category: "مانتو",
    price: 1250000,
    symbol: "👗",
    label: "جدید",
  },
  {
    id: 3,
    name: "شومیز ساده",
    category: "شومیز",
    price: 690000,
    symbol: "👚",
    label: "",
  },
  {
    id: 4,
    name: "ست لباس روزمره",
    category: "ست زنانه",
    price: 1490000,
    symbol: "🧥",
    label: "پیشنهادی",
  },
];

function ProductList({ searchTerm = "" }) {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    return (
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch)
    );
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  return (
    <section className="container products-section" id="products">
      <div className="products-section__heading">
        <h2>محصولات فروشگاه</h2>
        <p>انتخاب‌هایی برای استایل روزمره شما</p>
      </div>

      {normalizedSearch && (
        <p className="products-section__search-message">
          نتایج جست‌وجو برای: {searchTerm}
        </p>
      )}

      {filteredProducts.length > 0 ? (
        <div className="product-grid">
          {filteredProducts.map((product) => (
            <article className="product-card" key={product.id}>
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
            </article>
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
