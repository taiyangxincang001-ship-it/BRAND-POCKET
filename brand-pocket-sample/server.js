const express = require('express')
const bodyParser = require('body-parser')
const cors = require('cors')
const Stripe = require('stripe')

const app = express()
app.use(cors())
app.use(bodyParser.json())
app.use(express.static('frontend/dist')) // serve built frontend if deployed together

const stripeKey = process.env.STRIPE_SECRET_KEY || ''
const stripe = stripeKey ? Stripe(stripeKey) : null

const PORT = process.env.PORT || 3000

app.get('/ping', (req, res) => res.json({ ok: true }))

app.post('/api/create-checkout-session', async (req, res) => {
  if(!stripe){
    return res.status(500).json({ error: 'Stripe secret key not set. Set STRIPE_SECRET_KEY in environment.' })
  }
  try{
    const { line_items } = req.body
    if(!line_items || !Array.isArray(line_items)) return res.status(400).json({ error: 'line_items required' })

    const stripeItems = line_items.map(li => ({
      price_data: {
        currency: 'jpy',
        product_data: { name: li.name },
        unit_amount: Math.round(li.amount)
      },
      quantity: li.quantity
    }))

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: stripeItems,
      mode: 'payment',
      success_url: process.env.STRIPE_SUCCESS_URL || 'http://localhost:5173/success',
      cancel_url: process.env.STRIPE_CANCEL_URL || 'http://localhost:5173/'
    })

    res.json({ sessionUrl: session.url })
  }catch(err){
    console.error(err)
    res.status(500).json({ error: 'stripe error', detail: err.message })
  }
})

// PayPay placeholder: returns an SVG data URL containing a simple QR placeholder + amount
app.post('/api/create-paypay-qr', (req, res) => {
  try{
    const { amount } = req.body
    const amountText = amount ? `¥${amount.toLocaleString()}` : ''
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">
      <rect width="100%" height="100%" fill="#fff"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" font-size="20" fill="#111">PayPay QR (TEST)</text>
      <text x="50%" y="58%" dominant-baseline="middle" text-anchor="middle" font-size="16" fill="#111">${amountText}</text>
      <rect x="40" y="80" width="320" height="240" fill="#eee" stroke="#ccc"/>
      <text x="50%" y="85%" dominant-baseline="middle" text-anchor="middle" font-size="12" fill="#666">This is a placeholder image. Implement PayPay API on server for real QR.</text>
    </svg>`
    const dataUrl = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
    res.json({ qrImageUrl: dataUrl })
  }catch(err){
    console.error(err)
    res.status(500).json({ error: 'paypay error', detail: err.message })
  }
})

app.listen(PORT, () => console.log(`Server listening on ${PORT}`))
