/* =========================
   👤 USER (HEADER)
========================= */
let user = localStorage.getItem("user");

if (user && document.getElementById("username")) {
    document.getElementById("username").innerText = "Hello, " + user;
}

/* =========================
   📚 LOAD BOOKS
========================= */
let allBooks = [];

if (document.getElementById("books")) {
    fetch("/books")
    .then(res => {
        if (!res.ok) throw new Error("Failed to load books");
        return res.json();
    })
    .then(data => {
        allBooks = data;
        displayBooks(data);
    })
    .catch(err => {
        console.error("Error loading books:", err);
        document.getElementById("books").innerHTML = "<p>Error loading books. Check console.</p>";
    });
}

/* =========================
   📚 DISPLAY BOOKS
========================= */
function displayBooks(data) {
    let output = "";

    data.forEach(book => {
        output += `
            <div class="book-card">
                <img src="${book.image}">
                <h3>${book.title}</h3>
                <p>${book.author}</p>
                <h4>₹${book.price}</h4>

                <button onclick="viewBook(${book.id})">View</button>
                <button onclick="addToCart(${book.id})">Add</button>
            </div>
        `;
    });

    document.getElementById("books").innerHTML = output;
}

/* =========================
   🔍 FILTER
========================= */
function applyFilters() {
    let query = document.getElementById("search")?.value.toLowerCase() || "";
    let category = document.getElementById("category")?.value || "all";
    let sort = document.getElementById("sort")?.value || "";

    let filtered = [...allBooks];

    if (query) {
        filtered = filtered.filter(book =>
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query)
        );
    }

    if (category !== "all") {
        filtered = filtered.filter(book => book.category === category);
    }

    if (sort === "low") {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
        filtered.sort((a, b) => b.price - a.price);
    }

    displayBooks(filtered);
}

/* =========================
   📦 PRODUCT PAGE
========================= */
function viewBook(id) {
    window.location.href = "product.html?id=" + id;
}

if (document.getElementById("product")) {
    let params = new URLSearchParams(window.location.search);
    let id = params.get("id");

    fetch("/books")
    .then(res => res.json())
    .then(data => {
        let book = data.find(b => b.id == id);

        document.getElementById("product").innerHTML = `
            <div class="book-card">
                <img src="${book.image}">
                <h2>${book.title}</h2>
                <p>${book.author}</p>
                <h3>₹${book.price}</h3>
                <button onclick="addToCart(${book.id})">Add to Cart</button>
            </div>
        `;
    });
}

/* =========================
   🛒 ADD TO CART
========================= */
function addToCart(id) {
    let user = localStorage.getItem("user") || "guest";
    console.log("Adding book ID", id, "to cart for user:", user);

    fetch("/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ book_id: id, user: user })
    })
    .then(res => {
        console.log("Response status:", res.status, res.statusText);
        if (!res.ok) {
            throw new Error("Failed to add to cart: " + res.statusText);
        }
        return res.text();
    })
    .then(data => {
        console.log("Server response:", data);
        alert("✅ Added to cart!");
        loadCartBadge();
    })
    .catch(err => {
        console.error("Error:", err);
        alert("❌ Failed to add to cart. Check console for details.");
    });
}

/* =========================
   🛒 LOAD CART
========================= */
function loadCart() {
    let user = localStorage.getItem("user") || "guest";
    console.log("Loading cart for user:", user);

    fetch("/cart?user=" + user)
    .then(res => {
        if (!res.ok) throw new Error("Failed to load cart");
        return res.json();
    })
    .then(data => {
        console.log("Cart data:", data);
        let output = "";
        let total = 0;

        if (data.length === 0) {
            output = "<h2>Your cart is empty 🛒</h2>";
        } else {
            data.forEach(item => {
                total += item.price * item.quantity;

                output += `
                    <div class="cart-item">
                        <h3>${item.title}</h3>
                        <p>₹${item.price}</p>

                        <div class="qty-box">
                            <button onclick="updateQty(${item.id}, -1)">➖</button>
                            <span>${item.quantity}</span>
                            <button onclick="updateQty(${item.id}, 1)">➕</button>
                        </div>
                    </div>
                `;
            });
        }

        document.getElementById("cart").innerHTML = output;
        document.getElementById("total").innerText = "Total: ₹" + total;
    })
    .catch(err => {
        console.error("Error loading cart:", err);
        document.getElementById("cart").innerHTML = "<p>Error loading cart. Check console.</p>";
    });
}

if (document.getElementById("cart")) {
    loadCart();
}

/* =========================
   🔄 UPDATE QTY
========================= */
function updateQty(bookId, change) {
    let user = localStorage.getItem("user") || "guest";

    fetch("/update-cart", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            book_id: bookId,
            user: user,
            change: change
        })
    })
    .then(() => loadCart());
}

/* =========================
   🛒 CART BADGE
========================= */
function loadCartBadge() {
    let user = localStorage.getItem("user") || "guest";

    fetch("/cart?user=" + user)
    .then(res => {
        if (!res.ok) throw new Error("Failed to load cart badge");
        return res.json();
    })
    .then(data => {
        if (document.getElementById("count")) {
            document.getElementById("count").innerText = data.length;
        }
    })
    .catch(err => {
        console.error("Error loading cart badge:", err);
        if (document.getElementById("count")) {
            document.getElementById("count").innerText = "0";
        }
    });
}

loadCartBadge();

/* =========================
   💳 CHECKOUT
========================= */
function checkout() {
    if (!localStorage.getItem("user")) {
        alert("Please login first!");
        window.location.href = "login.html";
        return;
    }

    window.location.href = "payment.html";
}

/* =========================
   🔐 LOGIN / SIGNUP
========================= */
function signup() {
    fetch("/signup", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: document.getElementById("user").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            password: document.getElementById("pass").value
        })
    })
    .then(res => res.json())
    .then(data => {
        alert(data.success ? "Signup successful!" : "Signup failed!");
    });
}

function login() {
    fetch("/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            username: document.getElementById("user").value,
            password: document.getElementById("pass").value
        })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem("user", document.getElementById("user").value);
            alert("Login successful!");
            window.location.href = "index.html";
        } else {
            alert("Invalid username or password");
        }
    });
}

/* =========================
   🚪 LOGOUT
========================= */
function logout() {
    localStorage.removeItem("user");
    window.location.reload();
}

/* =========================
   📦 ORDER SUMMARY
========================= */
function loadSummary() {
    let user = localStorage.getItem("user") || "guest";

    fetch("/cart?user=" + user)
    .then(res => res.json())
    .then(data => {
        let output = "<h3>Order Summary 📦</h3>";
        let total = 0;

        data.forEach(item => {
            total += item.price * item.quantity;

            output += `
                <div>
                    ${item.title} × ${item.quantity} = ₹${item.price * item.quantity}
                </div>
            `;
        });

        output += `<h2>Total: ₹${total}</h2>`;

        if (document.getElementById("summary")) {
            document.getElementById("summary").innerHTML = output;
        }
    });
}

if (document.getElementById("summary")) {
    loadSummary();
}

/* =========================
   🔐 OTP PAYMENT
========================= */
let generatedOTP = "";

function payNow() {
    let otpInput = document.getElementById("otp").value;

    if (!generatedOTP) {
        generatedOTP = Math.floor(1000 + Math.random() * 9000);
        alert("Your OTP is: " + generatedOTP);
        return;
    }

    if (otpInput != generatedOTP) {
        alert("Invalid OTP");
        return;
    }

    let user = localStorage.getItem("user");

    fetch("/checkout", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ user: user })
    })
    .then(() => {
        alert("Payment Successful 🎉");
        window.location.href = "success.html";
    });
}