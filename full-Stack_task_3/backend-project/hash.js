const bcrypt = require('bcryptjs');

const password = 'Admin123!'; // Easy password

bcrypt.hash(password, 10, (err, hash) => {
  if (err) throw err;
  console.log('Hashed password:', hash);
});