import ProductList from "../../components/productList/ProductList";

function PantsPage({ searchTerm }) {
  return (
    <main className="container category-page">
      <h1 className="category-page__title">انواع شلوار زنانه</h1>
      <p className="category-page__description">
        مدل‌های مختلف شلوار را مشاهده و انتخاب کن.
      </p>

      <ProductList searchTerm={searchTerm || "شلوار"} />
    </main>
  );
}

export default PantsPage;
