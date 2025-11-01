"use client";
import React, { useState } from "react";

export default function UploadProduct() {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    category: "", // e.g. clothing, accessories
    genderCategory: "", // e.g. mens, womens, kids
    typeCategory: "", // e.g. tops, bottoms, footwear
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const IMGBB_API_KEY = "56e84312d788fcdf018db42d28178873";

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadToImgBB = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const data = await response.json();
    if (data.success) {
      return data.data.url;
    } else {
      throw new Error("Failed to upload image to ImgBB");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageFile) {
      setMessage("❌ Please select an image");
      return;
    }

    setLoading(true);
    setMessage("📤 Uploading image...");

    try {
      // 1️⃣ Upload image to ImgBB
      const imageUrl = await uploadToImgBB(imageFile);

      console.clear();
      console.log("🟢 [DEBUG] Product Upload Data Inspection");
      console.log("=========================================");
      console.log("📸 Uploaded Image URL:", imageUrl);
      console.log("🧾 Product Details:");
      console.table(formData);

      // ✅ Match Supabase lowercase column names
      const payload = {
        name: formData.name,
        price: formData.price,
        description: formData.description,
        category: formData.category,
        gendercategory: formData.genderCategory, // 👈 lowercase for Supabase
        typecategory: formData.typeCategory, // 👈 lowercase for Supabase
        image_url: imageUrl,
      };

      console.log("\n📦 Final Payload (Ready to send to API):");
      console.log(JSON.stringify(payload, null, 2));

      console.log("=========================================");
      console.log("✅ [DEBUG] No POST request made — just showing the data.");
      console.log("=========================================");

      // 2️⃣ (Commented out) Send to backend later

      setMessage("💾 Saving product...");
      const response = await fetch("https://virtual-tryon-backend-omega.vercel.app/api/addproducts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (data.success) {
        setMessage("✅ Product uploaded successfully!");
        setFormData({
          name: "",
          price: "",
          description: "",
          category: "",
          genderCategory: "",
          typeCategory: "",
        });
        setImageFile(null);
        setImagePreview("");
      } else {
        setMessage("❌ " + data.error);
      }
   

      setMessage("🧩 Data logged successfully — check console.");
    } catch (error: any) {
      console.error("❌ Debug Error:", error.message);
      setMessage("❌ Error: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">
      <h2 className="upload-title">Upload New Product</h2>

      <form className="upload-form" onSubmit={handleSubmit}>
        {/* Product Name */}
        <div className="form-group">
          <label>Name</label>
          <input name="name" value={formData.name} onChange={handleChange} required />
        </div>

        {/* Price */}
        <div className="form-group">
          <label>Price</label>
          <input
            name="price"
            type="number"
            step="0.01"
            value={formData.price}
            onChange={handleChange}
            required
          />
        </div>

        {/* Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        {/* Main Category */}
        <div className="form-group">
          <label>Main Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Select main category</option>
            <option value="clothing">Clothing</option>
            <option value="footwear">Footwear</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        {/* Gender Category */}
        <div className="form-group">
          <label>Gender Category</label>
          <select
            name="genderCategory"
            value={formData.genderCategory}
            onChange={handleChange}
            required
          >
            <option value="">Select gender</option>
            <option value="mens">Mens</option>
            <option value="womens">Womens</option>
            <option value="kids">Kids</option>
          </select>
        </div>

        {/* Type Category */}
        <div className="form-group">
          <label>Type Category</label>
          <select
            name="typeCategory"
            value={formData.typeCategory}
            onChange={handleChange}
            required
          >
            <option value="">Select type</option>
            <option value="tops">Tops</option>
            <option value="bottoms">Bottoms</option>
            <option value="footwear">Footwear</option>
          </select>
        </div>

        {/* Product Image */}
        <div className="form-group">
          <label>Product Image</label>
          <input type="file" accept="image/*" onChange={handleImageChange} required />
          {imagePreview && (
            <div style={{ marginTop: "10px", textAlign: "center" }}>
              <img
                src={imagePreview}
                alt="Preview"
                style={{
                  maxWidth: "200px",
                  maxHeight: "200px",
                  borderRadius: "8px",
                }}
              />
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="upload-button">
          {loading ? "Uploading..." : "Upload Product"}
        </button>
      </form>

      {message && <p className="upload-message">{message}</p>}
    </div>
  );
}
