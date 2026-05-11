const Quiz = require("../models/Quiz.model")

const Parcours = require("../models/Parcours.model")

// recuperer le quiz d'un parcours : 


const getQuizParcours = async (req, res) => {
    try{    
        const quiz = await Quiz.findOne({parcours : req.params.parcoursId})
        if(!quiz){
            return res.status(404).json({message : "Quiz non trouvé"})
        }

        res.status(200).json(quiz)
    }catch(err){
        res.status(500).json({message : "Erreur serveur"})
    }
}


// creeer un quiz pour  un parcours : 


const createQuiz = async (req, res) => {
    try{
        const { questions, typeQuiz, googleFormUrl } = req.body
        const {parcoursId} = req.params
        const parcours = await Parcours.findById(parcoursId)
        if(!parcours){
            return res.status(404).json({message : "Parcours non trouvé"})
        }

        // verifie si le quiz existe deja : 

        const existe = await Quiz.findOne({parcours : parcoursId})
        if(existe){
            return res.status(400).json({message : "Quiz existe deja pour ce parcours"})
        }

       const quiz = await Quiz.create({
            parcours: parcoursId,
            typeQuiz: typeQuiz || "interne",
            googleFormUrl: googleFormUrl || "",
            questions: questions || []
            })
        parcours.quiz = quiz._id
        await parcours.save() 
        res.status(201).json(quiz)
    }catch(err){
        res.status(500).json({message : "Erreur serveur"})
    }
}



// modifie le quiz : 


const updateQuiz = async (req, res) => {
  try {
    const { typeQuiz, googleFormUrl, questions } = req.body

    const updateData = {}

    if (typeQuiz !== undefined) updateData.typeQuiz = typeQuiz
    if (googleFormUrl !== undefined) updateData.googleFormUrl = googleFormUrl
    if (questions !== undefined) updateData.questions = questions

    const quiz = await Quiz.findOneAndUpdate(
      { parcours: req.params.parcoursId },
      updateData,
      { new: true }
    )

    if (!quiz) {
      return res.status(404).json({ message: "Quiz non trouvé" })
    }

    res.status(200).json(quiz)
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur" })
  }
}


// suprimer un quiz:  


const deleteQuiz = async (req, res) => { 
    try{
        const quiz = await Quiz.findOneAndDelete({parcours : req.params.parcoursId})
        if(!quiz){
            return res.status(404).json({message : "Quiz non trouvé"})
        }

        await Parcours.findByIdAndUpdate(req.params.parcoursId, {quiz : null})
        res.status(200).json({message : "Quiz supprimé"})
    }catch(err){
        res.status(500).json({message : "Erreur serveur"})
    }
}



// ajotuer une question pour le quiz : 

const addQuestion = async (req, res) => {
    try{
        const {texte , reponses , bonneReponse }= req.body
        const quiz = await Quiz.findOne({parcours : req.params.parcoursId})

        if(!quiz){
            return res.status(404).json({message : "Quiz non trouvé"})
        }

        quiz.questions.push({
                texte: {
                    fr: texte.fr || texte,
                    en: texte.en || ""
                },
                reponses: {
                    fr: reponses.fr || reponses,
                    en: reponses.en || []
                },
                bonneReponse
                })

        await quiz.save()
        res.status(201).json(quiz)
    }catch(err){
        res.status(500).json({message : "Erreur serveur"})
    }
}


//suprimer une question : 

const deleteQuestion = async (req, res) => {

    try{
        const quiz = await Quiz.findOne({parcours : req.params.parcoursId})

        if(!quiz){
            return res.status(404).json({message : "Quiz non trouvé"})
        }

        quiz.questions = quiz.questions.filter(q => q._id.toString() !== req.params.questionId)
        await quiz.save()

        res.status(200).json(quiz)
    }catch(err){
        res.status(500).json({message : "Erreur serveur"})
    }

}



module.exports = {
    getQuizParcours,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    addQuestion,
    deleteQuestion
}