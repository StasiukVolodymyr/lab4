const booksContainer = document.getElementById("booksContainer");
const bookSearchInput = document.getElementById("bookSearchInput");
const showAllBooksBtn = document.getElementById("showAllBooksBtn");
const booksEmptyMessage = document.getElementById("booksEmptyMessage");

let books = [];

async function loadBooks() {
    try {
        const response = await fetch("/api/books");
        books = await response.json();

        renderBooks(books);
    } catch (error) {
        booksContainer.innerHTML = "<p>Не вдалося завантажити список книг.</p>";
    }
}

function renderBooks(bookList) {
    booksContainer.innerHTML = "";

    if (bookList.length === 0) {
        booksEmptyMessage.style.display = "block";
        return;
    }

    booksEmptyMessage.style.display = "none";

    bookList.forEach((book) => {
        const bookCard = document.createElement("article");
        bookCard.className = "book-card";

        const statusClass = book.available ? "available" : "unavailable";
        const statusText = book.available ? "Доступна" : "Недоступна";

        bookCard.innerHTML = `
            <h3>${book.title}</h3>
            <p><strong>Автор:</strong> ${book.author}</p>
            <p><strong>Жанр:</strong> ${book.genre}</p>
            <p><strong>Рік:</strong> ${book.year}</p>
            <p class="${statusClass}">
                <strong>Статус:</strong> ${statusText}
            </p>
        `;

        booksContainer.appendChild(bookCard);
    });
}

function searchBooks() {
    const searchText = bookSearchInput.value.toLowerCase().trim();

    const filteredBooks = books.filter((book) => {
        return (
            book.title.toLowerCase().includes(searchText) ||
            book.author.toLowerCase().includes(searchText) ||
            book.genre.toLowerCase().includes(searchText)
        );
    });

    renderBooks(filteredBooks);
}

bookSearchInput.addEventListener("input", searchBooks);

showAllBooksBtn.addEventListener("click", () => {
    bookSearchInput.value = "";
    renderBooks(books);
});

loadBooks();