import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Purchase } from '../types';
import { Search, Filter, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import { motion } from 'motion/react';

export default function PurchaseHistory() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'purchases'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const purchasesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Purchase[];
      setPurchases(purchasesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredPurchases = purchases.filter(p => 
    p.itemName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Group by item to see price trends
  const itemStats = purchases.reduce((acc, p) => {
    if (!acc[p.itemId]) acc[p.itemId] = [];
    acc[p.itemId].push(p);
    return acc;
  }, {} as Record<string, Purchase[]>);

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Purchase History</h1>
          <p className="text-zinc-500">Review your past shopping trips and price trends.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search by item name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-2.5 rounded-xl border border-black/5 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
          />
        </div>
      </header>

      <div className="bg-white rounded-3xl border border-black/5 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-black/5">
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Date</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Item</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Quantity</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Price</th>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">Unit Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {filteredPurchases.map((p) => {
                const unitPrice = (p.pricePaid / p.quantity).toFixed(2);
                
                // Simple trend indicator (compare with previous purchase of same item)
                const itemPurchases = itemStats[p.itemId] || [];
                const currentIndex = itemPurchases.findIndex(ip => ip.id === p.id);
                const prevPurchase = itemPurchases[currentIndex + 1];
                
                let trend = null;
                if (prevPurchase) {
                  const prevUnitPrice = prevPurchase.pricePaid / prevPurchase.quantity;
                  const currentUnitPrice = p.pricePaid / p.quantity;
                  if (currentUnitPrice < prevUnitPrice) trend = 'down';
                  else if (currentUnitPrice > prevUnitPrice) trend = 'up';
                }

                return (
                  <motion.tr 
                    key={p.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-zinc-50/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-zinc-600">{p.date}</td>
                    <td className="px-6 py-4 font-bold">{p.itemName}</td>
                    <td className="px-6 py-4 text-sm text-zinc-500">{p.quantity} {p.unit}</td>
                    <td className="px-6 py-4 font-bold text-emerald-600">₹{p.pricePaid}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">₹{unitPrice}/{p.unit}</span>
                        {trend === 'down' && <TrendingDown size={14} className="text-emerald-500" />}
                        {trend === 'up' && <TrendingUp size={14} className="text-red-500" />}
                        {!trend && <Minus size={14} className="text-zinc-300" />}
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
          {!loading && filteredPurchases.length === 0 && (
            <div className="py-20 text-center text-zinc-400 italic">
              No purchase records found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
