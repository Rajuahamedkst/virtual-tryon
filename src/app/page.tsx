"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("https://virtual-tryon-backend-omega.vercel.app/api/products");
        const data = await res.json();
        if (data.success && Array.isArray(data.products)) {
          setProducts(data.products);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (product: any) => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    localStorage.setItem("cart", JSON.stringify([...storedCart, product]));
    alert(`${product.name} added to cart 🛒`);
  };

  const handleAddToWardrobe = (product: any) => {
    const storedWardrobe = JSON.parse(localStorage.getItem("wardrobe") || "[]");
    localStorage.setItem("wardrobe", JSON.stringify([...storedWardrobe, product]));
    alert(`${product.name} added to wardrobe 👕`);
  };

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <div className="container">
      <h1 className="title">Products</h1>

      {products.length === 0 ? (
        <p className="no-items">No products found.</p>
      ) : (
        <div className="grid">
          {products.map((product) => (
            <div key={product.id} className="card">
              <img src={product.image_url} alt={product.name} className="card-img" />
              <div className="card-body">
                <h3>{product.name}</h3>
                <p className="desc">{product.description}</p>
                <p className="price">${product.price.toFixed(2)}</p>
                <div className="btn-group">
                  <button onClick={() => handleAddToCart(product)} className="btn btn-blue">
                    Add to Cart
                  </button>
                  <button onClick={() => handleAddToWardrobe(product)} className="btn btn-gray">
                    Add to Wardrobe
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
