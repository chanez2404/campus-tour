const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, default: null },
  nom: { type: String, default: 'Visiteur' },
  role: { type: String, enum: ['anonymous', 'admin'], default: 'anonymous' },
  isAnonymous: { type: Boolean, default: true }
}, { timestamps: true })

module.exports = mongoose.model('User', userSchema)