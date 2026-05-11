import { useState, useEffect, useRef } from "react";

// ── Dummy data ──────────────────────────────────────────────────────────────
const PRODUCTS = [
  { id: 1, name: "Basmati Rice 1kg",    price: 89,  category: "Grocery",    barcode: "8901234567890", stock: 42, offer: "5% off" },
  { id: 2, name: "Full Cream Milk 1L",  price: 68,  category: "Dairy",      barcode: "8907654321098", stock: 28, offer: null },
  { id: 3, name: "Whole Wheat Bread",   price: 45,  category: "Bakery",     barcode: "8901122334455", stock: 15, offer: "Buy 2 Get 1" },
  { id: 4, name: "Farm Fresh Eggs 12",  price: 96,  category: "Dairy",      barcode: "8906677889900", stock: 30, offer: null },
  { id: 5, name: "Sunflower Oil 1L",    price: 148, category: "Grocery",    barcode: "8902233445566", stock: 20, offer: "10% off" },
  { id: 6, name: "Tata Salt 1kg",       price: 24,  category: "Grocery",    barcode: "8903344556677", stock: 80, offer: null },
  { id: 7, name: "Amul Butter 500g",    price: 260, category: "Dairy",      barcode: "8904455667788", stock: 12, offer: null },
  { id: 8, name: "Maggi Noodles 70g",   price: 14,  category: "Snacks",     barcode: "8905566778899", stock: 60, offer: "3 for ₹40" },
  { id: 9, name: "Haldiram Namkeen",    price: 55,  category: "Snacks",     barcode: "8900011223344", stock: 35, offer: null },
  { id: 10, name: "Tropicana Orange 1L",price: 115, category: "Beverages",  barcode: "8901111222333", stock: 18, offer: "5% off" },
  { id: 11, name: "Parle-G Biscuits",   price: 20,  category: "Snacks",     barcode: "8902222333444", stock: 100,offer: null },
  { id: 12, name: "Dove Soap 75g",      price: 44,  category: "Personal",   barcode: "8903333444555", stock: 50, offer: null },
];

const CATEGORIES = ["All", "Grocery", "Dairy", "Bakery", "Snacks", "Beverages", "Personal"];

const PAYMENT_METHODS = [
  { id: "upi",    label: "UPI",          icon: "◈", desc: "Google Pay · PhonePe · Paytm" },
  { id: "card",   label: "Card",         icon: "▣", desc: "Credit & Debit cards" },
  { id: "wallet", label: "Wallet",       icon: "◉", desc: "Paytm · Amazon Pay" },
  { id: "cash",   label: "Pay at Counter", icon: "◎", desc: "Cash / hand to cashier" },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
const fmt = (n) => `₹${Number(n).toFixed(2)}`;
const TAX_RATE = 0.05;

function calcTotals(cart) {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = cart.reduce((s, i) => s + (i.offer && i.offer.includes("%") ? i.price * i.qty * 0.05 : 0), 0);
  const tax      = (subtotal - discount) * TAX_RATE;
  const total    = subtotal - discount + tax;
  return { subtotal, discount, tax, total };
}

// ── Tiny icon components (pure CSS/unicode — no external deps) ───────────────
const Icon = ({ name, size = 18, color }) => {
  const icons = {
    scan:     "⬡",
    cart:     "⊡",
    home:     "⊞",
    user:     "⊙",
    orders:   "≡",
    search:   "⊕",
    plus:     "+",
    minus:    "−",
    trash:    "✕",
    check:    "✓",
    back:     "←",
    star:     "★",
    tag:      "◆",
    bell:     "◉",
    shield:   "◈",
    receipt:  "▤",
    close:    "✕",
    camera:   "◉",
    filter:   "≋",
    spark:    "✦",
    wallet:   "◈",
  };
  return (
    <span style={{ fontSize: size, color, lineHeight: 1, display: "inline-block", fontStyle: "normal" }}>
      {icons[name] || "·"}
    </span>
  );
};

// ── Global styles (injected once) ────────────────────────────────────────────
const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&family=Playfair+Display:wght@700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg:       #F7F5F0;
    --surface:  #FFFFFF;
    --card:     #FFFDF9;
    --border:   #E8E4DC;
    --accent:   #1A3A2A;
    --accent2:  #2D6A4F;
    --gold:     #C8963C;
    --gold-lt:  #FDF3E3;
    --text:     #1C1C1A;
    --muted:    #6B6860;
    --danger:   #C0392B;
    --success:  #1A7A45;
    --radius:   14px;
    --shadow:   0 2px 16px rgba(0,0,0,0.07);
    --shadow-lg:0 8px 40px rgba(0,0,0,0.12);
    --font:     'DM Sans', sans-serif;
    --mono:     'DM Mono', monospace;
    --serif:    'Playfair Display', serif;
    --nav-h:    68px;
    --header-h: 60px;
  }
  html, body, #root { height: 100%; background: var(--bg); font-family: var(--font); color: var(--text); }
  button { cursor: pointer; border: none; background: none; font-family: var(--font); }
  input  { font-family: var(--font); }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }
  @keyframes fadeUp   { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
  @keyframes fadeIn   { from { opacity:0; } to { opacity:1; } }
  @keyframes slideUp  { from { transform:translateY(100%); } to { transform:translateY(0); } }
  @keyframes pulse    { 0%,100%{transform:scale(1);} 50%{transform:scale(1.12);} }
  @keyframes scanline { 0%{top:20%;} 100%{top:80%;} }
  @keyframes shimmer  { 0%{background-position:-400px 0;} 100%{background-position:400px 0;} }
  .fade-up  { animation: fadeUp  0.35s ease both; }
  .fade-in  { animation: fadeIn  0.25s ease both; }
  .slide-up { animation: slideUp 0.4s cubic-bezier(.32,.72,0,1) both; }
`;

// ── SCREEN: Home / Product Listing ───────────────────────────────────────────
function HomeScreen({ cart, onAdd, onRemove, onGoCart, onGoScan }) {
  const [search, setSearch]     = useState("");
  const [category, setCategory] = useState("All");
  const [toast, setToast]       = useState(null);

  const filtered = PRODUCTS.filter(p =>
    (category === "All" || p.category === category) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) ||
     p.category.toLowerCase().includes(search.toLowerCase()))
  );

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const handleAdd = (product) => {
    onAdd(product);
    setToast(product.name);
    setTimeout(() => setToast(null), 1800);
  };

  const getQty = (id) => cart.find(i => i.id === id)?.qty || 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      {/* Header */}
      <div style={{
        background: "var(--accent)", padding: "16px 20px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <div>
          <div style={{ color: "#a8c5b5", fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 2 }}>
            QuickMart
          </div>
          <div style={{ color: "#fff", fontSize: 18, fontWeight: 600, fontFamily: "var(--serif)" }}>
            Good morning ✦
          </div>
        </div>
        <button onClick={onGoCart} style={{ position: "relative", background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: "8px 14px", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ color: "#fff", fontSize: 14 }}>Cart</span>
          {cartCount > 0 && (
            <span style={{
              background: "var(--gold)", color: "#fff", fontSize: 11, fontWeight: 700,
              borderRadius: 20, padding: "1px 7px", fontFamily: "var(--mono)",
              animation: "pulse 0.3s ease",
            }}>{cartCount}</span>
          )}
        </button>
      </div>

      {/* Search */}
      <div style={{ padding: "12px 16px", background: "var(--accent)", flexShrink: 0 }}>
        <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "9px 14px", display: "flex", alignItems: "center", gap: 8 }}>
          <Icon name="search" size={14} color="#a8c5b5" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products, categories…"
            style={{ background: "transparent", border: "none", outline: "none", flex: 1, color: "#fff", fontSize: 14 }}
          />
        </div>
      </div>

      {/* Category pills */}
      <div style={{ padding: "12px 16px 0", background: "var(--surface)", flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 12 }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)} style={{
              padding: "6px 14px", borderRadius: 20, fontSize: 13, fontWeight: 500, whiteSpace: "nowrap",
              background: category === cat ? "var(--accent)" : "var(--bg)",
              color:      category === cat ? "#fff" : "var(--muted)",
              border:     category === cat ? "none" : "1px solid var(--border)",
              transition: "all 0.2s",
            }}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Product grid */}
      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px 100px", background: "var(--bg)" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--muted)" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>◈</div>
            <div style={{ fontSize: 15 }}>No products found</div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {filtered.map((p, i) => {
              const qty = getQty(p.id);
              return (
                <div key={p.id} className="fade-up" style={{
                  animationDelay: `${i * 0.04}s`,
                  background: "var(--card)", borderRadius: "var(--radius)",
                  border: "1px solid var(--border)", overflow: "hidden",
                  boxShadow: qty > 0 ? "0 0 0 2px var(--accent2)" : "var(--shadow)",
                  transition: "box-shadow 0.2s",
                }}>
                  {/* Product color band */}
                  <div style={{
                    height: 6,
                    background: `hsl(${(p.id * 47) % 360}, 40%, 70%)`,
                  }} />
                  <div style={{ padding: "12px 12px 10px" }}>
                    {p.offer && (
                      <div style={{
                        display: "inline-block", fontSize: 10, fontWeight: 600,
                        background: "var(--gold-lt)", color: "var(--gold)",
                        padding: "2px 7px", borderRadius: 20, marginBottom: 6,
                        letterSpacing: "0.06em",
                      }}>{p.offer}</div>
                    )}
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3, lineHeight: 1.3 }}>{p.name}</div>
                    <div style={{ fontSize: 11, color: "var(--muted)", marginBottom: 8 }}>{p.category}</div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontFamily: "var(--mono)", fontWeight: 600, fontSize: 15, color: "var(--accent)" }}>{fmt(p.price)}</span>
                      {qty === 0 ? (
                        <button onClick={() => handleAdd(p)} style={{
                          background: "var(--accent)", color: "#fff",
                          borderRadius: 8, padding: "5px 10px", fontSize: 13, fontWeight: 600,
                          transition: "transform 0.15s, background 0.2s",
                        }}>+ Add</button>
                      ) : (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button onClick={() => onRemove(p.id)} style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 6, width: 26, height: 26, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
                          <span style={{ fontFamily: "var(--mono)", fontWeight: 600, fontSize: 13, minWidth: 16, textAlign: "center" }}>{qty}</span>
                          <button onClick={() => handleAdd(p)} style={{ background: "var(--accent)", color: "#fff", borderRadius: 6, width: 26, height: 26, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fade-in" style={{
          position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
          background: "var(--accent)", color: "#fff", padding: "10px 20px",
          borderRadius: 30, fontSize: 13, fontWeight: 500, whiteSpace: "nowrap",
          boxShadow: "var(--shadow-lg)", zIndex: 999,
        }}>✓ {toast} added</div>
      )}
    </div>
  );
}

// ── SCREEN: Scanner ──────────────────────────────────────────────────────────
function ScannerScreen({ onAdd }) {
  const [input, setInput]   = useState("");
  const [result, setResult] = useState(null);
  const [err, setErr]       = useState("");
  const [added, setAdded]   = useState(false);

  const handleScan = (code = input.trim()) => {
    setErr(""); setResult(null); setAdded(false);
    const product = PRODUCTS.find(p => p.barcode === code);
    if (product) { setResult(product); }
    else { setErr("No product found for this barcode."); }
  };

  const handleAdd = () => {
    onAdd(result);
    setAdded(true);
    setTimeout(() => { setResult(null); setInput(""); setAdded(false); }, 1500);
  };

  // Simulate a demo scan
  const demoScan = () => {
    const random = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
    setInput(random.barcode);
    setTimeout(() => handleScan(random.barcode), 200);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: "var(--bg)" }}>
      {/* Viewfinder */}
      <div style={{ position: "relative", background: "var(--accent)", height: 280, overflow: "hidden", flexShrink: 0 }}>
        {/* Corner marks */}
        {["topleft","topright","botleft","botright"].map(c => (
          <div key={c} style={{
            position: "absolute",
            top:    c.startsWith("top") ? 50 : undefined,
            bottom: c.startsWith("bot") ? 50 : undefined,
            left:   c.endsWith("left")  ? 60 : undefined,
            right:  c.endsWith("right") ? 60 : undefined,
            width: 22, height: 22,
            borderTop:    c.startsWith("top") ? "2px solid #fff" : "none",
            borderBottom: c.startsWith("bot") ? "2px solid #fff" : "none",
            borderLeft:   c.endsWith("left")  ? "2px solid #fff" : "none",
            borderRight:  c.endsWith("right") ? "2px solid #fff" : "none",
          }} />
        ))}
        {/* Scanline */}
        <div style={{
          position: "absolute", left: 62, right: 62,
          height: 2, background: "rgba(200,150,60,0.85)",
          boxShadow: "0 0 8px rgba(200,150,60,0.5)",
          animation: "scanline 1.6s ease-in-out infinite alternate",
          top: "35%",
        }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.4)", userSelect: "none" }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>◉</div>
            <div style={{ fontSize: 12, letterSpacing: "0.1em" }}>POINT AT BARCODE</div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 16, left: 0, right: 0, textAlign: "center", color: "rgba(255,255,255,0.5)", fontSize: 11, letterSpacing: "0.1em" }}>
          BARCODE SCANNER
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
        {/* Manual input */}
        <div style={{ background: "var(--surface)", borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: 16, marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8, letterSpacing: "0.06em" }}>ENTER BARCODE MANUALLY</div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleScan()}
              placeholder="e.g. 8901234567890"
              style={{
                flex: 1, padding: "10px 14px", borderRadius: 10,
                border: "1px solid var(--border)", fontSize: 14,
                fontFamily: "var(--mono)", background: "var(--bg)",
                outline: "none",
              }}
            />
            <button onClick={() => handleScan()} style={{
              background: "var(--accent)", color: "#fff",
              borderRadius: 10, padding: "0 18px", fontSize: 13, fontWeight: 600,
            }}>Search</button>
          </div>
        </div>

        {/* Demo button */}
        <button onClick={demoScan} style={{
          width: "100%", padding: "12px", borderRadius: "var(--radius)",
          border: "1px dashed var(--border)", fontSize: 13, color: "var(--muted)",
          marginBottom: 16,
        }}>
          ✦ Simulate a random scan (demo)
        </button>

        {/* Error */}
        {err && (
          <div className="fade-in" style={{ background: "#FDECEA", border: "1px solid #f5c6c6", borderRadius: 10, padding: "12px 16px", color: "var(--danger)", fontSize: 14, marginBottom: 16 }}>
            {err}
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="fade-up" style={{ background: "var(--surface)", borderRadius: "var(--radius)", border: "1px solid var(--border)", padding: 18, boxShadow: "var(--shadow)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{result.name}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{result.category} · Stock: {result.stock}</div>
              </div>
              <div style={{ fontFamily: "var(--mono)", fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>{fmt(result.price)}</div>
            </div>
            {result.offer && (
              <div style={{ fontSize: 12, background: "var(--gold-lt)", color: "var(--gold)", padding: "4px 10px", borderRadius: 20, display: "inline-block", marginBottom: 12 }}>
                ◆ {result.offer}
              </div>
            )}
            <div style={{ fontSize: 11, fontFamily: "var(--mono)", color: "var(--muted)", marginBottom: 16 }}>
              {result.barcode}
            </div>
            <button onClick={handleAdd} disabled={added} style={{
              width: "100%", padding: "13px", borderRadius: 12,
              background: added ? "var(--success)" : "var(--accent)",
              color: "#fff", fontSize: 15, fontWeight: 600,
              transition: "background 0.3s",
            }}>
              {added ? "✓ Added to cart!" : "Add to Cart"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── SCREEN: Cart ─────────────────────────────────────────────────────────────
function CartScreen({ cart, onAdd, onRemove, onDelete, onCheckout }) {
  const { subtotal, discount, tax, total } = calcTotals(cart);

  if (cart.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--muted)", gap: 12 }}>
        <div style={{ fontSize: 60 }}>⊡</div>
        <div style={{ fontSize: 16, fontWeight: 500 }}>Your cart is empty</div>
        <div style={{ fontSize: 13 }}>Scan or browse to add items</div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", background: "var(--surface)", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>My Cart</div>
        <div style={{ fontSize: 12, color: "var(--muted)" }}>{cart.reduce((s, i) => s + i.qty, 0)} items</div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: "12px 16px" }}>
        {cart.map((item, i) => (
          <div key={item.id} className="fade-up" style={{
            animationDelay: `${i * 0.04}s`,
            display: "flex", alignItems: "center", gap: 12,
            background: "var(--surface)", borderRadius: 12,
            border: "1px solid var(--border)", padding: "12px 14px",
            marginBottom: 10,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10, flexShrink: 0,
              background: `hsl(${(item.id * 47) % 360}, 35%, 90%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16, color: `hsl(${(item.id * 47) % 360}, 50%, 45%)`,
            }}>◈</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</div>
              <div style={{ fontSize: 12, color: "var(--muted)" }}>{fmt(item.price)} each</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={() => onRemove(item.id)} style={{ background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 7, width: 28, height: 28, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>−</button>
              <span style={{ fontFamily: "var(--mono)", fontWeight: 700, minWidth: 18, textAlign: "center" }}>{item.qty}</span>
              <button onClick={() => onAdd(item)} style={{ background: "var(--accent)", color: "#fff", borderRadius: 7, width: 28, height: 28, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center" }}>+</button>
            </div>
            <div style={{ textAlign: "right", minWidth: 56 }}>
              <div style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 14 }}>{fmt(item.price * item.qty)}</div>
              <button onClick={() => onDelete(item.id)} style={{ color: "var(--danger)", fontSize: 11, marginTop: 2 }}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      {/* Bill summary */}
      <div style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", padding: "16px 20px 8px", flexShrink: 0 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
          {[
            ["Subtotal", fmt(subtotal), false],
            ["Discount", `−${fmt(discount)}`, true],
            ["Tax (5%)", fmt(tax), false],
          ].map(([label, val, isGreen]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: isGreen ? "var(--success)" : "var(--muted)" }}>
              <span>{label}</span><span style={{ fontFamily: "var(--mono)" }}>{val}</span>
            </div>
          ))}
          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10, display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700 }}>
            <span>Total</span>
            <span style={{ fontFamily: "var(--mono)", color: "var(--accent)" }}>{fmt(total)}</span>
          </div>
        </div>
        <button onClick={onCheckout} style={{
          width: "100%", padding: "15px", borderRadius: 14,
          background: "var(--accent)", color: "#fff", fontSize: 15, fontWeight: 700,
          letterSpacing: "0.03em",
        }}>
          Proceed to Payment →
        </button>
      </div>
    </div>
  );
}

// ── SCREEN: Payment ──────────────────────────────────────────────────────────
function PaymentScreen({ cart, onSuccess, onBack }) {
  const { total }   = calcTotals(cart);
  const [method, setMethod] = useState(null);
  const [upiId, setUpiId]   = useState("");
  const [loading, setLoading] = useState(false);

  const handlePay = () => {
    if (!method) return;
    setLoading(true);
    setTimeout(() => { setLoading(false); onSuccess(method); }, 2200);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflow: "hidden" }}>
      <div style={{ padding: "14px 20px", background: "var(--surface)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <button onClick={onBack} style={{ fontSize: 20, color: "var(--muted)" }}>←</button>
        <div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>Payment</div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Choose payment method</div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
        {/* Amount */}
        <div style={{ textAlign: "center", padding: "24px 0 28px", background: "var(--accent)", borderRadius: "var(--radius)", marginBottom: 20, color: "#fff" }}>
          <div style={{ fontSize: 12, opacity: 0.6, letterSpacing: "0.1em", marginBottom: 6 }}>AMOUNT TO PAY</div>
          <div style={{ fontFamily: "var(--mono)", fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em" }}>{fmt(total)}</div>
        </div>

        {/* Methods */}
        <div style={{ fontSize: 12, color: "var(--muted)", letterSpacing: "0.08em", marginBottom: 10 }}>SELECT METHOD</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          {PAYMENT_METHODS.map(pm => (
            <button key={pm.id} onClick={() => setMethod(pm.id)} style={{
              display: "flex", alignItems: "center", gap: 14,
              background: method === pm.id ? "var(--accent)" : "var(--surface)",
              color:      method === pm.id ? "#fff"          : "var(--text)",
              border:     method === pm.id ? "2px solid var(--accent)" : "1px solid var(--border)",
              borderRadius: 14, padding: "14px 16px", textAlign: "left",
              transition: "all 0.2s",
            }}>
              <div style={{ fontSize: 22, width: 36, textAlign: "center", opacity: method === pm.id ? 1 : 0.5 }}>{pm.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{pm.label}</div>
                <div style={{ fontSize: 12, opacity: 0.6, marginTop: 1 }}>{pm.desc}</div>
              </div>
              {method === pm.id && <div style={{ fontSize: 18 }}>✓</div>}
            </button>
          ))}
        </div>

        {/* UPI input */}
        {method === "upi" && (
          <div className="fade-up" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: 16, marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 8 }}>ENTER UPI ID</div>
            <input
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
              placeholder="yourname@upi"
              style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid var(--border)", fontSize: 14, background: "var(--bg)", outline: "none" }}
            />
          </div>
        )}

        <div style={{ background: "var(--bg)", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "var(--muted)", display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 14 }}>◈</span> All transactions are encrypted and secured
        </div>
      </div>

      <div style={{ padding: "12px 20px 8px", borderTop: "1px solid var(--border)", background: "var(--surface)", flexShrink: 0 }}>
        <button onClick={handlePay} disabled={!method || loading} style={{
          width: "100%", padding: "15px", borderRadius: 14,
          background: (!method || loading) ? "var(--border)" : "var(--accent)",
          color: (!method || loading) ? "var(--muted)" : "#fff",
          fontSize: 15, fontWeight: 700, transition: "all 0.2s",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          {loading ? (
            <>
              <span style={{ animation: "pulse 0.6s infinite" }}>◉</span> Processing…
            </>
          ) : `Pay ${fmt(total)}`}
        </button>
      </div>
    </div>
  );
}

// ── SCREEN: Order Confirmation ───────────────────────────────────────────────
function ConfirmationScreen({ cart, method, onDone }) {
  const { subtotal, discount, tax, total } = calcTotals(cart);
  const orderId = useRef(`QM${Date.now().toString().slice(-6)}`).current;
  const methodLabel = PAYMENT_METHODS.find(m => m.id === method)?.label || method;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", overflowY: "auto", background: "var(--bg)" }}>
      {/* Success banner */}
      <div className="fade-in" style={{ background: "var(--accent)", padding: "40px 20px 28px", textAlign: "center", color: "#fff" }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.15)", margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, animation: "pulse 0.4s ease" }}>
          ✓
        </div>
        <div style={{ fontFamily: "var(--serif)", fontSize: 24, marginBottom: 6 }}>Payment Successful!</div>
        <div style={{ opacity: 0.7, fontSize: 13 }}>via {methodLabel}</div>
      </div>

      <div style={{ padding: "0 16px 100px" }}>
        {/* Order ID */}
        <div className="fade-up" style={{
          background: "var(--surface)", borderRadius: "var(--radius)",
          border: "1px solid var(--border)", padding: "18px 20px", marginTop: 20, marginBottom: 14,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div>
            <div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em" }}>ORDER ID</div>
            <div style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 18, marginTop: 2 }}>#{orderId}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "var(--muted)", letterSpacing: "0.08em" }}>DATE</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>{new Date().toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" })}</div>
          </div>
        </div>

        {/* Items */}
        <div className="fade-up" style={{ background: "var(--surface)", borderRadius: "var(--radius)", border: "1px solid var(--border)", overflow: "hidden", marginBottom: 14, animationDelay: "0.05s" }}>
          <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--border)", fontSize: 12, color: "var(--muted)", letterSpacing: "0.08em" }}>ITEMS PURCHASED</div>
          {cart.map(item => (
            <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 20px", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
              <span>{item.name} × {item.qty}</span>
              <span style={{ fontFamily: "var(--mono)", fontWeight: 600 }}>{fmt(item.price * item.qty)}</span>
            </div>
          ))}
          {[
            ["Subtotal", fmt(subtotal), false],
            ["Discount", `−${fmt(discount)}`, true],
            ["Tax (5%)", fmt(tax), false],
          ].map(([label, val, green]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "8px 20px", fontSize: 12, color: green ? "var(--success)" : "var(--muted)" }}>
              <span>{label}</span><span style={{ fontFamily: "var(--mono)" }}>{val}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", padding: "14px 20px", background: "var(--accent)", color: "#fff", fontSize: 15, fontWeight: 700 }}>
            <span>Total Paid</span>
            <span style={{ fontFamily: "var(--mono)" }}>{fmt(total)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="fade-up" style={{ display: "flex", gap: 10, marginBottom: 14, animationDelay: "0.1s" }}>
          <button style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 13, fontWeight: 600, color: "var(--muted)" }}>
            ▤ Download PDF
          </button>
          <button style={{ flex: 1, padding: "12px", borderRadius: 12, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 13, fontWeight: 600, color: "var(--muted)" }}>
            ✉ Email Receipt
          </button>
        </div>

        <button onClick={onDone} className="fade-up" style={{
          width: "100%", padding: "15px", borderRadius: 14,
          background: "var(--accent)", color: "#fff", fontSize: 15, fontWeight: 700,
          animationDelay: "0.15s",
        }}>
          Continue Shopping
        </button>
      </div>
    </div>
  );
}

// ── SCREEN: Orders History ────────────────────────────────────────────────────
function OrdersScreen() {
  const orders = [
    { id: "QM491823", date: "11 May 2026", total: 342.50, items: 5, method: "UPI", status: "Completed" },
    { id: "QM388104", date: "09 May 2026", total: 118.00, items: 2, method: "Card", status: "Completed" },
    { id: "QM271293", date: "05 May 2026", total: 576.25, items: 8, method: "Wallet", status: "Completed" },
  ];

  return (
    <div style={{ height: "100%", overflowY: "auto", padding: "16px" }}>
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>Order History</div>
      <div style={{ fontSize: 12, color: "var(--muted)", marginBottom: 16 }}>{orders.length} past orders</div>
      {orders.map((o, i) => (
        <div key={o.id} className="fade-up" style={{
          background: "var(--surface)", borderRadius: "var(--radius)",
          border: "1px solid var(--border)", padding: "16px 18px",
          marginBottom: 12, animationDelay: `${i * 0.06}s`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div>
              <div style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 14 }}>#{o.id}</div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{o.date} · {o.items} items</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: "var(--mono)", fontWeight: 700, color: "var(--accent)" }}>{fmt(o.total)}</div>
              <div style={{ fontSize: 11, color: "var(--success)", marginTop: 2 }}>✓ {o.status}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ fontSize: 11, background: "var(--bg)", border: "1px solid var(--border)", padding: "3px 8px", borderRadius: 20, color: "var(--muted)" }}>{o.method}</span>
            <button style={{ fontSize: 11, color: "var(--accent2)", fontWeight: 600 }}>View receipt →</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── SCREEN: Profile ───────────────────────────────────────────────────────────
function ProfileScreen() {
  const stats = [
    { label: "Total Orders", val: "24" },
    { label: "Money Saved",  val: "₹386" },
    { label: "Points",       val: "1,240" },
  ];

  const sections = [
    { icon: "◈", label: "Saved Payment Methods" },
    { icon: "▣", label: "Addresses" },
    { icon: "◉", label: "Notifications" },
    { icon: "≡", label: "Help & Support" },
    { icon: "◆", label: "Privacy & Security" },
  ];

  return (
    <div style={{ height: "100%", overflowY: "auto" }}>
      {/* Profile hero */}
      <div style={{ background: "var(--accent)", padding: "28px 20px 24px", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div style={{ width: 54, height: 54, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>⊙</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>Arjun Kumar</div>
            <div style={{ opacity: 0.65, fontSize: 13, marginTop: 2 }}>arjun.kumar@email.com</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: "rgba(255,255,255,0.1)", borderRadius: 10, padding: "10px 8px", textAlign: "center" }}>
              <div style={{ fontFamily: "var(--mono)", fontWeight: 700, fontSize: 16 }}>{s.val}</div>
              <div style={{ fontSize: 10, opacity: 0.65, marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Loyalty card */}
      <div style={{ margin: "16px 16px 0", background: "var(--gold-lt)", border: "1px solid rgba(200,150,60,0.25)", borderRadius: "var(--radius)", padding: "14px 18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 11, color: "var(--gold)", fontWeight: 600, letterSpacing: "0.08em" }}>LOYALTY · SILVER</div>
            <div style={{ fontSize: 14, fontWeight: 700, marginTop: 3 }}>1,240 points</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>Next: Gold at 2,000</div>
            <div style={{ marginTop: 6, height: 6, width: 120, background: "var(--border)", borderRadius: 3, overflow: "hidden" }}>
              <div style={{ height: "100%", width: "62%", background: "var(--gold)", borderRadius: 3 }} />
            </div>
          </div>
        </div>
      </div>

      {/* Menu items */}
      <div style={{ padding: "16px 16px 80px" }}>
        {sections.map((s, i) => (
          <div key={s.label} className="fade-up" style={{
            animationDelay: `${i * 0.05}s`,
            background: "var(--surface)", borderRadius: 12, border: "1px solid var(--border)",
            padding: "14px 16px", marginBottom: 10,
            display: "flex", alignItems: "center", gap: 12,
          }}>
            <span style={{ fontSize: 18, color: "var(--accent)", width: 24 }}>{s.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 500, flex: 1 }}>{s.label}</span>
            <span style={{ color: "var(--muted)", fontSize: 16 }}>›</span>
          </div>
        ))}
        <button style={{ width: "100%", padding: "14px", borderRadius: 12, border: "1px solid rgba(192,57,43,0.25)", color: "var(--danger)", fontSize: 14, fontWeight: 600, background: "#FDECEA", marginTop: 4 }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}

// ── Bottom Navigation ─────────────────────────────────────────────────────────
function NavBar({ active, onChange, cartCount }) {
  const tabs = [
    { id: "home",    icon: "⊞", label: "Home" },
    { id: "scan",    icon: "⬡", label: "Scan" },
    { id: "cart",    icon: "⊡", label: "Cart"   },
    { id: "orders",  icon: "≡", label: "Orders" },
    { id: "profile", icon: "⊙", label: "Profile" },
  ];

  return (
    <div style={{
      position: "fixed", bottom: 0, left: 0, right: 0,
      background: "var(--surface)", borderTop: "1px solid var(--border)",
      display: "flex", height: "var(--nav-h)", zIndex: 100,
      boxShadow: "0 -4px 24px rgba(0,0,0,0.07)",
    }}>
      {tabs.map(tab => (
        <button key={tab.id} onClick={() => onChange(tab.id)} style={{
          flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", gap: 3, position: "relative",
          color: active === tab.id ? "var(--accent)" : "var(--muted)",
          transition: "color 0.2s",
        }}>
          <div style={{ position: "relative" }}>
            <span style={{ fontSize: 20, lineHeight: 1 }}>{tab.icon}</span>
            {tab.id === "cart" && cartCount > 0 && (
              <span style={{
                position: "absolute", top: -5, right: -8,
                background: "var(--gold)", color: "#fff",
                fontSize: 9, fontWeight: 700, fontFamily: "var(--mono)",
                borderRadius: 10, padding: "1px 4px", lineHeight: "14px",
              }}>{cartCount}</span>
            )}
          </div>
          <span style={{ fontSize: 10, fontWeight: active === tab.id ? 600 : 400 }}>{tab.label}</span>
          {active === tab.id && (
            <div style={{ position: "absolute", top: 0, left: "25%", right: "25%", height: 2, background: "var(--accent)", borderRadius: "0 0 4px 4px" }} />
          )}
        </button>
      ))}
    </div>
  );
}

// ── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]   = useState("home");
  const [cart, setCart]       = useState([]);
  const [payMethod, setPayMethod] = useState(null);

  // Inject global styles once
  useEffect(() => {
    const tag = document.createElement("style");
    tag.textContent = STYLE;
    document.head.appendChild(tag);
    return () => document.head.removeChild(tag);
  }, []);

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev
      .map(i => i.id === id ? { ...i, qty: i.qty - 1 } : i)
      .filter(i => i.qty > 0)
    );
  };

  const deleteFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  // Multi-step flow screens (no nav bar)
  const flowScreens = {
    payment:      <PaymentScreen     cart={cart}   onSuccess={(m) => { setPayMethod(m); setScreen("confirm"); }} onBack={() => setScreen("cart")} />,
    confirm:      <ConfirmationScreen cart={cart}   method={payMethod} onDone={() => { setCart([]); setScreen("home"); }} />,
  };
  if (flowScreens[screen]) {
    return (
      <div style={{ height: "100vh", maxWidth: 430, margin: "0 auto", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
        {flowScreens[screen]}
      </div>
    );
  }

  const mainScreens = {
    home:    <HomeScreen   cart={cart} onAdd={addToCart} onRemove={removeFromCart} onGoCart={() => setScreen("cart")} onGoScan={() => setScreen("scan")} />,
    scan:    <ScannerScreen onAdd={addToCart} />,
    cart:    <CartScreen   cart={cart} onAdd={addToCart} onRemove={removeFromCart} onDelete={deleteFromCart} onCheckout={() => setScreen("payment")} />,
    orders:  <OrdersScreen />,
    profile: <ProfileScreen />,
  };

  return (
    <div style={{ height: "100vh", maxWidth: 430, margin: "0 auto", overflow: "hidden", position: "relative", display: "flex", flexDirection: "column" }}>
      <div style={{ flex: 1, overflow: "hidden", paddingBottom: "var(--nav-h)" }}>
        {mainScreens[screen]}
      </div>
      <NavBar active={screen} onChange={setScreen} cartCount={cartCount} />
    </div>
  );
}
