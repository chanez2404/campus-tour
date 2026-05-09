const express = require("express");
const router = express.Router({mergeParams : true});
const verifyToken = require("../middlewares/verifyToken"); 
const { longinOrRegister, getProfile } = require("../controllers/auth.controller");

//login ou register automatique via faire babese token ; 


router.post("/login", longinOrRegister)

// récupéere son profil : connecté : 

router.get("/profile", verifyToken, getProfile);


module.exports = router;