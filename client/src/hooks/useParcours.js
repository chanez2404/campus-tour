import {useState , useEffect} from 'react'

import api from '../services/api'

const useParcours = ()=>{
    const [parcours, setParcours] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    const getAllParcours = async ()=>{
        try{
            setLoading(true)
            const res = await api.get('/parcours')
            setParcours(res.data)
        }catch(err){
            setError(err)
        }finally{
            setLoading(false)
        }
}

    const getParcoursById = async (id)=>{
        try{
            setLoading(true)
            const res = await api.get(`/parcours/${id}`)
            return res.data
        }catch(err){
            setError(err)
        }finally{
            setLoading(false)
        }
    }
    useEffect(()=>{
        getAllParcours()
    },[])
    return {
        parcours, 
        loading,
        error,
        getAllParcours,
        getParcoursById
    }
}


export default useParcours