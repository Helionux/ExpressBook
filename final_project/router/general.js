const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Check if a user with the given username already exists
const doesExist = (username) => {
    // Filter the users array for any user with the same username
    let userswithsamename = users.filter((user) => {
        return user.username === username;
    });
    // Return true if any user with the same username is found, otherwise false
    if (userswithsamename.length > 0) {
        return true;
    } else {
        return false;
    }
}

// Register a new user
public_users.post("/register", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if both username and password are provided
    if (username && password) {
        // Check if the user does not already exist
        if (!doesExist(username)) {
            // Add the new user to the users array
            users.push({ "username": username, "password": password });
            return res.status(200).json({ message: "User successfully registered. Now you can login" });
        } else {
            return res.status(404).json({ message: "User already exists!" });
        }
    } else if (username) {
        return res.status(404).json({ message: "Unable to register user: password not provided" });
    } else if (password) {
        return res.status(404).json({ message: "Unable to register user: username not provided" });
    }
});

function getBooksAsync() {
    return new Promise((resolve) => {
        setTimeout(() => resolve(books), 100);
    });
}

// Get the book list available in the shop
public_users.get('/', async (req, res) => {
    try {
        const data = await getBooksAsync();
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch books! Please try again." });
    }
});

async function getBookByIsbn(isbn) {
    if (!books[isbn]) {
        throw new Error("Book not found");
    }
    return books[isbn];
}

// Get book details based on ISBN
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        res.json(await getBookByIsbn(req.params.isbn));
    } catch (err) {
        res.status(404).json({ error: err.message });
    }
});

async function getBooksByAuthor(author) {
    let matchingBooks = [];
    for (const book of Object.values(books)) {
        if (book.author === author) {
            matchingBooks.push(book);
        }
    }

    return matchingBooks;
}

// Get book details based on author
public_users.get('/author/:author', async (req, res) => {
    let author = req.params.author;
    let results = await getBooksByAuthor(author);

    if (results.length === 0) {
        return res.status(404).json({ message: "No books found for this author" });
    }

    res.json(results);
});

async function getBooksByTitle(title) {
    let matchingBooks = [];
    for (const book of Object.values(books)) {
        if (book.title === title) {
            matchingBooks.push(book);
        }
    }

    return matchingBooks;
}

// Get all books based on title
public_users.get('/title/:title', async (req, res) => {
    let title = req.params.title;
    let results = await getBooksByTitle(title);

    if (results.length === 0) {
        return res.status(404).json({ message: "No books found for this title" });
    }

    res.json(results);
});

//  Get book review
public_users.get('/review/:isbn', function (req, res) {
    let isbn = req.params.isbn;
    let book = books[isbn];
    res.send(book.reviews);
});

module.exports.general = public_users;
