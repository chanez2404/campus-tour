const mongoose = require("mongoose"); 

const questionSchema = new mongoose.Schema({
  texte: {
    fr: { type: String, required: true },
    en: { type: String, default: "" }
  },
  reponses: {
    fr: [{ type: String, required: true }],
    en: [{ type: String }]
  },
  bonneReponse: { type: Number, required: true }
})

const quizSchema = new mongoose.Schema({
  parcours: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Parcours",
    required: true
  },
  typeQuiz: {
  type: String,
  enum: ["interne", "googleForm"],
  default: "interne"
},

googleFormUrl: {
  type: String,
  default: ""
},
  questions: [questionSchema]
}, { timestamps: true })

module.exports = mongoose.model('Quiz', quizSchema)