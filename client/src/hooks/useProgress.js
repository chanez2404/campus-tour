import {useState , useEffect} from 'react'

const useProgress = (parcoursId, totalEtapes)=>{
    const key = `progress_${parcoursId}`

    const [etapeActuelle , setEtapeActuelle] = useState(()=>{
        const saved = localStorage.getItem(key)
        return saved ? parseInt(saved) : 0
    })

    const [termine, setTermine] = useState(false)

    useEffect(()=>{
        localStorage.setItem(key, etapeActuelle)
        if (etapeActuelle >= totalEtapes - 1){
            setTermine(true)
        }

    }, [etapeActuelle, totalEtapes])


    const etapeSuivante = ()=>{
        if(etapeActuelle < totalEtapes - 1){
            setEtapeActuelle(prev =>  prev + 1)
        }
    }
    const etapePrecedente = ()=>{
        if(etapeActuelle > 0){
            setEtapeActuelle(prev => prev - 1)
        }
    }
    const resetProgress = ()=>{
        localStorage.removeItem(key)
        setEtapeActuelle(0)
        setTermine(false)
    }

    const progressPercentage = totalEtapes > 0 ? (etapeActuelle / totalEtapes) * 100 : 0 

    return {
        etapeActuelle, 
        termine,
        progressPercentage, 
        etapeSuivante, 
        etapePrecedente,
        resetProgress
    }
}


export default useProgress