let books = [];
let filteredBooks = [];

// Cache DOM elements
const bookForm = document.getElementById("bookForm");
const bookIdInput = document.getElementById("bookId");
const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const clearBtn = document.getElementById("clearBtn");
const booksTableBody = document.getElementById("booksTable");
const totalBooksEl = document.getElementById("totalBooks");
const issuedBooksEl = document.getElementById("issuedBooks");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const searchCount = document.getElementById("searchCount");
const clearSearchBtn = document.getElementById("clearSearch");
const resultsBadge = document.getElementById("resultsBadge");
const floatingSearchBar = document.querySelector(".floating-search-bar");

// Event Listeners
bookForm.addEventListener("submit", handleFormSubmit);
clearBtn.addEventListener("click", clearForm);
searchInput.addEventListener("input", handleSearch);
clearSearchBtn.addEventListener("click", clearSearch);

// Form Submission Handler
function handleFormSubmit(e) {
    e.preventDefault();

    const id = parseInt(bookIdInput.value, 10);
    const title = titleInput.value.trim();
    const author = authorInput.value.trim();

    if (!id || !title || !author) {
        showNotification("Please fill all fields.", "warning");
        return;
    }

    const existingIndex = books.findIndex(b => b.id === id);

    if (existingIndex >= 0) {
        // Update existing book
        books[existingIndex].title = title;
        books[existingIndex].author = author;
        showNotification("Book updated successfully! 📚", "success");
    } else {
        // Add new book
        books.push({
            id,
            title,
            author,
            issued: false
        });
        showNotification("Book added successfully! ✨", "success");
    }

    // Re-run search after add/update to maintain filtered state
    handleSearch();
    clearForm();
}

// Clear Form
function clearForm() {
    bookIdInput.value = "";
    titleInput.value = "";
    authorInput.value = "";
    bookIdInput.focus();
}

// Search Handler
function handleSearch() {
    const query = searchInput.value.toLowerCase().trim();
    
    if (query === "") {
        filteredBooks = [...books];
        updateSearchUI(books.length, false);
        renderTable();
        return;
    }

    // Filter books by ID, title, or author
    filteredBooks = books.filter(book => 
        book.id.toString().includes(query) ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query)
    );

    updateSearchUI(filteredBooks.length, true);
    renderTable();
}

// Clear Search
function clearSearch() {
    searchInput.value = "";
    filteredBooks = [...books];
    updateSearchUI(books.length, false);
    renderTable();
}

// Update Search UI
function updateSearchUI(count, isSearching) {
    if (isSearching) {
        floatingSearchBar.classList.add('search-active');
        searchCount.textContent = `${count} matches found`;
        resultsBadge.textContent = `${count}`;
        resultsBadge.className = "badge bg-warning text-dark ms-2";
    } else {
        floatingSearchBar.classList.remove('search-active');
        searchCount.textContent = "All books visible";
        resultsBadge.textContent = "All";
        resultsBadge.className = "badge bg-light text-dark ms-2";
    }
}

// Render Table
function renderTable() {
    booksTableBody.innerHTML = "";
    
    // Determine which books to display
    const displayBooks = (filteredBooks.length > 0 && searchInput.value.trim() !== "") 
        ? filteredBooks 
        : books;

    if (displayBooks.length === 0) {
        emptyState.classList.add("show");
        emptyState.innerHTML = `
            <i class="fas fa-search" style="font-size: 4rem; opacity: 0.5; color: #667eea;"></i>
            <h5 class="mt-3">No books found</h5>
            <p class="text-muted">Try searching by ID, title, or author</p>
        `;
    } else {
        emptyState.classList.remove("show");
    }

    displayBooks.forEach(book => {
        const tr = document.createElement("tr");
        
        // Check if this is a search result (for highlighting)
        const isSearchResult = filteredBooks.length > 0 && 
                              searchInput.value.trim() !== "" && 
                              filteredBooks.some(fb => fb.id === book.id);

        if (isSearchResult) {
            tr.classList.add("search-row");
        }

        const statusClass = book.issued ? 'badge-issued' : 'badge-available';
        const statusIcon = book.issued ? 'hand-holding-book' : 'check-circle';
        const statusText = book.issued ? 'Issued' : 'Available';

        tr.innerHTML = `
            <td>
                <strong class="text-primary">#${book.id}</strong>
            </td>
            <td class="${isSearchResult ? 'search-highlight' : ''}">
                ${book.title}
            </td>
            <td class="${isSearchResult ? 'search-highlight' : ''}">
                ${book.author}
            </td>
            <td>
                <span class="badge ${statusClass}">
                    <i class="fas fa-${statusIcon} me-1"></i>
                    ${statusText}
                </span>
            </td>
            <td>
                <div class="btn-group btn-group-sm" role="group">
                    <button onclick="editBook(${book.id})" 
                            class="btn btn-outline-primary btn-edit" 
                            title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="deleteBook(${book.id})" 
                            class="btn btn-outline-danger btn-delete" 
                            title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                    <button onclick="toggleIssue(${book.id})" 
                            class="btn ${book.issued ? 'btn-outline-warning' : 'btn-outline-success'} btn-issue" 
                            title="${book.issued ? 'Return' : 'Issue'}">
                        <i class="fas fa-${book.issued ? 'undo' : 'check'}"></i>
                    </button>
                </div>
            </td>
        `;

        booksTableBody.appendChild(tr);
    });

    updateStats();
}

// Update Statistics
function updateStats() {
    totalBooksEl.textContent = books.length;
    issuedBooksEl.textContent = books.filter(b => b.issued).length;
}

// Edit Book
window.editBook = function(id) {
    const book = books.find(b => b.id === id);
    if (!book) {
        showNotification("Book not found!", "danger");
        return;
    }

    // Load book data into form
    bookIdInput.value = book.id;
    titleInput.value = book.title;
    authorInput.value = book.author;
    
    // Scroll to form and focus
    bookIdInput.scrollIntoView({ behavior: 'smooth' });
    titleInput.focus();
    
    showNotification("Edit mode activated! ✏️", "info");
};

// Delete Book
window.deleteBook = function(id) {
    if (!confirm(`Delete book #${id}? This action cannot be undone.`)) {
        return;
    }

    const bookIndex = books.findIndex(b => b.id === id);
    if (bookIndex === -1) {
        showNotification("Book not found!", "danger");
        return;
    }

    const deletedBook = books[bookIndex];
    books.splice(bookIndex, 1);
    
    // Update filteredBooks if needed
    const filteredIndex = filteredBooks.findIndex(b => b.id === id);
    if (filteredIndex !== -1) {
        filteredBooks.splice(filteredIndex, 1);
    }

    renderTable();
    showNotification(`"${deletedBook.title}" deleted successfully! 🗑️`, "danger");
};

// Toggle Issue/Return
window.toggleIssue = function(id) {
    const book = books.find(b => b.id === id);
    if (!book) {
        showNotification("Book not found!", "danger");
        return;
    }
    
    book.issued = !book.issued;
    renderTable();
    
    const action = book.issued ? "issued" : "returned";
    const emoji = book.issued ? "📖" : "✅";
    showNotification(`Book ${action} successfully! ${emoji}`, 
                    book.issued ? "warning" : "success");
};

// Notification System
function showNotification(message, type = "info") {
    // Remove existing notifications
    document.querySelectorAll(".custom-notification").forEach(n => n.remove());

    const alertDiv = document.createElement("div");
    alertDiv.className = `alert alert-${type} custom-notification alert-dismissible fade show position-fixed`;
    
    const icons = {
        success: "check-circle",
        danger: "exclamation-circle", 
        warning: "exclamation-triangle",
        info: "info-circle"
    };
    
    alertDiv.style.cssText = `
        top: 20px; right: 20px; z-index: 9999; 
        min-width: 320px; max-width: 400px;
        border-radius: 12px; border: none;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        backdrop-filter: blur(10px);
    `;
    
    alertDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${icons[type]} me-3" style="font-size: 1.2rem;"></i>
            <div>${message}</div>
            <button type="button" class="btn-close ms-auto" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    document.body.appendChild(alertDiv);

    // Auto remove after 4 seconds
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.classList.add("fade-out");
            setTimeout(() => alertDiv.remove(), 300);
        }
    }, 4000);
}

// Initialize App
function initApp() {
    // Add sample books for testing
    books = [
        { id: 1, title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", issued: false },
        { id: 2, title: "Clean Code", author: "Robert C. Martin", issued: true },
        { id: 3, title: "The Pragmatic Programmer", author: "Andrew Hunt", issued: false },
        { id: 4, title: "JavaScript: The Good Parts", author: "Douglas Crockford", issued: false }
    ];
    
    renderTable();
    showNotification("Welcome to LibraryHub! Added sample books for testing. 🎉", "success");
}

// Start the app
initApp();
