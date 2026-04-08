import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient.js";
import Header from "./Components/Header.jsx";
import ShopView from "./Pages/ShopView.jsx";
import AdminPanel from "./Pages/AdminPanel.jsx";

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("shop"); // 'shop' or 'admin'

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("Inventory")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error fetching products:", error);
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  };

  const handleStockChange = async (id, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 0) return; // Prevent negative stock

    // Optimistic UI update instantly shows color and quantity changes
    setProducts(products.map(p => p.id === id ? { ...p, quantity: newQuantity } : p));

    const { error } = await supabase
      .from("Inventory")
      .update({ quantity: newQuantity })
      .eq("id", id);

    if (error) {
      console.error("Error updating stock:", error);
      fetchProducts(); // Revert on error
    }
  };

  const handleDelete = async (id) => {
    // Optimistic UI update
    setProducts(products.filter(p => p.id !== id));

    const { error } = await supabase
      .from("Inventory")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error deleting product:", error);
      fetchProducts();
    }
  };

  const handleSaveProduct = async (productData, editingId) => {
    if (editingId) {
      const { data, error } = await supabase
        .from("Inventory")
        .update(productData)
        .eq("id", editingId)
        .select();

      if (error) {
        console.error("Error updating product:", error);
      } else if (data) {
        setProducts(products.map(p => p.id === editingId ? data[0] : p));
      }
    } else {
      const { data, error } = await supabase
        .from("Inventory")
        .insert([productData])
        .select();

      if (error) {
        console.error("Error creating product:", error);
      } else if (data) {
        setProducts([...products, data[0]]);
      }
    }
  };

  return (
    <div className="min-h-screen bg-white text-stone-800 font-sans flex flex-col">
      <Header view={view} setView={setView} />

      <main className="max-w-7xl mx-auto px-6 py-12 flex-1 w-full">
        {view === 'shop' ? (
          <ShopView
            products={products}
            loading={loading}
          />
        ) : (
          <AdminPanel
            products={products}
            loading={loading}
            onDelete={handleDelete}
            onStockChange={handleStockChange}
            onSaveProduct={handleSaveProduct}
          />
        )}
      </main>
    </div>
  );
}

export default App;
