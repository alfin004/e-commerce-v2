import React, { useState, useEffect } from "react";

// FALLBACK DATA
const fallbackData = {
  BusinessName: "Demo",
  BusinessType: "Shop",
  Address: "Place",
  MobileNo: "9895254495",
  Pincode: "0",
  MapLocation: "",
  ShopUsername: "demo",
  ConvenienceFee: 5.0,
  Modes: ["Delivery", "TakeAway"],
  Description: "",
  Items: [
    { id: 1, Name: "demo item 1", Rate: 4350, Discount: 0, combo_quantity: 3, combo_discount: 10, Category: "category1", Stock: true, image1: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_300,h_300,c_fit/FOOD_CATALOG/IMAGES/CMS/2026/1/5/185b654c-4ff2-42ca-991e-11caf0781cb5_9fd71142-80db-4471-bec2-f80db3b1e08f.jpg" },
    { id: 2, Name: "demo item 2", Rate: 1000, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "category1", Stock: true, image1: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_300,h_300,c_fit/FOOD_CATALOG/IMAGES/CMS/2026/1/5/185b654c-4ff2-42ca-991e-11caf0781cb5_9fd71142-80db-4471-bec2-f80db3b1e08f.jpg" },
    { id: 3, Name: "demo item 3", Rate: 530, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "category2", Stock: true, image1: "https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_300,h_300,c_fit/FOOD_CATALOG/IMAGES/CMS/2026/1/5/40b16d1c-c89d-4938-8a34-031e6792ee0f_3b7f3b2b-cd20-47c0-b68e-9740ee2c3c6a.jpg" },
    { id: 4, Name: "demo item 4", Rate: 120, Discount: 0, combo_quantity: 0, combo_discount: 0, Category: "category3", Stock: false, image1: "https://drive.usercontent.google.com/download?id=1qQqEh6DVR0WZJ815wJoGYCG8sApyxuXY&export=view" },
    { id: 5, Name: "demo item 5", Rate: 250, Discount: 20, combo_quantity: 0, combo_discount: 0, Category: "category2", Stock: true, image1: "https://cdn.pixabay.com/photo/2015/12/22/04/00/photo-1103594_1280.png" }
  ]
};

const getDiscountedRate = (item) =>
  item.Discount
    ? Math.round(item.Rate - (item.Rate * item.Discount) / 100)
    : item.Rate;

export default function App() {
  const [storeData, setStoreData] = useState(fallbackData);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [page, setPage] = useState("shop");
  const [category, setCategory] = useState("All");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [selectedMode, setSelectedMode] = useState(fallbackData.Modes[0]);

  useEffect(() => {
    const pathParts = window.location.pathname.split("/").filter(Boolean);
    const viewIndex = pathParts.indexOf("view");

    if (viewIndex !== -1 && pathParts[viewIndex + 1]) {
      const storeName = pathParts[viewIndex + 1];

      fetch(`https://api.zentroxs.online/getitems?shop_username=${storeName}`, {
        headers: { accept: "application/json" }
      })
        .then(res => {
          if (!res.ok) throw new Error("API failed");
          return res.json();
        })
        .then(result => {
          if (result && result.Items) {
            setStoreData(result);
            setSelectedMode(result.Modes?.[0] || "Delivery");
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const categories = ["All", ...new Set(storeData.Items.map(i => i.Category))];

  const filteredItems =
    category === "All"
      ? storeData.Items
      : storeData.Items.filter(i => i.Category === category);

  const addToCart = (item) => {
    if (!item.Stock) return;
    setCart(prev => {
      const found = prev.find(p => p.id === item.id);
      if (found)
        return prev.map(p =>
          p.id === item.id ? { ...p, qty: p.qty + 1 } : p
        );
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev =>
      prev
        .map(p => (p.id === id ? { ...p, qty: p.qty + delta } : p))
        .filter(p => p.qty > 0)
    );
  };

  const getQty = id => cart.find(i => i.id === id)?.qty || 0;

  const cartWithTotals = cart.map(item => {
    const basePrice = getDiscountedRate(item);
    const subtotal = basePrice * item.qty;

    let comboSavings = 0;
    let comboApplied = false;

    if (item.combo_quantity > 0 && item.qty >= item.combo_quantity) {
      comboSavings = Math.round((subtotal * item.combo_discount) / 100);
      comboApplied = true;
    }

    return {
      ...item,
      comboSavings,
      comboApplied,
      finalTotal: subtotal - comboSavings
    };
  });

  const itemsTotal = cartWithTotals.reduce((s, i) => s + i.finalTotal, 0);
  const grandTotal = itemsTotal + (cart.length ? storeData.ConvenienceFee : 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  const handleWhatsAppCheckout = () => {
    if (!acceptedTerms || cart.length === 0) return;

    const orderLines = cartWithTotals
      .map(
        i =>
          `${i.Name} x${i.qty} = ₹${i.finalTotal}$${
            i.comboApplied ? ` (Combo Applied -₹${i.comboSavings})` : ""
          }`
      )
      .join("\n");

    const message = `Mode: ${selectedMode}\n\n${orderLines}\n\nItems Total: ₹${itemsTotal}\nConvenience Fee: ₹${storeData.ConvenienceFee}\nGrand Total: ₹${grandTotal}`;

    window.location.href = `https://wa.me/91${storeData.MobileNo}?text=${encodeURIComponent(
      message
    )}`;
  };

  return loading ? (
    <div className="min-h-screen flex items-center justify-center bg-blue-50">
      <div className="text-blue-700 font-semibold">Loading store...</div>
    </div>
  ) : (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 to-blue-200 p-4">
      <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden">
        {page === "shop" && (
          <div>
            <div className="p-6 flex justify-between items-center">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-blue-700">
                  {storeData.BusinessName}
                </h1>
                <p className="text-sm text-gray-500">
                  {storeData.Address}
                </p>
              </div>
              <button
                onClick={() => setPage("checkout")}
                className="bg-blue-600 text-white px-6 py-3 rounded-full"
              >
                Cart ({totalItems})
              </button>
            </div>

            <div className="px-6 pb-4 flex flex-wrap gap-3">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-5 py-2 rounded-full text-sm ${
                    category === cat
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="px-6 pb-28 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredItems.map(item => {
                const qty = getQty(item.id);
                return (
                  <div
                    key={item.id}
                    className={`relative rounded-2xl p-4 shadow-md ${
                      item.Stock
                        ? "bg-white"
                        : "bg-gray-200 opacity-60 pointer-events-none"
                    }`}
                  >
                    {item.combo_quantity > 0 && (
                      <div className="absolute top-3 left-3 bg-green-600 text-white text-xs px-3 py-1 rounded-full">
                        Buy {item.combo_quantity}+ get {item.combo_discount}% OFF
                      </div>
                    )}

                    <img
                      src={item.image1}
                      alt={item.Name}
                      className="h-28 w-full object-contain mb-3"
                    />

                    <p className="font-medium text-sm">{item.Name}</p>
                    <p className="font-bold text-blue-700">
                      ₹{getDiscountedRate(item)}
                    </p>

                    {item.Stock &&
                      (qty === 0 ? (
                        <button
                          onClick={() => addToCart(item)}
                          className="mt-3 w-full bg-blue-600 text-white py-2 rounded-full"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="mt-3 flex justify-between items-center bg-blue-50 rounded-full px-4 py-2">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                          >
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                          >
                            +
                          </button>
                        </div>
                      ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {page === "checkout" && (
          <div className="p-6">
            <button
              onClick={() => setPage("shop")}
              className="text-blue-600 mb-4"
            >
              ← Back
            </button>

            {cartWithTotals.map(item => (
              <div
                key={item.id}
                className="bg-gray-50 rounded-xl p-4 mb-3"
              >
                <div className="flex justify-between">
                  <span>
                    {item.Name} x{item.qty}
                  </span>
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
              <div className="flex justify-between">
                <span>Items Total</span>
                <span>₹{itemsTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Convenience Fee</span>
                <span>₹{storeData.ConvenienceFee}</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Grand Total</span>
                <span>₹{grandTotal}</span>
              </div>
            </div>

            <div className="mt-6">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={e => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  I accept Terms & Conditions to submit through WhatsApp
                </span>
              </label>

              <button
                onClick={handleWhatsAppCheckout}
                disabled={!acceptedTerms}
                className={`mt-4 w-full py-3 rounded-2xl text-white font-semibold ${
                  acceptedTerms ? "bg-green-600" : "bg-gray-400"
                }`}
              >
                Submit Order via WhatsApp
              </button>
            </div>
          </div>
        )}

        {showTerms && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-2xl w-96 max-w-[95%]">
              <h3 className="text-lg font-bold text-blue-700 mb-3">
                Terms & Conditions
              </h3>
              <ul className="text-sm text-gray-600 space-y-2 list-disc pl-4">
                <li>Orders are confirmed via WhatsApp only.</li>
                <li>Prices and stock may change without notice.</li>
                <li>Final price may vary.</li>
                <li>
                  I accept Terms & Conditions to submit through WhatsApp.
                </li>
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
