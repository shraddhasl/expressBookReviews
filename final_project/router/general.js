
const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists"
        });
    }

    users.push({
        username: username,
        password: password
    });

    return res.status(201).json({
        message: "User successfully registered"
    });
});

// Get all available books
public_users.get('/', (req, res) => {
    return res.status(200).json(books);
});

// Get book details based on ISBN (book ID in supplied database)
public_users.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn]);
    }

    return res.status(404).json({
        message: "Book not found"
    });
});

// Get books based on author
public_users.get('/author/:author', (req, res) => {
    const author = req.params.author.toLowerCase();

    const result = Object.values(books).filter(book =>
        book.author.toLowerCase().includes(author)
    );

    return res.status(200).json(result);
});

// Get books based on title
public_users.get('/title/:title', (req, res) => {
    const title = req.params.title.toLowerCase();

    const result = Object.values(books).filter(book =>
        book.title.toLowerCase().includes(title)
    );

    return res.status(200).json(result);
});

// Get reviews for a particular book
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    }

    return res.status(404).json({
        message: "Book not found"
    });
});

// Axios base URL for asynchronous requests
const BASE_URL = "http://localhost:5000";

// Retrieve all books using async/await and Axios
public_users.get('/asyncbooks', async (req, res) => {
    try {
        const response = await axios.get(`${BASE_URL}/`);
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve books"
        });
    }
});

// Search by ISBN using async/await and Axios
public_users.get('/asyncisbn/:isbn', async (req, res) => {
    try {
        const response = await axios.get(
            `${BASE_URL}/isbn/${encodeURIComponent(req.params.isbn)}`
        );
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(error.response?.status || 500).json({
            message: error.response?.data?.message || "Unable to retrieve book"
        });
    }
});

// Search by author using Promise and Axios
public_users.get('/asyncauthor/:author', (req, res) => {
    axios.get(
        `${BASE_URL}/author/${encodeURIComponent(req.params.author)}`
    )
    .then(response => {
        return res.status(200).json(response.data);
    })
    .catch(error => {
        return res.status(error.response?.status || 500).json({
            message: "Unable to retrieve books by author"
        });
    });
});

// Search by title using async/await and Axios
public_users.get('/asynctitle/:title', async (req, res) => {
    try {
        const response = await axios.get(
            `${BASE_URL}/title/${encodeURIComponent(req.params.title)}`
        );
        return res.status(200).json(response.data);
    } catch (error) {
        return res.status(error.response?.status || 500).json({
            message: "Unable to retrieve books by title"
        });
    }
});

module.exports.general = public_users;
