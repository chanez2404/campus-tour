const admin = require("../config/firebase-admin"); 
const User = require("../models/User.model");


// connextion via firebase : 


const longinOrRegister = async (req, res) => {
    try{
        const authHeader = req.headers.authorization;

        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({message : "Unauthorized"})
        }

        const token = authHeader.split(' ')[1];
        const decoded = await admin.auth().verifyIdToken(token);

        //chercher si l'utilisateur existe dans la database : 

        let user = await User.findOne({uid : decoded.uid});
        if(!user){
            user = new User({
                uid : decoded.uid,
                email : decoded.email || null,
                name : decoded.name || 'Visiteur', 
                isAnonymous : decoded.firebase.sign_in_provider === 'anonymous', 
                role : 'anonymous'
            })
            await user.save();
        }
        res.status(200).json({message : "Login successful",
             user : {uid : user.uid,
                email : user.email,
                nom : user.nom,
                role : user.role, 
                isAnonymous : user.isAnonymous
              }})

    }catch(error){
        console.error("Login error : ", error);
        res.status(500).json({message : "Server error"})
    }
}



const getProfile = async (req, res) => {
  try {
    res.status(200).json({
      user: {
        uid: req.user.uid,
        email: req.user.email,
        nom: req.user.nom,
        role: req.user.role,
        isAnonymous: req.user.isAnonymous
      }
    })
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message })
  }
}



module.exports = { getProfile, longinOrRegister }

