import React, { useEffect, useState } from 'react';
import { getMarketplaceItems } from '../services/marketplaceService';
import { purchaseItem } from '../services/transactionService';
import { apiFetch } from '../utils/api';
import MarketplaceCard from '../components/MarketplaceCard';
import LoadingSpinner from '../components/LoadingSpinner';

const MarketplacePage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);
  
  // Modal State
  const [selectedItem, setSelectedItem] = useState(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itemsData, userData] = await Promise.all([
          getMarketplaceItems(),
          apiFetch("/api/users/me")
        ]);
        setItems(itemsData || []);
        setUser(userData);
      } catch (err) {
        setError(err.message || "Failed to load marketplace content.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenPurchase = (item) => {
    setSelectedItem(item);
    setPurchaseSuccess(false);
  };

  const handleConfirmPurchase = async () => {
    if (!user || !selectedItem) return;
    
    setIsPurchasing(true);
    setError(null);
    try {
      await purchaseItem(user.id, selectedItem.id, selectedItem.price);
      setPurchaseSuccess(true);
      setTimeout(() => {
        setSelectedItem(null);
        setPurchaseSuccess(false);
      }, 2000);
    } catch (err) {
      setError(err.message || "Purchase failed. Please try again.");
    } finally {
      setIsPurchasing(false);
    }
  };

  if (loading) return <LoadingSpinner message="Browsing the eco marketplace..." />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 relative">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-green-900 sm:text-5xl">
          Eco Marketplace
        </h1>
        <p className="mt-4 text-xl text-green-700 max-w-2xl mx-auto">
          Support verified sustainable projects and offset your carbon footprint with just a few clicks.
        </p>
      </div>

      {error && !selectedItem && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-xl shadow-sm max-w-lg mx-auto mb-8">
          <div className="flex">
            <span className="text-red-400 text-xl">⚠️</span>
            <p className="ml-3 text-sm text-red-700 font-medium">{error}</p>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-20 bg-white/50 rounded-3xl border-2 border-dashed border-green-200">
          <span className="text-6xl block mb-4">🍃</span>
          <p className="text-green-800 text-lg font-medium">The marketplace is currently quiet. Check back soon for new actions!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {items.map(item => (
            <MarketplaceCard key={item.id} item={item} onPurchase={handleOpenPurchase} />
          ))}
        </div>
      )}

      {/* 🔥 PURCHASE MODAL */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8">
              {purchaseSuccess ? (
                <div className="text-center py-10">
                  <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                    ✅
                  </div>
                  <h2 className="text-2xl font-bold text-green-900 mb-2">Purchase Successful!</h2>
                  <p className="text-green-700">Thank you for your contribution to a greener planet.</p>
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-green-900">Complete Purchase</h2>
                      <p className="text-green-700 text-sm">Verify details before proceeding</p>
                    </div>
                    <button 
                      onClick={() => setSelectedItem(null)}
                      className="text-gray-400 hover:text-gray-600 text-2xl"
                    >
                      &times;
                    </button>
                  </div>

                  <div className="bg-green-50 rounded-2xl p-6 mb-6 border border-green-100">
                    <div className="flex justify-between mb-4">
                      <span className="text-green-800 font-medium">Item:</span>
                      <span className="text-green-900 font-bold">{selectedItem.itemName || selectedItem.name}</span>
                    </div>
                    <div className="flex justify-between mb-4">
                      <span className="text-green-800 font-medium">Offset:</span>
                      <span className="text-green-600 font-bold">+{selectedItem.carbonOffset} kg CO₂</span>
                    </div>
                    <div className="flex justify-between pt-4 border-t border-green-200">
                      <span className="text-green-900 font-bold text-lg">Total Cost:</span>
                      <span className="text-blue-600 font-black text-xl">₹{selectedItem.price}</span>
                    </div>
                  </div>

                  {error && (
                    <p className="text-red-500 text-sm mb-4 font-medium">❌ {error}</p>
                  )}

                  <button 
                    onClick={handleConfirmPurchase}
                    disabled={isPurchasing}
                    className={`w-full py-4 rounded-2xl font-bold text-white transition-all shadow-lg ${
                      isPurchasing 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-green-600 hover:bg-green-700 hover:scale-[1.02] active:scale-[0.98]'
                    }`}
                  >
                    {isPurchasing ? 'Processing...' : 'Confirm & Pay Now'}
                  </button>
                  <p className="text-center text-gray-400 text-xs mt-4">
                    Secure transaction powered by EcoPay
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketplacePage;
