import React, { useState } from "react";

const data = {
  BusinessName: "Metro Accessories",
  Address: "Velur, Thrissur",
  MobileNo: "9400246236",
  ConvenienceFee: 5.0,
  Modes: ["Delivery", "TakeAway"],
  Items: [
    { id: 1, Name: "Heatex 5ltr", Rate: 4350, Discount: 0, combo_quantity: 3, combo_discount: 10, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 2, Name: "Heatex 1.2ltr", Rate: 1000, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 3, Name: "Heatex 1ltr", Rate: 530, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103595_1280.png" },
    { id: 4, Name: "Silicon Clear", Rate: 120, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Sealants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 5, Name: "Silicone Weather Clear", Rate: 250, Discount: 20, combo_quantity: 0, combo_discount: 0, Category: "Sealants", Stock: false, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" }
  ]
};

const getDiscountedRate = (item) =>
  item.Discount ? Math.round(item.Rate - (item.Rate * item.Discount) / 100) : item.Rate;

export default function App() {
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("shop");
  const [category, setCategory] = useState("All");
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const categories = ["All", ...new Set(data.Items.map(i => i.Category))];

  const filteredItems = category === "All"
    ? data.Items
    : data.Items.filter(i => i.Category === category);

  const addToCart = (item) => {
    if (!item.Stock) return;
    setCart(prev => {
      const found = prev.find(p => p.id === item.id);
      if (found) return prev.map(p => p.id === item.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const getQty = id => cart.find(i => i.id === id)?.qty || 0;

  const itemsTotal = cart.reduce((sum, item) => {
    const price = getDiscountedRate(item);
    return sum + price * item.qty;
  }, 0);

  const grandTotal = itemsTotal + (cart.length ? data.ConvenienceFee : 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-2xl p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-blue-700">{data.BusinessName}</h1>
          <button
            onClick={() => setPage("checkout")}
            className="bg-blue-600 text-white px-6 py-3 rounded-full"
          >
            Cart ({totalItems})
          </button>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm ${category === cat ? "bg-blue-600 text-white" : "bg-gray-100"}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredItems.map(item => {
            const qty = getQty(item.id);
            return (
              <div key={item.id} className={`p-4 rounded-2xl shadow ${item.Stock ? "" : "opacity-50"}`}>
                <img src={item.image1} className="h-28 w-full object-contain mb-3" />
                <p className="font-medium text-sm">{item.Name}</p>
                <p className="font-bold text-blue-700">₹{getDiscountedRate(item)}</p>
                {item.Stock && (
                  qty === 0 ? (
                    <button onClick={() => addToCart(item)} className="mt-3 w-full bg-blue-600 text-white py-2 rounded-full">
                      Add
                    </button>
                  ) : (
                    <p className="mt-2 text-center font-semibold">{qty} in cart</p>
                  )
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}