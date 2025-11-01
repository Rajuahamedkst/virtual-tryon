"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";

export default function WardrobePage() {
  const [wardrobeItems, setWardrobeItems] = useState<any[]>([]);

  useEffect(() => {
    const storedWardrobe = JSON.parse(localStorage.getItem("wardrobe") || "[]");
    setWardrobeItems(storedWardrobe);
  }, []);

  return (
    <>
    <div className="container">
      <h1 className="title">👕 My Wardrobe</h1>

      {wardrobeItems.length === 0 ? (
        <p className="no-items">Your wardrobe is empty.</p>
      ) : (
        <div className="grid">
          {wardrobeItems.map((item, i) => (
            <div key={i} className="card">
              <Image src={item.image_url} 
              alt={item.name}
               className="card-img"
               height={600}
               width={600}
               />
              <div className="card-body">
                <h3>{item.name}</h3>
                <p className="price">${item.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
<div className="virtualtryon">
  <Link href="/virtual-tryon" className="virtual-tryon-link">
    Virtual Tryon
  </Link>
</div>

    </div>
     </>
  );
}
