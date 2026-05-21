const express = require('express');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session');

const app = express();

// CONFIG ENV
dotenv.config({ path: './.env' });

// CARPETA PUBLIC
const publicDirectory = path.join(__dirname, './public');

// MIDDLEWARES
app.use(express.static(publicDirectory));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// TEMPLATE ENGINE
app.set('view engine', 'hbs');

// SESSION
app.use(
  session({
    secret: process.env.SECRET_SESSION,
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: false,
      maxAge: 60 * 60 * 1000,
      httpOnly: false
    }
  })
);

// ROUTES
app.use('/', require('./routes/pages'));
app.use('/auth', require('./routes/auth'));

// SERVER
app.listen(5000, () => {
  console.log('Servidor Iniciado en el puerto 5000');
});