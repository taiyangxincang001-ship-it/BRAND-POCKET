import React, { useEffect, useState } from 'react'

const STORAGE_KEY = 'brand-pocket-products-v1'
function loadProducts(){
  const raw = localStorage.getItem(STORAGE_KEY)
  if(!raw) return [
    {id: Math.random().toString(36).slice(2,9), title:'Vintage Chanel Tote', price:25000, sku:'CH-001', img:''},
    {id: Math.random().toString(36).slice(2,9), title:'Used Nike Jacket', price:8000, sku:'NK-002', img:''}
  ]
  try{ return JSON.parse(raw) }catch{ return [] }
}
function saveProducts(products){ localStorage.setItem(STORAGE_KEY, JSON.stringify(products)) }

export default function App(){
  const [products, setProducts] = useState(loadProducts())
  const [cart, setCart] = useState([])
  const [view, setView] = useState('home')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(()=>{ saveProducts(products) }, [products])

  function addToCart(product){
    const p = {...product, qty:1}
    setCart(prev=>{
      const found = prev.find(x=>x.id===p.id)
      if(found) return prev.map(x=>x.id===p.id?{...x,qty:x.qty+1}:x)
      return [...prev, p]
    })
    setMessage('カートに追加しました')
    setTimeout(()=>setMessage(''),1500)
  }

  function updateQty(id, qty){ setCart(prev=>prev.map(p=>p.id===id?{...p,qty}:p)) }
  function removeFromCart(id){ setCart(prev=>prev.filter(p=>p.id!==id)) }
  function clearCart(){ setCart([]) }

  async function checkoutWithCard(){
    if(cart.length===0){ setMessage('カートが空です'); return }
    setLoading(true)
    try{
      const line_items = cart.map(p=>({name:p.title, amount: Math.round(p.price), quantity: p.qty}))
      const res = await fetch('/api/create-checkout-session', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({line_items}) })
      const data = await res.json()
      if(data.sessionUrl){ window.location.href = data.sessionUrl } else { setMessage(data.error||'決済セッション作成に失敗しました') }
    }catch(e){ setMessage('エラーが発生しました'); console.error(e) }
    setLoading(false)
  }

  async function checkoutWithPayPay(){
    if(cart.length===0){ setMessage('カートが空です'); return }
    setLoading(true)
    try{
      const amount = cart.reduce((s,p)=>s + p.price*p.qty, 0)
      const res = await fetch('/api/create-paypay-qr', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({amount, items:cart}) })
      const data = await res.json()
      if(data.qrImageUrl){
        const w = window.open('', '_blank')
        w.document.write(`<h3>PayPayで支払う — QRコードをスマホでスキャンしてください</h3><img src="${data.qrImageUrl}" alt="PayPay QR" style="max-width:100%"/>`)
      } else { setMessage(data.error||'PayPay QR作成に失敗しました') }
    }catch(e){ setMessage('エラーが発生しました'); console.error(e) }
    setLoading(false)
  }

  return (
    <div style={{fontFamily:'system-ui, Arial, sans-serif', color:'#111', minHeight:'100vh', background:'#fff'}}>
      <header style={{padding:20, borderBottom:'1px solid #eee', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <div>
          <div style={{fontSize:20, fontWeight:700}}>BRAND POCKET</div>
          <div style={{fontSize:12, color:'#666'}}>中古ブランド専門・ECのみ</div>
        </div>
        <nav style={{display:'flex', gap:8}}>
          <button onClick={()=>setView('home')}>ホーム</button>
          <button onClick={()=>setView('products')}>商品一覧</button>
          <button onClick={()=>setView('admin')}>管理</button>
          <button onClick={()=>setView('checkout')}>カート({cart.length})</button>
        </nav>
      </header>

      <main style={{padding:20}}>
        {message && <div style={{marginBottom:12, color:'green'}}>{message}</div>}

        {view==='home' && (
          <section style={{textAlign:'center', padding:'48px 0'}}>
            <h1 style={{fontSize:36, marginBottom:8}}>BRAND POCKET</h1>
            <p style={{maxWidth:720, margin:'0 auto'}}>厳選した中古ブランドを、丁寧に検品してお届けします。ネット専業のため、良質な品をお手頃に。</p>
            <div style={{marginTop:16}}>
              <button onClick={()=>setView('products')} style={{padding:'10px 16px', border:'1px solid #111'}}>今すぐ見る</button>
            </div>
          </section>
        )}

        {view==='products' && (
          <section>
            <h2>商品一覧</h2>
            <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:12}}>
              {products.map(p=>(
                <article key={p.id} style={{border:'1px solid #eee', padding:12, borderRadius:8}}>
                  <div style={{height:140, background:'#fafafa', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:8}}>{p.img ? <img src={p.img} alt="" style={{maxWidth:'100%', maxHeight:'100%'}}/> : <span style={{color:'#aaa'}}>画像なし</span>}</div>
                  <div style={{fontWeight:600}}>{p.title}</div>
                  <div style={{fontSize:12, color:'#666'}}>SKU: {p.sku}</div>
                  <div style={{marginTop:8, fontSize:18}}>¥{p.price.toLocaleString()}</div>
                  <div style={{marginTop:10}}>
                    <button onClick={()=>addToCart(p)} style={{padding:'8px 12px', border:'1px solid #111'}}>カートに入れる</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {view==='checkout' && (
          <section>
            <h2>カート</h2>
            {cart.length===0 ? <div>カートに商品がありません。</div> : (
              <>
                <div style={{display:'grid', gap:8}}>
                  {cart.map(item=>(
                    <div key={item.id} style={{display:'flex', justifyContent:'space-between', padding:8, border:'1px solid #eee', borderRadius:6}}>
                      <div>
                        <div style={{fontWeight:600}}>{item.title}</div>
                        <div style={{fontSize:12}}>¥{item.price.toLocaleString()} × {item.qty}</div>
                      </div>
                      <div style={{display:'flex', gap:8, alignItems:'center'}}>
                        <input type="number" min={1} value={item.qty} onChange={(e)=>updateQty(item.id, Number(e.target.value)||1)} style={{width:64, padding:6}} />
                        <button onClick={()=>removeFromCart(item.id)}>削除</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{textAlign:'right', marginTop:12}}>合計: <strong>¥{cart.reduce((s,p)=>s + p.price*p.qty,0).toLocaleString()}</strong></div>
                <div style={{marginTop:12, display:'flex', gap:8}}>
                  <button onClick={checkoutWithCard} disabled={loading}>クレジットカードで支払う</button>
                  <button onClick={checkoutWithPayPay} disabled={loading}>PayPayで支払う (QR)</button>
                  <button onClick={clearCart}>カートを空にする</button>
                </div>
              </>
            )}
          </section>
        )}

        {view==='admin' && (
          <Admin products={products} setProducts={setProducts} />
        )}

      </main>

      <footer style={{padding:16, borderTop:'1px solid #eee', fontSize:12, color:'#666'}}>© {new Date().getFullYear()} BRAND POCKET — EC only</footer>
    </div>
  )
}

function Admin({products, setProducts}){
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState({title:'',price:0,sku:'',img:''})

  useEffect(()=>{ if(edit){ setForm(edit) } else { setForm({title:'',price:0,sku:'',img:''}) } }, [edit])

  function save(){
    if(edit){ setProducts(prev=>prev.map(p=>p.id===edit.id?{...form,id:edit.id}:p)); setEdit(null) }
    else { setProducts(prev=>[{...form, id: Math.random().toString(36).slice(2,9)}, ...prev]) }
  }

  return (
    <section>
      <h2>管理画面</h2>
      <div style={{marginTop:8, marginBottom:16}}>
        <h3>商品登録 / 編集</h3>
        <div style={{display:'grid', gap:8, gridTemplateColumns:'1fr 1fr'}}>
          <input placeholder="タイトル" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} />
          <input type="number" placeholder="価格 (整数)" value={form.price} onChange={e=>setForm({...form,price:Number(e.target.value)})} />
          <input placeholder="SKU" value={form.sku} onChange={e=>setForm({...form,sku:e.target.value})} />
          <input placeholder="画像URL (任意)" value={form.img} onChange={e=>setForm({...form,img:e.target.value})} />
        </div>
        <div style={{marginTop:8}}>
          <button onClick={save}>保存</button>
          {edit && <button onClick={()=>setEdit(null)} style={{marginLeft:8}}>キャンセル</button>}
        </div>
      </div>

      <div>
        <h3>既存商品</h3>
        <div style={{display:'grid', gap:8}}>
          {products.map(p=>(
            <div key={p.id} style={{display:'flex', justifyContent:'space-between', padding:8, border:'1px solid #eee', borderRadius:6}}>
              <div>
                <div style={{fontWeight:600}}>{p.title}</div>
                <div style={{fontSize:12}}>¥{p.price.toLocaleString()} / {p.sku}</div>
              </div>
              <div>
                <button onClick={()=>setEdit(p)} style={{marginRight:8}}>編集</button>
                <button onClick={()=>setProducts(prev=>prev.filter(x=>x.id!==p.id))}>削除</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
