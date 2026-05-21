const express = require('express');

const router = express.Router();

// LOGIN
router.get('/', (req, res) => {
  res.render('index');
});

// VENTANA BIENVENIDA
router.get('/login', (req, res) => {
  res.render('login');
});

module.exports = router;