import { useState } from "react";

import api from "../services/api";


const useQuiz = (parcoursId) => {

    const [quiz, setQuiz] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [score , setScore] = useState(null)
    const [reponses, setReponses] = useState([])

    const getQuiz = async ()=>{
        try{
            setLoading(true)
            const res = await api.get(`/parcours/${parcoursId}/quiz`)
            setQuiz(res.data)

        }catch(err){
            setError(err)   
        }finally{
            setLoading(false)
        }
    }

    const repondre = (questionIndex , reponseIndex)=>{
        const newReponses = [...reponses]
        newReponses[questionIndex] = reponseIndex
        setReponses(newReponses)
    }


    //calcule le score finale : 

    const calculerScore = ()=>{
        if (!quiz) return 0 
        let correct = 0 

        quiz.questions.forEach((question , index)=>{
            if (question.bonneReponse === reponses[index]){
                correct++
            }
        })
        const scorepercentage = (correct /quiz.questions.length ) * 100
        setScore(scorepercentage)
        return scorepercentage
    }

    // Message selon le score : 

    const getScoreMessage = ()=>{
        if(score >= 80) return "Excellent"
        if(score >= 50) return "Bien joué"
        return "vous peuvez mieux faire"
    }

    return {
        quiz, 
        loading,
        error,
        score,
        reponses,
        getQuiz,
        repondre,
        calculerScore,
        getScoreMessage
    }
}


export default useQuiz