const express = require('express'); 

const router = express.Router({mergeParams : true});

const verifyToken = require('../middlewares/verifyToken');

const isAdmin = require('../middlewares/isAdmin');

const {
    getQuizParcours,
    createQuiz,
    updateQuiz, 
    deleteQuiz, 
    addQuestion,
    deleteQuestion
} = require("../controllers/quiz.controller")


// routes public : 


router.get('/', getQuizParcours);


//routes admin : 

router.post('/', verifyToken, isAdmin, createQuiz);

router.put('/', verifyToken, isAdmin, updateQuiz);

router.delete('/', verifyToken, isAdmin, deleteQuiz);

router.post('/questions', verifyToken, isAdmin, addQuestion);

router.delete('/questions/:questionId', verifyToken, isAdmin, deleteQuestion);


module.exports = router;