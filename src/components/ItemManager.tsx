import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, where, onSnapshot, Timestamp, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Item, Category } from '../types';
import { Plus, Trash2, Tag, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ItemManager() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Vegetable');
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'items'),
      where('uid', '==', auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const itemsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Item[];
      setItems(itemsData.sort((a, b) => a.name.localeCompare(b.name)));
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !auth.currentUser) return;

    try {
      await addDoc(collection(db, 'items'), {
        name: name.trim(),
        category,
        uid: auth.currentUser.uid,
        createdAt: Timestamp.now()
      });
      setName('');
    } catch (error) {
      console.error("Error adding item:", error);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'items', id));
    } catch (error) {
      console.error("Error deleting item:", error);
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories: Category[] = ['Vegetable', 'Fruit', 'Grocery', 'Other'];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">Item Inventory</h1>
        <p className="text-zinc-500">Define the items you buy regularly to track their prices.</p>
      </header>

      {/* Add Item Form */}
      <section className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
        <form onSubmit={handleAddItem} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 ml-1">Item Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Tomato, Milk, Apple"
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
              required
            />
          </div>
          <div className="w-full md:w-48">
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5 ml-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-white"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className="w-full md:w-auto bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-medium hover:bg-emerald-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Add Item
            </button>
          </div>
        </form>
      </section>

      {/* Search and List */}
      <section className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-black/5 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm group hover:shadow-md transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      item.category === 'Vegetable' ? 'bg-emerald-50 text-emerald-600' :
                      item.category === 'Fruit' ? 'bg-orange-50 text-orange-600' :
                      item.category === 'Grocery' ? 'bg-blue-50 text-blue-600' :
                      'bg-zinc-50 text-zinc-600'
                    }`}>
                      <Tag size={18} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <span className="text-xs text-zinc-400">{item.category}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => item.id && handleDeleteItem(item.id)}
                    className="p-2 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {!loading && filteredItems.length === 0 && (
            <div className="col-span-full py-12 text-center text-zinc-400 italic">
              No items found. Add your first item above!
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
