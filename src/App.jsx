import React, { useState } from "react";

// FULL JSON
const data = {
  BusinessName: "Metro Accessories",
  BusinessType: "Shop",
  Address: "Velur, Thrissur",
  MobileNo: "9400246236",
  Pincode: "680601",
  MapLocation: "https://www.google.com/maps/place/Metro+Accessories",
  ShopUsername: "metrovelur",
  ConvenienceFee: 5.0,
  Modes: ["Delivery", "TakeAway"],
  Description: "",
  Items: [
    { id: 1, Name: "Heatex 5ltr", Rate: 4350, Discount: 0, combo_quantity: 3, combo_discount: 10, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 2, Name: "Heatex 1.2ltr", Rate: 1000, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 3, Name: "Heatex 1ltr", Rate: 530, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Coolants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103595_1280.png" },
    { id: 4, Name: "Silicon Clear", Rate: 120, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "Sealants", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" },
    { id: 5, Name: "Silicone Weather Clear", Rate: 250, Discount: 20, combo_quantity: 0, combo_discount: 0, Category: "Sealants", Stock: false, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" }
  ]
};

const getDiscountedRate = (item) => {
  if (!item.Discount) return item.Rate;
  return Math.round(item.Rate - (item.Rate * item.Discount) / 100);
};

export default function App() {
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("shop");
  const [category, setCategory] = useState("All");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [selectedMode, setSelectedMode] = useState(data.Modes[0]);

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

  const updateQty = (id, delta) => {
    setCart(prev => prev
      .map(p => p.id === id ? { ...p, qty: p.qty + delta } : p)
      .filter(p => p.qty > 0)
    );
  };

  const getQty = (id) => cart.find(i => i.id === id)?.qty || 0;

  // ---- COMBO SYSTEM ----
  const cartWithTotals = cart.map(item => {
    const basePrice = getDiscountedRate(item);
    const subtotal = basePrice * item.qty;

    let comboSavings = 0;
    let comboApplied = false;

    if (item.combo_quantity > 0 && item.qty >= item.combo_quantity) {
      comboSavings = Math.round((subtotal * item.combo_discount) / 100);
      comboApplied = true;
    }

    const finalTotal = subtotal - comboSavings;

    return { ...item, comboSavings, finalTotal, comboApplied };
  });

  const itemsTotal = cartWithTotals.reduce((s, i) => s + i.finalTotal, 0);
  const grandTotal = itemsTotal + (cart.length ? data.ConvenienceFee : 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  const handleWhatsAppCheckout = () => {
    if (!acceptedTerms || cart.length === 0) return;

    const orderLines = cartWithTotals
      .map(i => `${i.Name} x${i.qty} = ₹${i.finalTotal}${i.comboApplied ? ` (Combo Applied -₹${i.comboSavings})` : ""}`)
      .join("\n");

    const message = `Mode: ${selectedMode}\n\n${orderLines}\n\nItems Total: ₹${itemsTotal}\nConvenience Fee: ₹${data.ConvenienceFee}\nGrand Total: ₹${grandTotal}`;

    window.location.href = `https://wa.me/91${data.MobileNo}?text=${encodeURIComponent(message)}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 p-4">
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">

        {/* SHOP PAGE */}
        {page === "shop" && (
          <div className="transition-all duration-500 animate-[fadeIn_.4s_ease-in-out]">

            <div className="p-6 flex justify-between items-center">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-blue-700">{data.BusinessName}</h1>
                <p className="text-sm text-gray-500">{data.Address}</p>
              </div>
              <button
                onClick={() => setPage("checkout")}
                className="bg-blue-600 text-white px-6 py-3 rounded-full shadow-lg hover:scale-105 transition-transform"
              >
                Cart ({totalItems})
              </button>
            </div>

            {/* Categories */}
            <div className="px-6 pb-4 flex flex-wrap gap-3">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm transition-all ${
                    category === cat
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-blue-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* PRODUCTS (2 columns mobile fixed) */}
            <div className="px-6 pb-28 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredItems.map(item => {
                const discountedRate = getDiscountedRate(item);
                const qty = getQty(item.id);

                return (
                  <div
                    key={item.id}
                    className={`relative rounded-2xl p-4 shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                      item.Stock ? "bg-white" : "bg-gray-200 opacity-60 pointer-events-none"
                    }`}
                  >
                    {!item.Stock && (
                      <div className="text-xs font-semibold text-red-600 mb-2">Out of Stock</div>
                    )}

                    {item.combo_quantity > 0 && (
                      <div className="absolute top-3 left-3 bg-green-600 text-white text-xs px-3 py-1 rounded-full shadow-md">
                        Buy {item.combo_quantity}+ get {item.combo_discount}% OFF
                      </div>
                    )}

                    <img src={item.image1} alt={item.Name} className="h-28 w-full object-contain mb-3" />

                    <p className="font-medium text-sm">{item.Name}</p>

                    <div className="flex gap-2 items-center text-sm mt-1">
                      {item.Discount > 0 && (
                        <span className="line-through text-gray-400">₹{item.Rate}</span>
                      )}
                      <span className="font-bold text-blue-700">₹{discountedRate}</span>
                    </div>

                    {item.Stock && (
                      qty === 0 ? (
                        <button
                          onClick={() => addToCart(item)}
                          className="mt-3 w-full bg-blue-600 text-white py-2 rounded-full hover:bg-blue-700 transition-all"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="mt-3 flex justify-between items-center bg-blue-50 rounded-full px-4 py-2">
                          <button onClick={() => updateQty(item.id, -1)}>-</button>
                          <span>{qty}</span>
                          <button onClick={() => updateQty(item.id, 1)}>+</button>
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>

            {/* Bottom Cart Bar (Restored) */}
            {cart.length > 0 && (
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] md:w-[600px]">
                <button
                  onClick={() => setPage("checkout")}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl shadow-xl flex justify-between px-6 text-lg font-semibold hover:scale-105 transition-transform"
                >
                  <span>{totalItems} Items</span>
                  <span>₹{itemsTotal}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* CHECKOUT */}
        {page === "checkout" && (
          <div className="p-6 transition-all duration-500 animate-[fadeIn_.4s_ease-in-out]">
            <button onClick={() => setPage("shop")} className="text-blue-600 mb-4">← Back</button>

            {cartWithTotals.map(item => (
              <div key={item.id} className="bg-gray-50 rounded-xl p-4 mb-3">
                <div className="flex justify-between">
                  <span>{item.Name} x{item.qty}</span>
                  <span>₹{item.finalTotal}</span>
                </div>
                {item.comboApplied && (
                  <div className="text-xs text-green-600 mt-1">
                    Combo Discount Applied: -₹{item.comboSavings}
                  </div>
                )}
              </div>
            ))}

            <div className="bg-white rounded-xl p-4 shadow mt-4 space-y-2">
              <div className="flex justify-between"><span>Items Total</span><span>₹{itemsTotal}</span></div>
              <div className="flex justify-between"><span>Convenience Fee</span><span>₹{data.ConvenienceFee}</span></div>
              <div className="flex justify-between font-bold text-lg"><span>Grand Total</span><span>₹{grandTotal}</span></div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-medium mb-2">Select Mode</p>
              <div className="flex gap-3">
                {data.Modes.map(mode => (
                  <button
                    key={mode}
                    onClick={() => setSelectedMode(mode)}
                    className={`flex-1 py-2 rounded-xl ${selectedMode === mode ? "bg-blue-600 text-white" : "bg-gray-100"}`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Terms Section */}
            <div className="mt-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I accept <span onClick={() => setShowTerms(true)} className="text-blue-600 underline cursor-pointer">Terms & Conditions</span> to submit through WhatsApp
                </span>
              </label>

              <button
                onClick={handleWhatsAppCheckout}
                disabled={!acceptedTerms}
                className={`mt-4 w-full py-3 rounded-2xl text-white font-semibold transition-all ${
                  acceptedTerms ? "bg-green-600 hover:bg-green-700" : "bg-gray-400"
                }`}
              >
                Submit Order via WhatsApp
              </button>
            </div>
          </div>
        )}

        {/* TERMS MODAL */}
        {showTerms && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl w-96 max-w-[95%]">
              <h3 className="text-lg font-bold text-blue-700 mb-3">Terms & Conditions</h3>
              <ul className="text-sm text-gray-600 space-y-2 list-disc pl-4">
                <li>Orders are confirmed via WhatsApp only.</li>
                <li>Prices and stock may change without notice.</li>
                <li>Final price may vary.</li>
                <li>I accept Terms & Conditions to submit through WhatsApp.</li>
              </ul>
              <button
                onClick={() => setShowTerms(false)}
                className="mt-4 w-full bg-blue-600 text-white py-2 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
