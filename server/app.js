const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const connectDB = require('./config/db')

dotenv.config()

connectDB()

const app = express()

app.use(cors({
  origin: ["http://localhost:5173",
    "https://campus-tour-vf.vercel.app/",
    process.env.CLIENT_URL
  ],
  credentials: true
}))

app.use(express.json())
app.use(express.urlencoded({ extended: true }))



// Routes : 

app.use("/api/auth", require("./routes/auth.routes"))

app.use("/api/parcours", require('./routes/parcours.routes'))

app.use("/api/parcours/:parcoursId/etapes", require('./routes/etapes.routes'))

app.use('/api/parcours/:parcoursId/quiz', require("./routes/quiz.routes"))

app.use('/api/upload', require('./routes/upload.routes'))

app.use('/api/qr' , require("./routes/qr.routes"))


app.get('/', (req, res) => {
  res.json({message : 'Home'})
})


const PORT = process.env.PORT || 10000;
app.listen(PORT, () => {
  console.log(`Serveur lancé sur http://localhost:${PORT}`);
});

