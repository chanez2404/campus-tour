const mongoose = require("mongoose"); 

const questionSchema = new mongoose.Schema({
    texte : {type : String , required : true}, 
    reponses: [{type : String , required : true}], 
    bonneReponse: {type : Number , required : true}
})



const quizSchema = new mongoose.Schema({
    parcours : {type : mongoose.Schema.Types.ObjectId , ref : "Parcours", required : true}, 
    questions : [questionSchema]
}, {timestamps : true})


module.exports = mongoose.model('Quiz',quizSchema)