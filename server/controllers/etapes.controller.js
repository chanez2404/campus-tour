const Etape = require("../models/Etape.model"); 
const Parcours = require("../models/Parcours.model"); 

// ajotuer une etape à un parcours : 


const addEtape = async (req, res) => {
    try {
        const {titre, description , videoUrl, ordre , gps }= req.body 
        const {parcoursId} = req.params
        const parcours = await Parcours.findById(parcoursId); 
        if(!parcours){
            return res.status(404).json({message : "Parcours non trouvé"})
        }

        const etape = await Etape.create({
            titre, 
            description, 
            videoUrl: videoUrl || "", 
            ordre, 
            gps: gps || {lat: 0, lng: 0}
        })
        // ajouter au parcours : 

        parcours.etapes.push(etape._id)
        await parcours.save()
        res.status(201).json(etape)

    }catch(err){
        res.status(500).json({message : err.message})
    }
}



// edit pour letape : 

const updateEtape = async (req, res) => {
    try{
        const etape = await Etape.findByIdAndUpdate(req.params.etapeId,req.body, {new : true})
        if(!etape){
            return res.status(404).json({message : "Etape non trouvée"})
        }
        res.status(200).json(etape)
    }catch(err){
        res.status(500).json({message : err.message})
    }
}


//suprimer une etape : du parcours : 


const deleteEtape = async (req, res) => {

    try{
        const etape = await Etape.findByIdAndDelete(req.params.etapeId)
        if(!etape){
            return res.status(404).json({message : "Etape non trouvée"})
        }
        // superimer de parcours : 
        await Parcours.findByIdAndUpdate(req.params.parcoursId, {$pull : {etapes : etape._id}})
        res.status(200).json({message : "Etape supprimée avec succés"}); 
    }catch(err){
        res.status(500).json({message : err.message})
    }   

}



// juste un plus je ne sais pas si on a besoin mais bon : 

const reorderEtapes = async (req, res) => {
    try{
        const {etapesIds} = req.body
        await Promise.all(etapesIds.map((id, index) => {
            return Etape.findByIdAndUpdate(id, {ordre : index+1})
        }))

        await Parcours.findByIdAndUpdate(req.params.parcoursId, {etapes: etapesIds} )
        res.status(200).json({message : "Etapes réordonnées avec succès"})
    }catch(err){
        res.status(500).json({message : err.message})
    }
}



module.exports = {
    addEtape,
    updateEtape,
    deleteEtape,
    reorderEtapes
}