import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { getUserTransactions, getUserTotalSpent, getUserTransactionCount } from '../services/transactionService';
import LoadingSpinner from '../components/LoadingSpinner';

const Transactions = () => {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ totalSpent: 0, count: 0, co2Offset: 0 });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userData = await apiFetch("/api/users/me");
        setUser(userData);
        if (userData) {
          const [txs, totalSpentRes, countRes] = await Promise.all([
            getUserTransactions(userData.id),
            getUserTotalSpent(userData.id),
            getUserTransactionCount(userData.id)
          ]);

          setTransactions(txs || []);
          
          // Calculate CO2 Offset (dummy calculation based on transactions if not in backend)
          const totalCo2 = (txs || []).reduce((acc, tx) => acc + (tx.carbonOffset || 0), 0);
          
          setStats({
            totalSpent: totalSpentRes.totalAmount || 0,
            count: countRes.count || 0,
            co2Offset: totalCo2 || (countRes.count * 25) // fallback dummy
          });
        }
      } catch (err) {
        setError(err.message || "Failed to load transaction data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredTransactions = transactions.filter(tx => {
    const marchesSearch = (tx.itemName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || (tx.status || 'COMPLETED').toUpperCase() === statusFilter.toUpperCase();
    return marchesSearch && matchesStatus;
  });

  if (loading) return <LoadingSpinner message="Accessing your transaction ledger..." />;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {/* Header & Stats */}
      <div className="mb-10">
        <h1 className="text-4xl font-extrabold text-green-900 flex items-center gap-3">
          <span className="text-3xl">💳</span> Transactions
        </h1>
        <p className="text-green-700 mt-2 font-medium">View your marketplace purchases and track their status.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-green-50 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Transactions</p>
              <h3 className="text-3xl font-black text-green-900">{stats.count}</h3>
            </div>
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-xl">📄</div>
          </div>
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-green-50 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">Total Spent</p>
              <h3 className="text-3xl font-black text-blue-600">₹{stats.totalSpent.toLocaleString()}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl">💰</div>
          </div>
          <div className="bg-white p-6 rounded-[24px] shadow-sm border border-green-50 flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm font-bold uppercase tracking-wider">CO₂ Offset</p>
              <h3 className="text-3xl font-black text-emerald-600">{stats.co2Offset.toLocaleString()} kg</h3>
            </div>
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center text-xl">🌿</div>
          </div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="bg-white/80 backdrop-blur-md p-4 rounded-[32px] border border-green-100 shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input 
            type="text" 
            placeholder="Search by item, type, or status..." 
            className="w-full pl-12 pr-4 py-3 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-green-500 outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
          {['All', 'Pending', 'Completed'].map(status => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                statusFilter === status 
                ? 'bg-white text-green-800 shadow-sm scale-105' 
                : 'text-gray-500 hover:text-green-700'
              }`}
            >
              {status}
              {status === 'All' && <span className="ml-2 opacity-50">{stats.count}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-[40px] shadow-xl border border-green-50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-green-50/50">
                <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Date</th>
                <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Item</th>
                <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Qty</th>
                <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest">Amount</th>
                <th className="px-8 py-5 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-8 py-20 text-center text-gray-400 italic">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-green-50/30 transition-colors">
                    <td className="px-8 py-6">
                      <p className="text-sm font-bold text-gray-900">
                        {new Date(tx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center text-sm">🌱</div>
                        <p className="font-bold text-green-900">{tx.itemName || 'Marketplace Item'}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-center font-bold text-gray-600">
                      1
                    </td>
                    <td className="px-8 py-6">
                      <p className="font-black text-green-700">₹{tx.amount.toLocaleString()}</p>
                    </td>
                    <td className="px-8 py-6 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        (tx.status || 'COMPLETED').toUpperCase() === 'COMPLETED' 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-orange-100 text-orange-700'
                      }`}>
                        {tx.status || 'COMPLETED'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
