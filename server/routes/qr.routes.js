const express = require('express'); 

const router = express.Router();

const QRCode = require('qrcode');

const verifyToken = require('../middlewares/verifyToken');

const isAdmin = require('../middlewares/isAdmin');


// generer un qr code pour une etapes : 

router.get('/etape/:etapeId', verifyToken, isAdmin, async (req, res) => {
    try{
        const {etapeId} = req.params;
        const {parcoursId} = req.query;

        // url que le qr va contenir : 

        const url = `${process.env.CLIENT_URL}/parcours/${parcoursId}/etape/${etapeId}`;

        // generer l qr code : 
        console.log(url);

        const Qr = await QRCode.toDataURL(url, {
            width : 300,
            margin : 2,
            color : {
                dark : "#000000",
                light : "#ffffff"
            }
        });

        res.status(200).json({qr : Qr , url});
    }catch(err){
        console.error(err);
        res.status(500).json({message : 'Erreur serveur'});
    }
}
);



router.get('/parcours/:parcoursId', verifyToken, isAdmin, async (req, res) => {
    try{
        const {parcoursId} = req.params;

        const url = `${process.env.FRONTEND_URL}/parcours/${parcoursId}`;

        const Qr = await QRCode.toDataURL(url, {
            width : 300,
            margin : 2,
            color : {
                dark : "#000000",
                light : "#ffffff"
            }
        });

        res.status(200).json({qr : Qr , url});
    }catch(err){
        console.error(err);
        res.status(500).json({message : 'Erreur serveur'});
    }
});


module.exports = router;

