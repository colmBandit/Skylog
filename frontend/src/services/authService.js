import axios from 'axios';

const API_URL = 'http://localhost:5000/api/auth/';

const register = (firstName, lastName, username, password, email) => {
  return axios.post(API_URL + 'register', {
    firstName,
    lastName,
    username,
    password,
    email
  });
};

const login = (username, password) => {
  return axios
    .post(API_URL + 'login', {
      username,
      password,
    })
    .then((response) => {
      if (response.data.token) {
        localStorage.setItem('user', JSON.stringify(response.data));
      }
      return response.data;
    });
};

const authService = {
  register,
  login,
};

export default authService;
