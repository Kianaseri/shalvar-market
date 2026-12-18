import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProduct, resolveImageUrl } from "../../services/api";
import "./ProductDetailsPage.css";

function ProductDetailsPage({ onAddToCart }) {
  const { slug } = useParams();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isActive = true;

    setProduct(null);
    setSelectedImage(0);
    setSelectedSize("");
    setSelectedColor("");
    setMessage("");
    setError("");
    setLoading(true);

    fetchProduct(slug)
      .then((data) => {
        if (isActive) {
          setProduct(data);
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setError(requestError.message);
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [slug]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(Number(price));
  };

  if (loading) {
    return (
      <main className="container product-details">
        <p>در حال دریافت اطلاعات محصول...</p>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="container product-details">
        <p>{error || "محصول مورد نظر پیدا نشد."}</p>
        <Link to="/">بازگشت به صفحه اصلی</Link>
      </main>
    );
  }

  const variants = product.variants || [];

  const sizes = [...new Set(variants.map((variant) => variant.size))];
  const colors = [...new Set(variants.map((variant) => variant.color_name))];

  const selectedVariant = variants.find(
    (variant) =>
      variant.size === selectedSize && variant.color_name === selectedColor,
  );

  const availableStock = selectedVariant
    ? Math.max(
        0,
        Number(selectedVariant.stock) - Number(selectedVariant.reserved_stock),
      )
    : 0;

  const handleAddToCart = () => {
    if (!selectedSize || !selectedColor) {
      setMessage("لطفاً سایز و رنگ محصول را انتخاب کن.");
      return;
    }

    if (!selectedVariant || availableStock <= 0) {
      setMessage("این ترکیب از سایز و رنگ در حال حاضر موجود نیست.");
      return;
    }

    const added = onAddToCart({
      productId: Number(product.id),
      variantId: Number(selectedVariant.id),
      name: product.name,
      price: Number(product.price),
      size: selectedSize,
      color: selectedColor,
      availableStock,
      symbol: "👗",
      image: product.images?.find((image) => Number(image.is_primary) === 1)?.image || product.images?.[0]?.image || "",
    });

    if (added) {
      setMessage("محصول با موفقیت به سبد خرید اضافه شد.");
    } else {
      setMessage("تعداد درخواستی از موجودی محصول بیشتر است.");
    }
  };

  return (
    <main className="container product-details">
      <nav className="product-details__breadcrumb" aria-label="مسیر صفحه">
        <Link to="/">صفحه اصلی</Link>
        <span>/</span>
        <Link
          to={
            product.category_slug === "pants"
              ? "/category/pants"
              : "/category/clothing"
          }
        >
          {product.category_name}
        </Link>
        <span>/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-details__layout">
        <div>
          <div className="product-details__image">
            {product.images?.length ? (
              <img src={resolveImageUrl(product.images[selectedImage]?.image || product.images[0].image)} alt={product.name} />
            ) : (
              <span aria-hidden="true">👗</span>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="product-details__thumbnails">
              {product.images.map((image, index) => (
                <button
                  type="button"
                  key={image.id}
                  className={selectedImage === index ? "is-selected" : ""}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`نمایش تصویر ${index + 1}`}
                >
                  <img src={resolveImageUrl(image.image)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-details__content">
          <p className="product-details__category">{product.category_name}</p>

          <h1 className="product-details__title">{product.name}</h1>

          <p className="product-details__description">{product.description}</p>

          <p className="product-details__price">
            {formatPrice(product.price)} تومان
          </p>

          <div className="product-details__option">
            <h2>انتخاب سایز</h2>

            <div className="product-details__choices">
              {sizes.map((size) => (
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
              {colors.map((color) => (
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

          {selectedSize && selectedColor && (
            <p className="product-details__message" role="status">
              {selectedVariant && availableStock > 0
                ? `موجودی: ${formatPrice(availableStock)} عدد`
                : "این ترکیب از سایز و رنگ ناموجود است."}
            </p>
          )}

          <div className="product-details__sticky-action">
            <button
              className="product-details__add-button"
              type="button"
              onClick={handleAddToCart}
              disabled={!selectedVariant || availableStock <= 0}
            >
              افزودن به سبد خرید
            </button>
          </div>

          {message && (
            <p className="product-details__message" role="status">
              {message}
            </p>
          )}

          {variants.length === 0 && (
            <p className="product-details__message" role="status">
              برای این محصول هنوز تنوعی ثبت نشده است.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default ProductDetailsPage;
