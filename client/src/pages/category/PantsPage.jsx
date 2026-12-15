import ProductList from "../../components/productList/ProductList";

function PantsPage({ searchTerm, products, loading, error }) {
  return (
    <main>
      <ProductList
        products={products}
        searchTerm={searchTerm}
        categoryId="pants"
        title="انواع شلوار زنانه"
        description="مدل‌های مختلف شلوار را مشاهده و انتخاب کن."
        loading={loading}
        error={error}
      />
    </main>
  );
}

export default PantsPage;
