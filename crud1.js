import express from 'express'
import path from 'path'
import mongoose from 'mongoose'
import fs from 'fs'
import { fileURLToPath } from 'url'

let app = express()
let __filename = fileURLToPath(import.meta.url)
let __dirname = path.dirname(__filename)

app.use(express.urlencoded({ extended: false }))

let productSchema = mongoose.Schema({ name: String, price: Number })
let Product = mongoose.model("products", productSchema)

mongoose.connect("mongodb://localhost:27017/ecommerce")

// Helper: build the full page with live product rows injected
async function renderPage() {
  let products = await Product.find()
  let rows = products.map(p => `
    <tr>
      <td>${p.name}</td>
      <td><span class="price-badge">&#8377;${p.price}</span></td>
      <td>
        <div class="action-btns">
          <button class="btn-sm btn-edit" onclick="fillUpdate('${p._id}','${p.name}','${p.price}')">Edit</button>
          <button class="btn-sm btn-del"  onclick="fillDelete('${p._id}')">Delete</button>
        </div>
      </td>
    </tr>`).join('')

  let html = fs.readFileSync(path.join(__dirname, 'crud1.html'), 'utf-8')
  return html.replace('{{PRODUCT_ROWS}}', rows)
}

app.get('/', async (req, res) => {
  res.send(await renderPage())
})

app.post('/add', async (req, res) => {
  await Product.insertOne(req.body)
  res.redirect('/')
})

app.get('/show', async (req, res) => {
  res.redirect('/')
})

app.post('/update', async (req, res) => {
  await Product.updateOne(
    { _id: req.body.id },
    { $set: { name: req.body.name, price: req.body.price } }
  )
  res.redirect('/')
})

app.post('/delete', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.body.id)
    res.redirect('/')
  } catch (err) {
    res.status(500).send("Error deleting product")
  }
})

app.listen(3000, () => {
  console.log("Server started at 3000")
})