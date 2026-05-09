const Parcours = require('../models/Parcours.model');
const Etape = require('../models/Etape.model');
const Quiz = require('../models/Quiz.model');

// recupéerer tout les parcours : 

const getAllParcours = async (req, res) => {
    try{
        const parcours = await Parcours.find({actif : true})
        .populate('etapes')
        .populate('quiz');
        res.status(200).json(parcours);
    }catch(err){
        res.status(500).json({message: err.message});
    }
}



//recuperer un paroucr par id : 


const getParcoursById = async (req, res) => {
    try{
        const parcour = await Parcours.findById(req.params.id)
        .populate('etapes')
        .populate('quiz');

        if(!parcour){
            return res.status(404).json({message: 'Parcours non trouver'});
        }
        res.status(200).json(parcour);

    }catch(err){
        res.status(500).json({message: err.message});
    }
}


//creer un parcours (admin) : 
const createParcours = async (req, res) => {
    try{
        const { titre, description, image, duree} = req.body;

        const parcours = await Parcours.create({
            titre, 
            description,
            image,
            duree
        })

        res.status(201).json(parcours);
    }catch(err){
        res.status(500).json({message: err.message});
    }
}



// Modifier un parcours (admin ): 


const updateParcours = async (req, res) => {
    try{
        const parcours = await Parcours.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        )
        if(!parcours){
            return res.status(404).json({message: 'Parcours non trouver'});
        }
        res.status(200).json(parcours);
    }catch(err){
        res.status(500).json({message: err.message});
    }
}


// suprimer un parcours (admin): 

const deleteParcours = async (req, res) => {
    try{
        const parcours = await Parcours.findByIdAndDelete(req.params.id)
        if(!parcours){
            return res.status(404).json({message: 'Parcours non trouver'});
        }

        //supprimer les etapes liées : 

        await Etape.deleteMany({_id : {$in : parcours.etapes}})
        // supprimer le quiz lié :

        await Quiz.findByIdAndDelete(parcours.quiz)
        res.status(200).json({message: 'Parcours suprimer'});
    }catch(err){
        res.status(500).json({message: err.message});
    }
}


module.exports = {
    getAllParcours,
    getParcoursById,
    createParcours,
    updateParcours,
    deleteParcours
}
