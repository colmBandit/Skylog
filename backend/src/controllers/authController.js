const User = require('../models/User');
const passport = require('passport');

exports.register = async (req, res) => {
  const { firstName, lastName, username, password, email } = req.body;
  try {
    // Check if the email or username already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = new User({
      firstName,
      lastName,
      username,
      password,
      email
    });

    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = (req, res, next) => {
  console.log('Login Request Body:', req.body); // Log the request body
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    req.logIn(user, err => {
      if (err) return next(err);
      res.json({ message: 'Logged in successfully', user });
    });
  })(req, res, next);
};

exports.logout = (req, res) => {
  req.logout(err => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ message: 'Logged out successfully' });
  });
};
