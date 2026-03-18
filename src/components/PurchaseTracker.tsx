import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, Timestamp, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Item, Purchase } from '../types';
import { Plus, Calendar, IndianRupee, Scale, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

export default function PurchaseTracker() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('kg');
  const [pricePaid, setPricePaid] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [recentPurchases, setRecentPurchases] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch items for dropdown
    const itemsQuery = query(
      collection(db, 'items'),
      where('uid', '==', auth.currentUser.uid)
    );

    const unsubscribeItems = onSnapshot(itemsQuery, (snapshot) => {
      const itemsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Item[];
      setItems(itemsData.sort((a, b) => a.name.localeCompare(b.name)));
    });

    // Fetch recent purchases
    const purchasesQuery = query(
      collection(db, 'purchases'),
      where('uid', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribePurchases = onSnapshot(purchasesQuery, (snapshot) => {
      const purchasesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Purchase[];
      setRecentPurchases(purchasesData);
      setLoading(false);
    });

    return () => {
      unsubscribeItems();
      unsubscribePurchases();
    };
  }, []);

  const handleLogPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || !quantity || !pricePaid || !auth.currentUser) return;

    const selectedItem = items.find(i => i.id === selectedItemId);
    if (!selectedItem) return;

    try {
      await addDoc(collection(db, 'purchases'), {
        itemId: selectedItemId,
        itemName: selectedItem.name,
        quantity: parseFloat(quantity),
        unit,
        pricePaid: parseFloat(pricePaid),
        date,
        uid: auth.currentUser.uid,
        createdAt: Timestamp.now()
      });

      // Reset form
      setSelectedItemId('');
      setQuantity('');
      setPricePaid('');
    } catch (error) {
      console.error("Error logging purchase:", error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <header>
          <h1 className="text-2xl font-bold">Log Purchase</h1>
          <p className="text-zinc-500">Record your latest grocery shopping details.</p>
        </header>

        <section className="bg-white p-8 rounded-3xl border border-black/5 shadow-sm">
          <form onSubmit={handleLogPurchase} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 ml-1">Select Item</label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
                  required
                >
                  <option value="">Choose an item...</option>
                  {items.map(item => (
                    <option key={item.id} value={item.id}>{item.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 ml-1">Purchase Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 ml-1">Quantity</label>
                  <div className="relative">
                    <Scale className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input
                      type="number"
                      step="0.01"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="0.00"
                      className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 ml-1">Unit</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
                  >
                    <option value="kg">kg</option>
                    <option value="g">g</option>
                    <option value="pieces">pieces</option>
                    <option value="liters">liters</option>
                    <option value="pack">pack</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2 ml-1">Total Price Paid</label>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                  <input
                    type="number"
                    step="0.01"
                    value={pricePaid}
                    onChange={(e) => setPricePaid(e.target.value)}
                    placeholder="0.00"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                    required
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2"
            >
              <Plus size={24} />
              Log Purchase
            </button>
          </form>
        </section>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold">Recent Activity</h2>
        <div className="space-y-4">
          {recentPurchases.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h4 className="font-bold">{p.itemName}</h4>
                  <p className="text-xs text-zinc-400">{p.date}</p>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-600">₹{p.pricePaid}</div>
                  <div className="text-xs text-zinc-500">{p.quantity} {p.unit}</div>
                </div>
              </div>
            </motion.div>
          ))}
          {!loading && recentPurchases.length === 0 && (
            <div className="text-center py-8 text-zinc-400 italic text-sm">
              No purchases logged yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
