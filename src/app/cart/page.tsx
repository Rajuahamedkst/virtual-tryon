"use client";
import { useState, useEffect } from "react";

export default function CartPage() {
  const [cartItems, setCartItems] = useState<any[]>([]);

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartItems(storedCart);
  }, []);

  return (
    <div className="container">
      <h1 className="title">🛒 My Cart</h1>

      {cartItems.length === 0 ? (
        <p className="no-items">Your cart is empty.</p>
      ) : (
        <div className="grid">
          {cartItems.map((item, i) => (
            <div key={i} className="card">
              <img src={item.image_url} alt={item.name} className="card-img" />
              <div className="card-body">
                <h3>{item.name}</h3>
                <p className="price">${item.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
