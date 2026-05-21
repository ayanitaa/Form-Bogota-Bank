const mysql = require('mysql2');
const bcrypt = require('bcrypt');

const db = mysql.createConnection({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE
});

db.connect((error) => {
  if (error) {
    console.log(error);
  } else {
    console.log('MySQL Connected to database ...');
  }
});

// LOGIN
exports.login = async (req, res) => {
  const { email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render('index', {
      message: 'Las contraseñas no coinciden'
    });
  }

  db.query(
    'SELECT * FROM users WHERE email = ?',
    [email],
    async (error, results) => {
      if (error) {
        console.log(error);
        return res.render('index', {
          message: 'Error en la base de datos'
        });
      }

      if (results.length === 0) {
        return res.render('index', {
          message: 'El usuario no existe en la base de datos'
        });
      }

      const user = results[0];

      const passwordIsValid = await bcrypt.compare(password, user.password);  

      if (!passwordIsValid) {
        return res.render('index', {
          message: 'Usuario o contraseña incorrecta'
        });
      }

      req.session.user = {
        id: user.id,
        name: user.name,
        email: user.email
      };

      req.session.save((err) => {
        if (err) {
          console.error('Error saving session:', err);

          return res.render('index', {
            message: 'Error guardando la sesión'
          });
        }

        return res.render('login', {
          message: 'Bienvenido Señor:',
          data_user: req.session.user
        });
      });
    }
  );
};

// REGISTER
exports.register = async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.render('index', {
      messageRegister: 'Las contraseñas no coinciden',
      showRegister: true
    });
  }

  db.query(
    'SELECT email FROM users WHERE email = ?',
    [email],
    async (error, results) => {
      if (error) {
        console.log(error);
        return res.render('index', {
          messageRegister: 'Error en la base de datos',
          showRegister: true
        });
      }

      if (results.length > 0) {
        return res.render('index', {
          messageRegister: 'Ese correo ya está registrado',
          showRegister: true
        });
      }

      const hashedPassword = await bcrypt.hash(password, 8);

      db.query(
        'INSERT INTO users SET ?',
        {
          name: name,
          email: email,
          password: hashedPassword
        },
        (error) => {
          if (error) {
            console.log(error);

            return res.render('index', {
              messageRegister: 'Error registrando usuario',
              showRegister: true
            });
          }

          return res.render('index', {
            registerToast: true,
            toastName: name,
            toastEmail: email,
            showRegister: true
          });
        }
      );
    }
  );
};

// LOGOUT
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.status(500).send('Error logging out');
    }

    res.clearCookie('connect.sid');
    return res.redirect('/');
  });
};