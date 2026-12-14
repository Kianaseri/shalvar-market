import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import products from "../../data/products";
import "./ProductDetailsPage.css";

function ProductDetailsPage({ onAddToCart }) {
  const { slug } = useParams();

  const product = products.find((item) => item.slug === slug);

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [message, setMessage] = useState("");

  if (!product) {
    return <Navigate to="/" replace />;
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price);
  };

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      setMessage("لطفاً سایز و رنگ محصول را انتخاب کن.");
      return;
    }

    onAddToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor,
    });

    setMessage("محصول با موفقیت به سبد خرید اضافه شد.");
  };

  return (
    <main className="container product-details">
      <nav className="product-details__breadcrumb" aria-label="مسیر صفحه">
        <Link to="/">صفحه اصلی</Link>
        <span>/</span>
        <Link
          to={`/category/${product.categoryId === "pants" ? "pants" : "clothing"}`}
        >
          {product.category}
        </Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-details__layout">
        <div className="product-details__image">
          <span aria-hidden="true">{product.symbol}</span>

          {product.label && (
            <span className="product-details__badge">{product.label}</span>
          )}
        </div>

        <div className="product-details__content">
          <p className="product-details__category">{product.category}</p>

          <h1 className="product-details__title">{product.name}</h1>

          <p className="product-details__description">{product.description}</p>

          <p className="product-details__price">
            {formatPrice(product.price)} تومان
          </p>

          <div className="product-details__option">
            <h2>انتخاب سایز</h2>

            <div className="product-details__choices">
              {product.sizes.map((size) => (
                <button
                  className={`product-details__choice ${
                    selectedSize === size ? "is-selected" : ""
                  }`}
                  type="button"
                  key={size}
                  onClick={() => {
                    setSelectedSize(size);
                    setMessage("");
                  }}
                  aria-pressed={selectedSize === size}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="product-details__option">
            <h2>انتخاب رنگ</h2>

            <div className="product-details__choices">
              {product.colors.map((color) => (
                <button
                  className={`product-details__choice ${
                    selectedColor === color ? "is-selected" : ""
                  }`}
                  type="button"
                  key={color}
                  onClick={() => {
                    setSelectedColor(color);
                    setMessage("");
                  }}
                  aria-pressed={selectedColor === color}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <button
            className="product-details__add-button"
            type="button"
            onClick={handleAddToCart}
          >
            افزودن به سبد خرید
          </button>

          {message && (
            <p className="product-details__message" role="status">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductDetailsPage;
