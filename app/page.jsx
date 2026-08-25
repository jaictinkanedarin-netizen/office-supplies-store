'use client';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { ShoppingBag, PlusCircle, CheckCircle2, ShieldCheck, Truck, Clock } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authMode, setAuthMode] = useState(null);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer');

  const [newTitle, setNewTitle] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newStock, setNewStock] = useState('');
  const [newImage, setNewImage] = useState('');

  useEffect(() => {
    checkSession();
    fetchProducts();
  }, []);

  async function checkSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setUser(session.user);
      fetchProfile(session.user.id);
    }
  }

  async function fetchProfile(userId) {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
  }

  async function fetchProducts() {
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) setProducts(data);
    setLoading(false);
  }

  async function handleAuth(e) {
    e.preventDefault();
    if (authMode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return alert(error.message);
      if (data.user) {
        await supabase.from('profiles').insert([{ id: data.user.id, email, role }]);
        alert('Account created! Logging in...');
        checkSession();
        setAuthMode(null);
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return alert(error.message);
      setUser(data.user);
      fetchProfile(data.user.id);
      setAuthMode(null);
    }
  }

  async function handleCreateProduct(e) {
    e.preventDefault();
    if (!profile || profile.role !== 'seller') return alert('Unauthorized');
    
    const { error } = await supabase.from('products').insert([{
      seller_id: user.id,
      title: newTitle,
      price: parseFloat(newPrice),
      stock: parseInt(newStock),
      image_url: newImage || 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=500&auto=format&fit=crop&q=60'
    }]);

    if (error) alert(error.message);
    else {
      setNewTitle(''); setNewPrice(''); setNewStock(''); setNewImage('');
      fetchProducts();
    }
  }

  async function handleCheckout(product) {
    if (!user) return setAuthMode('login');
    try {
      const res = await fetch('/api/paymongo/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          title: product.title,
          amount: Math.round(product.price * 100),
          buyerId: user.id
        })
      });
      const data = await res.json();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        alert('Failed to initiate PayMongo checkout.');
      }
    } catch (err) {
      alert('Checkout error occurred.');
    }
  }

  return (
    <div className="flex-1 flex flex-col">
      <header className="sticky top-0 z-50 bg-slate-900 text-white shadow-lg border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500 flex items-center justify-center text-slate-900 font-black text-xl">D</div>
            <span className="text-2xl font-black tracking-tight text-white">Desk<span className="text-amber-500">Craft</span></span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#store" className="hover:text-amber-500 transition-colors">Catalog</a>
            <a href="#features" className="hover:text-amber-500 transition-colors">Why DeskCraft</a>
            <a href="#sitemap" className="hover:text-amber-500 transition-colors">Directory</a>
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-xs bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full text-slate-300">
                  {profile?.role === 'seller' ? 'Seller Account' : 'Buyer Account'}
                </span>
                <button onClick={() => supabase.auth.signOut().then(() => { setUser(null); setProfile(null); })} className="text-xs text-slate-400 hover:text-white underline">Sign Out</button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button onClick={() => setAuthMode('login')} className="text-sm px-4 py-2 rounded-lg hover:text-amber-500 font-medium">Log In</button>
                <button onClick={() => setAuthMode('signup')} className="text-sm bg-amber-500 text-slate-900 font-bold px-4 py-2 rounded-lg hover:bg-amber-600 transition-colors">Sign Up</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {authMode && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <h2 className="text-2xl font-bold mb-2 text-slate-900">{authMode === 'signup' ? 'Create Account' : 'Welcome Back'}</h2>
            <p className="text-sm text-slate-500 mb-6">Select your account type and credentials.</p>
            <form onSubmit={handleAuth} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Email</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">Password</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              {authMode === 'signup' && (
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">I am a:</label>
                  <select value={role} onChange={e => setRole(e.target.value)} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                    <option value="buyer">Buyer (Looking for office supplies)</option>
                    <option value="seller">Seller (Listing products)</option>
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4">
                <button type="button" onClick={() => setAuthMode(null)} className="px-4 py-2 text-sm font-medium text-slate-600">Cancel</button>
                <button type="submit" className="px-6 py-2 text-sm font-bold bg-slate-900 text-white rounded-lg hover:bg-slate-800">{authMode === 'signup' ? 'Sign Up' : 'Log In'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <section className="bg-slate-900 text-white py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
          <div className="md:col-span-2 space-y-6">
            <span className="text-amber-500 font-semibold tracking-wide text-sm uppercase">Engineered for Productivity</span>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
              Precision Workspace Gear for Modern Teams.
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl">
              Equip your office with ergonomic instruments, premium stationery, and minimalist organizers. Designed for maximum focus.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a href="#store" className="bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold px-8 py-4 rounded-xl shadow-lg transition-colors inline-flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" /> Explore Marketplace
              </a>
            </div>
          </div>
          <div className="bg-slate-800/80 p-8 rounded-2xl border border-slate-700 shadow-xl space-y-4">
            <h3 className="text-xl font-bold text-white">Sell on DeskCraft</h3>
            <p className="text-slate-400 text-sm">Are you an office supplies manufacturer or seller? List your catalog on our curated platform.</p>
            {!user && (
              <button onClick={() => setAuthMode('signup')} className="w-full text-center bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-lg text-sm transition-colors">
                Register as Seller
              </button>
            )}
          </div>
        </div>
      </section>

      {profile?.role === 'seller' && (
        <section className="bg-amber-50 border-b border-amber-200 py-10">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-3 mb-6">
              <PlusCircle className="w-6 h-6 text-amber-600" />
              <h2 className="text-2xl font-bold text-slate-900">Seller Dashboard: Add New Product</h2>
            </div>
            <form onSubmit={handleCreateProduct} className="grid grid-cols-1 md:grid-cols-5 gap-4 bg-white p-6 rounded-xl border border-amber-200 shadow-sm">
              <input type="text" placeholder="Product Name" required value={newTitle} onChange={e => setNewTitle(e.target.value)} className="border border-slate-200 rounded-lg p-3 text-sm" />
              <input type="number" step="0.01" placeholder="Price (PHP)" required value={newPrice} onChange={e => setNewPrice(e.target.value)} className="border border-slate-200 rounded-lg p-3 text-sm" />
              <input type="number" placeholder="Stock Qty" required value={newStock} onChange={e => setNewStock(e.target.value)} className="border border-slate-200 rounded-lg p-3 text-sm" />
              <input type="url" placeholder="Image URL (Optional)" value={newImage} onChange={e => setNewImage(e.target.value)} className="border border-slate-200 rounded-lg p-3 text-sm" />
              <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg py-3 text-sm">Publish Product</button>
            </form>
          </div>
        </section>
      )}

      <section id="features" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <ShieldCheck className="w-8 h-8 text-amber-500 shrink-0" />
              <div>
                <h4 className="font-bold text-slate-900 mb-1">PayMongo Secure</h4>
                <p className="text-slate-500 text-sm">End-to-end encrypted transactions via cards and GCash.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <Truck className="w-8 h-8 text-amber-500 shrink-0" />
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Verified Sellers</h4>
                <p className="text-slate-500 text-sm">All merchants are audited for high office supply standards.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100">
              <Clock className="w-8 h-8 text-amber-500 shrink-0" />
              <div>
                <h4 className="font-bold text-slate-900 mb-1">Express Dispatch</h4>
                <p className="text-slate-500 text-sm">Fast business deliveries straight to your office desk.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main id="store" className="max-w-7xl mx-auto px-6 py-16 flex-1">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900">Curated Office Supplies</h2>
            <p className="text-slate-500 text-sm mt-1">Browse items offered by accredited sellers.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400">Loading catalog...</div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <p className="text-slate-500">No products available. Log in as a seller to list items!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map(product => (
              <div key={product.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col">
                <div className="h-48 bg-slate-100 relative overflow-hidden">
                  <img src={product.image_url} alt={product.title} className="w-full h-full object-cover" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-1">{product.title}</h3>
                    <p className="text-xs text-slate-400 mb-4">Stock: {product.stock} units</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-xl font-extrabold text-slate-900">₱{parseFloat(product.price).toFixed(2)}</span>
                    <button onClick={() => handleCheckout(product)} className="bg-slate-900 hover:bg-amber-500 hover:text-slate-900 text-white text-xs font-bold px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5">
                      Buy Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <section id="sitemap" className="bg-slate-100 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">Website Sitemap</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-sm">
            <div>
              <h4 className="font-bold text-slate-900 mb-3">Marketplace</h4>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#store" className="hover:underline">Catalog</a></li>
                <li><a href="#features" className="hover:underline">Features</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-3">Accounts</h4>
              <ul className="space-y-2 text-slate-600">
                <li><button onClick={() => setAuthMode('login')} className="hover:underline">Buyer Login</button></li>
                <li><button onClick={() => setAuthMode('signup')} className="hover:underline">Seller Registration</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-3">Legal & Payment</h4>
              <ul className="space-y-2 text-slate-600">
                <li><a href="#" className="hover:underline">PayMongo Gateway</a></li>
                <li><a href="#" className="hover:underline">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-slate-900 mb-3">Tech Architecture</h4>
              <ul className="space-y-2 text-slate-600">
                <li><a href="https://nextjs.org" target="_blank" className="hover:underline">Next.js on Vercel</a></li>
                <li><a href="https://supabase.com" target="_blank" className="hover:underline">Supabase DB</a></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span>&copy; {new Date().getFullYear()} DeskCraft Inc. All rights reserved.</span>
          <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> PayMongo Payment Verified</span>
        </div>
      </footer>
    </div>
  );
}