const express = require("express");
const mysql = require("mysql");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "sonu8307",
    database: "bookstore"
});

db.connect(err => {
    if (err) console.log("DB Error:", err);
    else console.log("MySQL Connected");
});

/* ================= BOOKS ================= */
app.get("/books", (req, res) => {
    db.query("SELECT * FROM books", (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).send("Database error");
        }
        res.json(result);
    });
});

/* ================= ADD TO CART ================= */
app.post("/cart", (req, res) => {
    const { book_id, user } = req.body;
    console.log("ADD TO CART - Book ID:", book_id, "User:", user);

    db.query(
        "SELECT * FROM cart WHERE book_id = ? AND user = ?",
        [book_id, user],
        (err, result) => {
            if (err) {
                console.log("SELECT ERROR:", err);
                return res.status(500).send("Database error");
            }

            if (result.length > 0) {
                // 👉 increase quantity
                console.log("Item exists, increasing quantity");
                db.query(
                    "UPDATE cart SET quantity = quantity + 1 WHERE book_id = ? AND user = ?",
                    [book_id, user],
                    (err) => {
                        if (err) {
                            console.log("UPDATE ERROR:", err);
                            return res.status(500).send("Database error");
                        }
                        console.log("Quantity increased successfully");
                        res.send("Updated");
                    }
                );
            } else {
                // 👉 new item
                console.log("New item, inserting into cart");
                db.query(
                    "INSERT INTO cart (book_id, user, quantity) VALUES (?, ?, 1)",
                    [book_id, user],
                    (err) => {
                        if (err) {
                            console.log("INSERT ERROR:", err);
                            return res.status(500).send("Database error");
                        }
                        console.log("Item added to cart successfully");
                        res.send("Added");
                    }
                );
            }

        }
    );
});

/* ================= GET CART ================= */
app.get("/cart", (req, res) => {
    const user = req.query.user || "guest";

    db.query(
        "SELECT books.*, cart.quantity FROM cart JOIN books ON cart.book_id = books.id WHERE cart.user=?",
        [user],
        (err, result) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Database error");
            }
            res.json(result);
        }
    );
});

/* ================= INCREASE ================= */
app.put("/cart/increase/:id", (req, res) => {
    db.query(
        "UPDATE cart SET quantity = quantity + 1 WHERE book_id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Database error");
            }
            res.send("Increased");
        }
    );
});

/* ================= DECREASE ================= */
app.put("/cart/decrease/:id", (req, res) => {
    db.query(
        "UPDATE cart SET quantity = quantity - 1 WHERE book_id = ? AND quantity > 1",
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Database error");
            }
            res.send("Decreased");
        }
    );
});

/* ================= REMOVE ================= */
app.delete("/cart/:id", (req, res) => {
    db.query(
        "DELETE FROM cart WHERE book_id = ?",
        [req.params.id],
        (err) => {
            if (err) {
                console.log(err);
                return res.status(500).send("Database error");
            }
            res.send("Removed");
        }
    );
});

/* ================= CHECKOUT ================= */
app.post("/checkout", (req, res) => {
    const user = req.body.user;

    // 1️⃣ Get cart items
    db.query(
        "SELECT * FROM cart WHERE user=?",
        [user],
        (err, cartItems) => {

            if (cartItems.length === 0) return res.send("Cart empty");

            // 2️⃣ Calculate total
            let total = 0;

            cartItems.forEach(item => {
                total += item.quantity * 500; // simple price (or join books later)
            });

            // 3️⃣ Insert order
            db.query(
                "INSERT INTO orders (user, total) VALUES (?, ?)",
                [user, total],
                (err, result) => {

                    let orderId = result.insertId;

                    // 4️⃣ Insert order items
                    cartItems.forEach(item => {
                        db.query(
                            "INSERT INTO order_items (order_id, book_id, quantity) VALUES (?, ?, ?)",
                            [orderId, item.book_id, item.quantity]
                        );
                    });

                    // 5️⃣ Clear cart
                    db.query("DELETE FROM cart WHERE user=?", [user]);

                    res.send("Order placed");
                }
            );
        }
    );
});
/* ================= SIGNUP ================= */
app.post("/signup", (req, res) => {
    const { username, email, phone, password } = req.body;

    db.query(
        "INSERT INTO users (username, email, phone, password) VALUES (?, ?, ?, ?)",
        [username, email, phone, password],
        (err) => {
            if (err) {
                res.json({ success: false });
            } else {
                res.json({ success: true });
            }
        }
    );
});

/* ================= LOGIN ================= */
app.post("/login", (req, res) => {
    const { username, password } = req.body;

    db.query(
        "SELECT * FROM users WHERE username=? AND password=?",
        [username, password],
        (err, result) => {
            if (result.length > 0) {
                res.json({ success: true });
            } else {
                res.json({ success: false });
            }
        }
    );
});
/* ================= SERVER ================= */
app.listen(3000, () => {
    console.log("🚀 Server running at http://localhost:3000");
});

app.get("/search", (req, res) => {
    const q = "%" + req.query.q + "%";

    db.query(
        "SELECT * FROM books WHERE title LIKE ? OR author LIKE ? OR category LIKE ?",
        [q, q, q],
        (err, result) => {
            res.json(result);
        }
    );
});
app.post("/update-cart", (req, res) => {
    const { book_id, user, change } = req.body;

    db.query(
        "UPDATE cart SET quantity = quantity + ? WHERE book_id=? AND user=?",
        [change, book_id, user],
        (err) => {
            if (err) {
                console.log(err);
                return res.send("Error");
            }

            // remove if quantity <= 0
            db.query(
                "DELETE FROM cart WHERE quantity <= 0 AND book_id=? AND user=?",
                [book_id, user]
            );

            res.send("Updated");
        }
    );
});