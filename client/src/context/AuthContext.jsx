
import {createContext, useContext, useEffect , useState} from 'react';

import {auth , loginAnonyme, loginAdmin , logout } from '../services/firebase'

import { onAuthStateChanged } from 'firebase/auth';

import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); 
    
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async(firebaseUser) => {
            
            if (firebaseUser) {
                try{
                    //recupere le token de firebase : 
                    const token = await firebaseUser.getIdToken(); 
                    
                    // envoyer le token au backeend pour créer user : 

                    const res= await api.post('/auth/login', {}, {
                    headers : {Authorization: `Bearer ${token}`}
                    }
                    )
                    setUser({...res.data.user, 
                        token
                    })

                }catch(err){
                    console.error("Erreur lors de la connexion : ", err)
                    setUser(null)
                }
            }else{
                //connection annonyme : 
                await loginAnonyme()
            }
            setLoading(false)
            
    })
    return () => unsubscribe();
}, [])
// connextion admin : 

const connecterAdmin = async(email , password) => {
    try{
        const result = await loginAdmin(email, password)
        const token = await result.user.getIdToken()
        const res = await api.post('/auth/login', {}, {
            headers : {Authorization: `Bearer ${token}`}
        })

        setUser({...res.data.user, token})
        return res.data.user
    }catch(error){
        throw new Error('Email ou mot de passe incorrect ')
    }
}

//Decnnextion : 

const deconnecter = async() => {
    await logout()
    setUser(null)
    await  loginAnonyme()
}

const isAdmin = user?.role ==='admin'

return (<AuthContext.Provider value={{
    user,
    loading, 
    isAdmin,
    connecterAdmin,
    deconnecter}}>
    {!loading && children}
    </AuthContext.Provider>    
)
}


export const useAuth = () => useContext(AuthContext)


