const db = require('./db');

// Check if books table exists and has data
db.query(`
    SELECT COUNT(*) as count FROM books
`, (err, result) => {
    if (err) {
        console.log("Books table error:", err.message);
    } else {
        console.log("Books count:", result[0].count);
    }
    
    // Check cart table
    db.query(`
        SELECT COUNT(*) as count FROM cart
    `, (err, result) => {
        if (err) {
            console.log("Cart table error:", err.message);
        } else {
            console.log("Cart count:", result[0].count);
        }
        process.exit();
    });
});
