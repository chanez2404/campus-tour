
const express = require("express");
const router = express.Router({mergeParams : true}); 

const verifyToken = require("../middlewares/verifyToken");

const isAdmin = require("../middlewares/isAdmin")

const {
    addEtape, 
    updateEtape, 
    deleteEtape, 
    reorderEtapes
} = require("../controllers/etapes.controller")

// routes : 


router.post("/", verifyToken, isAdmin, addEtape); 

router.put("/reorder", verifyToken, isAdmin, reorderEtapes)

router.put("/:etapeId", verifyToken, isAdmin, updateEtape)

router.delete("/:etapeId", verifyToken, isAdmin, deleteEtape)


module.exports = router;