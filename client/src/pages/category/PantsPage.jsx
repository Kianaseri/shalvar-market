import ProductList from "../../components/productList/ProductList";

function PantsPage({ searchTerm }) {
  return (
    <main>
      <ProductList
        searchTerm={searchTerm}
        categoryId="pants"
        title="انواع شلوار زنانه"
        description="مدل‌های مختلف شلوار را مشاهده و انتخاب کن."
      />
    </main>
  );
}

export default PantsPage;
