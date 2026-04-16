const db = require('./db');

db.query(`
    CREATE TABLE IF NOT EXISTS cart (
        id INT AUTO_INCREMENT PRIMARY KEY,
        book_id INT,
        user VARCHAR(255),
        quantity INT DEFAULT 1,
        FOREIGN KEY (book_id) REFERENCES books(id)
    )
`, (err) => {
    if (err) throw err;
    console.log('Cart table created or already exists');
    process.exit();
});