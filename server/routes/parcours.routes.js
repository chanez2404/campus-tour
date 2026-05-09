
const express = require('express'); 

const router = express.Router({mergeParams : true});

const verifyToken = require('../middlewares/verifyToken');

const isAdmin = require('../middlewares/isAdmin');

const {
    getAllParcours,
    getParcoursById,
    createParcours,
    updateParcours,
    deleteParcours
} = require('../controllers/parcours.controller');


// routes public : 

router.get('/', getAllParcours);
router.get('/:id', getParcoursById);

// routes admin :

router.post('/create-post', verifyToken, isAdmin, createParcours);

router.put('/update-post/:id', verifyToken, isAdmin, updateParcours);

router.delete('/delete-post/:id', verifyToken, isAdmin, deleteParcours);

module.exports = router;