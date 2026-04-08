import { useState } from "react";
import { supabase } from "../supabaseClient.js";
import AdminForm from "../Components/AdminForm.jsx";
import AdminList from "../Components/AdminList.jsx";

export default function AdminPanel({ products, loading, onDelete, onStockChange, onSaveProduct }) {
  const [formName, setFormName] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formQuantity, setFormQuantity] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formImageFile, setFormImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    let finalImageUrl = formImageUrl;

    // Handle Image Upload if a new file is placed
    if (formImageFile) {
      const fileExt = formImageFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random()}.${fileExt}`;

      // Upload exactly to 'product-images'
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, formImageFile);

      if (uploadError) {
        console.error("Upload error:", uploadError);
        alert("Failed to upload image. Did you name the bucket 'product-images' and set it to Public?");
        return;
      }

      // Grab the URL
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      finalImageUrl = publicUrl;
    }

    const productData = {
      name: formName,
      price: Number(formPrice),
      category: formCategory,
      quantity: Number(formQuantity),
      image_url: finalImageUrl,
    };

    onSaveProduct(productData, editingId);
    resetForm();
  };

  const handleEdit = (product) => {
    setFormName(product.name);
    setFormPrice(product.price);
    setFormCategory(product.category);
    setFormQuantity(product.quantity);
    setFormImageUrl(product.image_url || "");
    setFormImageFile(null);
    setEditingId(product.id);
  };

  const resetForm = () => {
    setFormName("");
    setFormPrice("");
    setFormCategory("");
    setFormQuantity("");
    setFormImageUrl("");
    setFormImageFile(null);
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-pulse text-[#D4AF37] tracking-widest text-sm uppercase">Loading Database...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-12">
      <AdminForm
        formName={formName} setFormName={setFormName}
        formPrice={formPrice} setFormPrice={setFormPrice}
        formCategory={formCategory} setFormCategory={setFormCategory}
        formQuantity={formQuantity} setFormQuantity={setFormQuantity}
        formImageUrl={formImageUrl} setFormImageUrl={setFormImageUrl}
        setFormImageFile={setFormImageFile}

        editingId={editingId}
        handleSubmit={handleSubmit}
        resetForm={resetForm}
      />
      <AdminList
        products={products}
        onStockChange={onStockChange}
        handleEdit={handleEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
