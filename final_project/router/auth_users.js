const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => { //returns boolean
    //write code to check is the username is valid
}

// Check if the user with the given username and password exists
const authenticatedUser = (username, password) => {
    // Filter the users array for any user with the same username and password
    let validusers = users.filter((user) => {
        return (user.username === username && user.password === password);
    });
    // Return true if any valid user is found, otherwise false
    if (validusers.length > 0) {
        return true;
    } else {
        return false;
    }
}

//only registered users can login
regd_users.post("/login", (req, res) => {
    const username = req.body.username;
    const password = req.body.password;

    // Check if username or password is missing
    if (!username || !password) {
        return res.status(404).json({ message: "Error logging in" });
    }

    // Authenticate user
    if (authenticatedUser(username, password)) {
        // Generate JWT access token
        let accessToken = jwt.sign({
            data: password
        }, 'access', { expiresIn: 60 * 60 });

        // Store access token and username in session
        req.session.authorization = {
            accessToken, username
        }
        return res.status(200).send("User successfully logged in");
    } else {
        return res.status(208).json({ message: "Invalid Login. Check username and password" });
    }
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
    let isbn = req.params.isbn;
    let book = books[isbn];
    if (book) {
        let username = req.query.username;
        // try to find an existing review from the same user
        if (book.reviews[username]) {
            // review exists so we update it
            book.reviews[username] = req.query.review;
            return res.status(200).send("Existing user's review has been updated!");
        } else {
            // push a new review to the book for this user
            book.reviews[username] = req.query.review;
            return res.status(200).send("Book review has been appended to the review list!");
        }
    } else {
        return res.status(404).json({ message: "Book does not exist. Check ISBN and try submitting review again." });
    }
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
    let isbn = req.params.isbn;
    let book = books[isbn];
    if (book) {
        let username = req.query.username;
        if (book.reviews[username]) {
            delete book.reviews[username];
            return res.status(200).send("Book review has been removed for user!");
        } else {
            return res.status(404).send("Book review does not exist for user.");
        }
    } else {
        return res.status(404).json({ message: "Book does not exist. Check ISBN and try submitting review again." });
    }
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
