import ProductList from "../Components/ProductList.jsx";

export default function ShopView({ products, loading }) {
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse text-[#D4AF37] tracking-widest text-sm uppercase">Loading Database...</div>
      </div>
    );
  }

  return <ProductList products={products} />;
}
