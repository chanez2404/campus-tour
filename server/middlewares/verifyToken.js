const admin = require('../config/firebase-admin'); 
const User = require('../models/User.model'); 

const verifyToken = async (req, res, next) => {
    try{
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({message : 'Token manquant'})
        }

        const token = authHeader.split(' ')[1];
        const decoded = await admin.auth().verifyIdToken(token);

        let user = await User.findOne({ uid: decoded.uid });

        if(!User){
            user = await User.create({
                uid: decoded.uid,
                email: decoded.email,
                nom: decoded.name || 'Visiteur',
                role: 'anonymous',
                isAnonymous: decoded.firebase.sign_in_provider === 'anonymous'
             })
            }
            req.user = user
            next()
            
        }catch(error){
            return res.status(401).json({message : 'Token invalide'})
        }
    }


module.exports = verifyToken