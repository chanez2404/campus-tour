const mongoose = require('mongoose');

const parcoursSchema = new mongoose.Schema({
  titre: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  duree: { type: String, default: '30 min' },
  etapes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Etape' }],
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', default: null },
  actif: { type: Boolean, default: true }
}, { timestamps: true })

module.exports = mongoose.model('Parcours', parcoursSchema)