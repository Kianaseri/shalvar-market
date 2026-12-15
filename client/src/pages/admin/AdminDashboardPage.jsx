import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  fetchAdminProducts,
  createAdminProduct,
  updateAdminProduct,
  updateAdminProductStatus,
} from "../../services/api";
import "./AdminPages.css";

const emptyVariant = () => ({
  sku: "",
  size: "",
  colorName: "",
  colorHex: "#000000",
  stock: "0",
  isActive: true,
});

const emptyForm = () => ({
  categoryId: "",
  name: "",
  slug: "",
  description: "",
  price: "",
  variants: [emptyVariant()],
});

function AdminDashboardPage({ admin, csrfToken, onLogout, onProductsChanged }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const loadProducts = async () => {
    setError("");

    try {
      const data = await fetchAdminProducts();

      setProducts(data.products || []);
      setCategories(data.categories || []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    const query = searchTerm.trim().toLowerCase();

    if (!query) return true;

    return (
      product.name.toLowerCase().includes(query) ||
      product.slug.toLowerCase().includes(query) ||
      product.category_name.toLowerCase().includes(query)
    );
  });

  const openCreateForm = () => {
    setEditingProduct(null);
    setForm({
      ...emptyForm(),
      categoryId: categories[0]?.id?.toString() || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);

    setForm({
      categoryId: String(product.category_id),
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      price: String(product.price),
      variants: [emptyVariant()],
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingProduct(null);
    setForm(emptyForm());
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const updateVariant = (index, field, value) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.map((variant, variantIndex) =>
        variantIndex === index ? { ...variant, [field]: value } : variant,
      ),
    }));
  };

  const addVariant = () => {
    setForm((current) => ({
      ...current,
      variants: [...current.variants, emptyVariant()],
    }));
  };

  const removeVariant = (index) => {
    setForm((current) => ({
      ...current,
      variants: current.variants.filter(
        (_, variantIndex) => variantIndex !== index,
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(form.price);
    const categoryId = Number(form.categoryId);

    if (
      !Number.isSafeInteger(price) ||
      price < 1 ||
      !Number.isInteger(categoryId) ||
      categoryId < 1
    ) {
      setError("دسته‌بندی و قیمت محصول را به‌درستی وارد کنید.");
      return;
    }

    const slug = form.slug.trim();

    if (!/^[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*$/.test(slug)) {
      setError("اسلاگ باید انگلیسی و شامل حروف، اعداد و خط تیره باشد.");
      return;
    }

    const variants = form.variants.map((variant) => ({
      sku: variant.sku.trim() || null,
      size: variant.size.trim(),
      colorName: variant.colorName.trim(),
      colorHex: variant.colorHex,
      stock: Number(variant.stock),
      isActive: variant.isActive,
    }));

    if (!editingProduct) {
      if (
        variants.length === 0 ||
        variants.some(
          (variant) =>
            !variant.size ||
            !variant.colorName ||
            !Number.isSafeInteger(variant.stock) ||
            variant.stock < 0,
        )
      ) {
        setError("حداقل یک تنوع معتبر با سایز، رنگ و موجودی لازم است.");
        return;
      }
    }

    const productData = {
      categoryId,
      name: form.name.trim(),
      slug,
      description: form.description.trim() || null,
      price,
    };

    if (!productData.name) {
      setError("نام محصول را وارد کنید.");
      return;
    }

    if (!editingProduct) {
      productData.variants = variants;
    }

    setSaving(true);

    try {
      if (editingProduct) {
        await updateAdminProduct(editingProduct.id, productData, csrfToken);

        setSuccess("اطلاعات محصول با موفقیت ویرایش شد.");
      } else {
        await createAdminProduct(productData, csrfToken);

        setSuccess("محصول جدید با موفقیت ثبت شد.");
      }

      setShowForm(false);
      setEditingProduct(null);
      setForm(emptyForm());

      await loadProducts();
      await onProductsChanged();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (product) => {
    const nextStatus = Number(product.is_active) !== 1;

    setError("");
    setSuccess("");

    try {
      await updateAdminProductStatus(product.id, nextStatus, csrfToken);

      setProducts((current) =>
        current.map((item) =>
          item.id === product.id
            ? { ...item, is_active: nextStatus ? 1 : 0 }
            : item,
        ),
      );

      setSuccess(nextStatus ? "محصول فعال شد." : "محصول غیرفعال شد.");

      await onProductsChanged();
    } catch (statusError) {
      setError(statusError.message);
    }
  };

  const handleLogout = async () => {
    setError("");
    setLoggingOut(true);

    try {
      await onLogout();
    } catch (logoutError) {
      setError(logoutError.message);
      setLoggingOut(false);
    }
  };

  const formatPrice = (price) => Number(price).toLocaleString("fa-IR");

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard__header">
        <Link to="/admin" className="admin-dashboard__brand">
          شالوار مارکت
          <span>پنل مدیریت</span>
        </Link>

        <button
          className="admin-dashboard__logout"
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "در حال خروج..." : "خروج از حساب"}
        </button>
      </header>

      <section className="admin-dashboard__content">
        <div className="admin-dashboard__welcome">
          <p>پنل مدیریت</p>
          <h1>خوش آمدید، {admin.name}</h1>
          <span>مدیریت محصولات فروشگاه شالوار مارکت</span>
        </div>

        {error && (
          <p className="admin-dashboard__error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="admin-dashboard__success" role="status">
            {success}
          </p>
        )}

        <section className="admin-products">
          <div className="admin-products__toolbar">
            <div>
              <h2>مدیریت محصولات</h2>
              <p>{products.length.toLocaleString("fa-IR")} محصول ثبت‌شده</p>
            </div>

            <button
              type="button"
              className="admin-products__add"
              onClick={openCreateForm}
              disabled={categories.length === 0}
            >
              افزودن محصول جدید
            </button>
          </div>

          <div className="admin-products__search">
            <input
              type="search"
              placeholder="جست‌وجوی نام، اسلاگ یا دسته‌بندی..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {loading ? (
            <p className="admin-products__message">در حال دریافت محصولات...</p>
          ) : filteredProducts.length === 0 ? (
            <p className="admin-products__message">محصولی پیدا نشد.</p>
          ) : (
            <div className="admin-products__table-wrap">
              <table className="admin-products__table">
                <thead>
                  <tr>
                    <th>محصول</th>
                    <th>دسته‌بندی</th>
                    <th>قیمت (تومان)</th>
                    <th>تنوع فعال</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const active = Number(product.is_active) === 1;

                    return (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                          <small>{product.slug}</small>
                        </td>

                        <td>{product.category_name}</td>

                        <td>{formatPrice(product.price)}</td>

                        <td>
                          {Number(product.variants_count).toLocaleString(
                            "fa-IR",
                          )}
                        </td>

                        <td>
                          <span
                            className={
                              active
                                ? "admin-products__status is-active"
                                : "admin-products__status is-inactive"
                            }
                          >
                            {active ? "فعال" : "غیرفعال"}
                          </span>
                        </td>

                        <td>
                          <div className="admin-products__actions">
                            <button
                              type="button"
                              onClick={() => openEditForm(product)}
                            >
                              ویرایش
                            </button>

                            <button
                              type="button"
                              className="admin-products__status-action"
                              onClick={() => handleStatusChange(product)}
                            >
                              {active ? "غیرفعال‌سازی" : "فعال‌سازی"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>

      {showForm && (
        <div className="admin-modal">
          <div className="admin-modal__backdrop" onClick={closeForm} />

          <section
            className="admin-modal__content"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-product-form-title"
          >
            <div className="admin-modal__header">
              <h2 id="admin-product-form-title">
                {editingProduct ? "ویرایش محصول" : "افزودن محصول"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                aria-label="بستن"
              >
                ×
              </button>
            </div>

            <form className="admin-product-form" onSubmit={handleSubmit}>
              <div className="admin-product-form__grid">
                <label>
                  نام محصول
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    maxLength={150}
                    required
                  />
                </label>

                <label>
                  اسلاگ انگلیسی
                  <input
                    type="text"
                    dir="ltr"
                    value={form.slug}
                    onChange={(event) =>
                      updateField("slug", event.target.value)
                    }
                    maxLength={160}
                    required
                  />
                </label>

                <label>
                  دسته‌بندی
                  <select
                    value={form.categoryId}
                    onChange={(event) =>
                      updateField("categoryId", event.target.value)
                    }
                    required
                  >
                    <option value="">انتخاب دسته‌بندی</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  قیمت (تومان)
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={form.price}
                    onChange={(event) =>
                      updateField("price", event.target.value)
                    }
                    required
                  />
                </label>
              </div>

              <label>
                توضیحات محصول
                <textarea
                  rows="4"
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                />
              </label>

              {editingProduct ? (
                <div className="admin-product-form__notice">
                  تنوع‌ها و موجودی‌های فعلی این محصول در این ویرایش تغییری
                  نمی‌کنند.
                </div>
              ) : (
                <section className="admin-variants">
                  <div className="admin-variants__header">
                    <h3>تنوع‌ها و موجودی</h3>

                    <button type="button" onClick={addVariant}>
                      افزودن تنوع
                    </button>
                  </div>

                  {form.variants.map((variant, index) => (
                    <div className="admin-variant" key={index}>
                      <div className="admin-variant__fields">
                        <label>
                          سایز
                          <input
                            type="text"
                            value={variant.size}
                            onChange={(event) =>
                              updateVariant(index, "size", event.target.value)
                            }
                            maxLength={30}
                            placeholder="مثلاً XL"
                            required
                          />
                        </label>

                        <label>
                          نام رنگ
                          <input
                            type="text"
                            value={variant.colorName}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "colorName",
                                event.target.value,
                              )
                            }
                            maxLength={60}
                            placeholder="مثلاً مشکی"
                            required
                          />
                        </label>

                        <label>
                          کد رنگ
                          <input
                            type="color"
                            value={variant.colorHex}
                            onChange={(event) =>
                              updateVariant(
                                index,
                                "colorHex",
                                event.target.value,
                              )
                            }
                          />
                        </label>

                        <label>
                          موجودی
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={variant.stock}
                            onChange={(event) =>
                              updateVariant(index, "stock", event.target.value)
                            }
                            required
                          />
                        </label>

                        <label>
                          SKU (اختیاری)
                          <input
                            type="text"
                            dir="ltr"
                            value={variant.sku}
                            onChange={(event) =>
                              updateVariant(index, "sku", event.target.value)
                            }
                            maxLength={80}
                          />
                        </label>
                      </div>

                      {form.variants.length > 1 && (
                        <button
                          type="button"
                          className="admin-variant__remove"
                          onClick={() => removeVariant(index)}
                        >
                          حذف این تنوع
                        </button>
                      )}
                    </div>
                  ))}
                </section>
              )}

              {error && (
                <p className="admin-dashboard__error" role="alert">
                  {error}
                </p>
              )}

              <div className="admin-product-form__actions">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="admin-product-form__cancel"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="admin-product-form__submit"
                >
                  {saving
                    ? "در حال ذخیره..."
                    : editingProduct
                      ? "ذخیره تغییرات"
                      : "ثبت محصول"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}

export default AdminDashboardPage;
