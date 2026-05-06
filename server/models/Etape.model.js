const mongoose = require("mongoose"); 


const etapeSchema = new mongoose.Schema({
    titre: { type : String, required : true}, 
    description : { type : String , required : true}, 
    videoUrl : {type : String , default : ""}, 
    ordre : {type : Number , required : true} , 
    gps: {
        lat : {type : Number , default : 0 }, 
        lng : {type : Number , default : 0 }
    }
},{timestamps :true})


module.exports = mongoose.model('Etape',etapeSchema)