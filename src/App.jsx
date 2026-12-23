import { useMemo, useState } from 'react'
import { Search, ShoppingBag, Plus, Minus, X, ArrowUpRight, Menu, SlidersHorizontal, Package, NotebookPen, Wallet, ClipboardList, ImagePlus, Pencil, EyeOff, Eye, Trash2, Store, ChevronRight } from 'lucide-react'
import Fuse from 'fuse.js'

const starterProducts = [
  { id: 'p1', name: 'Kurkure Masala Munch', category: 'Snacks', price: 20, unit: '1 pack', image: 'https://images.unsplash.com/photo-1621939514649-280e2aa72f9d?w=700&q=85', active: true },
  { id: 'p2', name: 'Parle-G Biscuits', category: 'Biscuits', price: 10, unit: '1 pack', image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=700&q=85', active: true },
  { id: 'p3', name: 'Amul Taaza Milk', category: 'Dairy', price: 28, unit: '500 ml', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=700&q=85', active: true },
  { id: 'p4', name: 'Aashirvaad Atta', category: 'Staples', price: 245, unit: '5 kg', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=700&q=85', active: true },
  { id: 'p5', name: ' lays Classic Salted', category: 'Snacks', price: 20, unit: '1 pack', image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=700&q=85', active: true },
  { id: 'p6', name: 'Tata Salt', category: 'Staples', price: 28, unit: '1 kg', image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442b?w=700&q=85', active: true },
  { id: 'p7', name: 'Red Label Tea', category: 'Beverages', price: 145, unit: '250 g', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=700&q=85', active: true },
  { id: 'p8', name: 'Good Day Cashew Cookies', category: 'Biscuits', price: 30, unit: '1 pack', image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=700&q=85', active: true },
]
const categories = ['All items', 'Snacks', 'Biscuits', 'Dairy', 'Staples', 'Beverages']
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
const read = (key, fallback) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback } catch { return fallback } }

function App() {
  const [products, setProducts] = useState(() => read('falana-products', starterProducts))
  const [cart, setCart] = useState(() => read('falana-cart', {}))
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All items')
  const [cartOpen, setCartOpen] = useState(false)
  const [adminOpen, setAdminOpen] = useState(location.hash === '#admin')
  const [tab, setTab] = useState('products')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'Snacks', price: '', unit: '1 pack', image: '' })
  const [notes, setNotes] = useState(() => read('falana-notes', { general: '', due: '', shopping: '' }))
  const [customer, setCustomer] = useState({ name: '', address: '' })
  const [mobileMenu, setMobileMenu] = useState(false)
  const [notice, setNotice] = useState('')

  const saveProducts = next => { setProducts(next); localStorage.setItem('falana-products', JSON.stringify(next)) }
  const saveCart = next => { setCart(next); localStorage.setItem('falana-cart', JSON.stringify(next)) }
  const saveNotes = next => { setNotes(next); localStorage.setItem('falana-notes', JSON.stringify(next)) }
  const activeProducts = products.filter(p => p.active)
  const fuse = useMemo(() => new Fuse(activeProducts, { keys: ['name', 'category'], threshold: 0.43, ignoreLocation: true, minMatchCharLength: 2 }), [products])
  const visible = (query.trim() ? fuse.search(query.trim()).map(x => x.item) : activeProducts).filter(p => category === 'All items' || p.category === category)
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const total = products.reduce((sum, p) => sum + (cart[p.id] || 0) * Number(p.price), 0)
  const add = id => saveCart({ ...cart, [id]: (cart[id] || 0) + 1 })
  const change = (id, amount) => { const next = { ...cart, [id]: Math.max(0, (cart[id] || 0) + amount) }; if (!next[id]) delete next[id]; saveCart(next) }
  const order = () => {
    const lines = products.filter(p => cart[p.id]).map(p => `• ${p.name} × ${cart[p.id]} — ${money(p.price * cart[p.id])}`)
    const msg = `Hello FALANA! I'd like to place an order.\n\n${lines.join('\n')}\n\nTotal: ${money(total)}\nName: ${customer.name || 'Not provided'}\nAddress: ${customer.address || 'Not provided'}`
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer')
  }
  const startEdit = p => { setEditing(p.id); setForm({ name: p.name, category: p.category, price: String(p.price), unit: p.unit || '1 pack', image: p.image || '' }) }
  const submitProduct = e => {
    e.preventDefault()
    if (!form.name.trim() || !form.price || Number(form.price) < 0) return
    if (editing) saveProducts(products.map(p => p.id === editing ? { ...p, ...form, price: Number(form.price) } : p))
    else saveProducts([{ id: crypto.randomUUID(), ...form, price: Number(form.price), active: true }, ...products])
    setEditing(null); setForm({ name: '', category: 'Snacks', price: '', unit: '1 pack', image: '' }); setNotice('Product saved')
    setTimeout(() => setNotice(''), 2200)
  }
  const toggle = id => saveProducts(products.map(p => p.id === id ? { ...p, active: !p.active } : p))
  const remove = id => { if (confirm('Delete this product permanently?')) saveProducts(products.filter(p => p.id !== id)) }

  return <div className="app-shell"><div className="site-frame">
    <div className="announcement"><span>YOUR NEIGHBOURHOOD KIRANA, A LITTLE CLOSER.</span><span>Fresh finds. Everyday essentials.</span></div>
    <header className="topbar">
      <a className="brand" href="#" onClick={() => { setAdminOpen(false); setCartOpen(false) }}><span className="brand-mark">f.</span><span>FALANA<small>THE EVERYDAY STORE</small></span></a>
      <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}><a href="#shop" onClick={() => setMobileMenu(false)}>Shop</a><a href="#about" onClick={() => setMobileMenu(false)}>Our store</a><button className="nav-admin" onClick={() => { setAdminOpen(true); setMobileMenu(false) }}>Admin <ArrowUpRight size={14}/></button></nav>
      <div className="top-actions"><button className="cart-trigger" onClick={() => setCartOpen(true)}><ShoppingBag size={18}/><span>Bag</span><b>{count}</b></button><button className="menu-trigger" onClick={() => setMobileMenu(!mobileMenu)}><Menu/></button></div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-shade"/>
        <div className="hero-copy">
          <p className="hero-kicker"><span/> YOUR NEIGHBOURHOOD GROCERY STORE</p>
          <h1>Fresh groceries.<br/>Simple <em>shopping.</em></h1>
          <p className="hero-description">Everyday essentials, little treats and familiar favourites — all just around the corner.</p>
          <a className="primary-link" href="#shop">Shop now <span className="hero-arrow"><ArrowUpRight size={19}/></span></a>
          <div className="hero-proof"><span className="proof-avatars"><i>F</i><i>A</i><i>L</i></span><span><b>FALANA</b><small>Your local everyday store</small></span></div>
        </div>
        <div className="hero-promo"><div className="promo-image"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=420&q=85" alt="Fresh vegetables"/></div><div className="promo-copy"><span>THE GOOD STUFF</span><b>Freshness, every day.</b><small>All your daily essentials in one place.</small><a href="#shop">Explore the shelves <ArrowUpRight size={14}/></a></div><span className="promo-spark">✳</span></div>
        <span className="hero-side-note">GOOD THINGS LIVE AROUND THE CORNER · FALANA</span>
      </section>

      <section className="shop-section" id="shop">
        <div className="section-heading"><div><p className="eyebrow">TAKE A LITTLE LOOK</p><h2>The good shelf<span>.</span></h2></div><p className="section-aside">A few everyday favourites<br/>to get you started.</p></div>
        <div className="shop-toolbar"><div className="category-list">{categories.map(c => <button key={c} className={category === c ? 'category active' : 'category'} onClick={() => setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find your favourite…" aria-label="Search products"/>{query && <button onClick={() => setQuery('')} aria-label="Clear search"><X size={15}/></button>}<span>⌘ K</span></label></div>
        <div className="results-line"><span>{visible.length} LITTLE FINDS</span><span>MADE FOR EVERYDAY</span></div>
        {visible.length ? <div className="product-grid">{visible.map((p, i) => <article className="product-card" key={p.id}><div className="product-image"><img src={p.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=700&q=80'} alt={p.name}/><span className="product-index">F / {String(i + 1).padStart(2, '0')}</span><button className="quick-add" onClick={() => add(p.id)}><Plus size={17}/> Add to bag</button></div><div className="product-meta"><div><p className="product-category">{p.category} · {p.unit}</p><h3>{p.name}</h3></div><strong>{money(p.price)}</strong></div>{cart[p.id] ? <div className="inline-quantity"><button onClick={() => change(p.id, -1)}><Minus size={14}/></button><span>{cart[p.id]} in your bag</span><button onClick={() => change(p.id, 1)}><Plus size={14}/></button></div> : <div className="product-hint">A neighbourhood favourite <span>↗</span></div>}</article>)}</div> : <div className="empty-results"><Search size={25}/><h3>No little finds yet.</h3><p>Try another spelling or browse all items.</p><button onClick={() => { setQuery(''); setCategory('All items') }}>Show everything</button></div>}
      </section>
      <section className="store-note" id="about"><span className="note-star">✳</span><p>THE BEST THINGS ARE<br/><em>RIGHT AROUND THE CORNER.</em></p><span className="note-small">Thank you for shopping local.</span></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark">f.</span><span>FALANA<small>THE EVERYDAY STORE</small></span></a><span>YOUR NEIGHBOURHOOD, IN YOUR POCKET.</span><button onClick={() => setAdminOpen(true)}>SHOPKEEPER LOGIN ↗</button></footer>

    {cartOpen && <div className="overlay" onMouseDown={e => e.target === e.currentTarget && setCartOpen(false)}><aside className="drawer"><div className="drawer-head"><div><p className="eyebrow">YOUR LITTLE HAUL</p><h2>Your bag <span>({count})</span></h2></div><button className="icon-button" onClick={() => setCartOpen(false)}><X/></button></div>{count ? <><div className="cart-items">{products.filter(p => cart[p.id]).map(p => <div className="cart-row" key={p.id}><img src={p.image} alt=""/><div className="cart-info"><b>{p.name}</b><small>{money(p.price)} · {p.unit}</small><div className="quantity"><button onClick={() => change(p.id, -1)}><Minus size={13}/></button><span>{cart[p.id]}</span><button onClick={() => change(p.id, 1)}><Plus size={13}/></button></div></div><strong>{money(p.price * cart[p.id])}</strong></div>)}</div><div className="checkout"><div className="total-row"><span>Subtotal</span><b>{money(total)}</b></div><p className="checkout-note">Delivery details can be shared right in WhatsApp.</p><input value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder="Your name (optional)"/><textarea value={customer.address} onChange={e => setCustomer({ ...customer, address: e.target.value })} placeholder="Delivery address (optional)"/><button className="whatsapp-button" onClick={order}>Continue to WhatsApp <ArrowUpRight size={17}/></button><small className="whatsapp-small">Your order message will be ready to send.</small></div></> : <div className="empty-cart"><ShoppingBag size={35}/><h3>Your bag is taking a nap.</h3><p>Add a few everyday favourites to get started.</p><button onClick={() => setCartOpen(false)}>Back to the shelves</button></div>}</aside></div>}

    {adminOpen && <div className="admin-overlay"><div className="admin-panel"><header className="admin-header"><a className="brand" href="#"><span className="brand-mark">f.</span><span>FALANA<small>SHOPKEEPER DESK</small></span></a><div className="admin-title"><span className="status-dot"/> LOCAL PREVIEW MODE</div><button className="icon-button" onClick={() => setAdminOpen(false)}><X/></button></header><div className="admin-welcome"><div><p className="eyebrow">A LITTLE BACKSTAGE MAGIC</p><h1>Good to see you<span>.</span></h1><p>Keep the shelves lovely and the shop running smoothly.</p></div><div className="admin-count"><b>{products.length}</b><span>PRODUCTS<br/>IN YOUR SHOP</span></div></div><div className="admin-tabs"><button className={tab === 'products' ? 'selected' : ''} onClick={() => setTab('products')}><Package size={16}/> Products</button><button className={tab === 'notes' ? 'selected' : ''} onClick={() => setTab('notes')}><NotebookPen size={16}/> Notes</button></div>
      {tab === 'products' ? <div className="admin-content"><div className="admin-section-title"><div><p className="eyebrow">YOUR INVENTORY</p><h2>{editing ? 'Edit product' : 'Add a product'}</h2></div><span>CHANGES SAVE IN THIS BROWSER</span></div><form className="product-form" onSubmit={submitProduct}><label className="field wide"><span>Product name</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kurkure Masala Munch"/></label><label className="field"><span>Category</span><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.filter(c => c !== 'All items').map(c => <option key={c}>{c}</option>)}</select></label><label className="field"><span>Price (₹)</span><input required min="0" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="20"/></label><label className="field"><span>Pack / unit</span><input value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="1 pack"/></label><label className="field wide"><span>Photo URL</span><input value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} placeholder="Paste an image URL"/></label><div className="form-actions"><button className="save-button" type="submit">{editing ? 'Save changes' : 'Add product'} <Plus size={16}/></button>{editing && <button type="button" className="cancel-button" onClick={() => { setEditing(null); setForm({ name: '', category: 'Snacks', price: '', unit: '1 pack', image: '' }) }}>Cancel</button>}{notice && <span className="saved-notice">{notice}</span>}</div></form><div className="inventory-heading"><h3>All products <span>{products.length}</span></h3><span>VISIBLE PRODUCTS APPEAR IN THE SHOP</span></div><div className="inventory-list">{products.map(p => <div className={p.active ? 'inventory-row' : 'inventory-row disabled'} key={p.id}><img src={p.image} alt=""/><div className="inventory-info"><b>{p.name}</b><small>{p.category} · {money(p.price)}</small></div><span className={p.active ? 'product-state live' : 'product-state'}>{p.active ? 'Live' : 'Hidden'}</span><button title="Edit" onClick={() => startEdit(p)}><Pencil size={15}/></button><button title={p.active ? 'Disable' : 'Enable'} onClick={() => toggle(p.id)}>{p.active ? <EyeOff size={15}/> : <Eye size={15}/>}</button><button title="Delete" onClick={() => remove(p.id)}><Trash2 size={15}/></button></div>)}</div></div> : <div className="notes-content"><p className="eyebrow">KEEP THE LITTLE THINGS IN ORDER</p><h2>Shop notes<span>.</span></h2><div className="notes-grid"><label><span><NotebookPen size={17}/> General notes</span><textarea value={notes.general} onChange={e => saveNotes({ ...notes, general: e.target.value })} placeholder="Anything to remember…"/></label><label><span><Wallet size={17}/> Udhari management</span><textarea value={notes.due} onChange={e => saveNotes({ ...notes, due: e.target.value })} placeholder="Customer names, amounts, payments…"/></label><label><span><ClipboardList size={17}/> Shopping & stock reminders</span><textarea value={notes.shopping} onChange={e => saveNotes({ ...notes, shopping: e.target.value })} placeholder="What to bring, what not to bring…"/></label></div><p className="autosave">Notes save automatically in this browser.</p></div>}
      <div className="admin-foot"><span>FALANA · SHOPKEEPER DESK</span><span>LOCAL PREVIEW — NOT YET SECURED</span></div></div></div>}
  </div></div>
}

export default App