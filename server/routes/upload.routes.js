const express = require('express')
const router = express.Router()
const { uploadImage, uploadVideo } = require('../config/cloudinary')
const verifyToken = require('../middlewares/verifyToken')
const isAdmin = require('../middlewares/isAdmin')

router.post('/image', verifyToken, isAdmin, uploadImage.single('image'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Aucun fichier reçu' })
    console.log('image uploadée :', req.file.path)
    res.status(200).json({ url: req.file.path, public_id: req.file.filename })
  } catch(err) {
    res.status(500).json({ error: err.message })
  }
})

router.post('/video', verifyToken, isAdmin, uploadVideo.single('video'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Aucun fichier reçu' })
    console.log('vidéo uploadée :', req.file.path)
    res.status(200).json({ url: req.file.path, public_id: req.file.filename })
  } catch(err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router