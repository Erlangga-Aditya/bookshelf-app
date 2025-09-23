//Variabel Global
const books = [];
const STORAGE_KEY = "BOOKSHELF_APPS";
const RENDER_EVENT = "render-book";
const SAVED_EVENT = "saved-book";

//Cek localStorage
function isStorageExist() {
    if (typeof Storage === undefined) {
        alert("Browser tidak mendukung local storage");
        return false;
    }
    return true;
}

//Generate ID & Buku Baru
function generateId() {
    return +new Date();
}

function generateBookObject(id, title, author, year, isComplete) {
    return { id, title, author, year, isComplete };
}

//Simpan & Load dari localStorage
function saveData() {
    if (isStorageExist()) {
        const parsed = JSON.stringify(books);
        localStorage.setItem(STORAGE_KEY, parsed);
        document.dispatchEvent(new Event(SAVED_EVENT));
    }
}

function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (serializedData) {
        const data = JSON.parse(serializedData);
        for (const book of data) {
            books.push(book);
        }
    }
    document.dispatchEvent(new Event(RENDER_EVENT));
}

//Cari Buku
function findBook(bookId) {
    return books.find((book) => book.id === bookId) || null;
}

function findBookIndex(bookId) {
    return books.findIndex((book) => book.id === bookId);
}

//Render Buku
function makeBook(bookObject) {
    const { id, title, author, year, isComplete } = bookObject;

    const textTitle = document.createElement("h3");
    textTitle.innerText = title;
    textTitle.setAttribute("data-testid", "bookItemTitle");

    const textAuthor = document.createElement("p");
    textAuthor.innerText = "Penulis: " + author;
    textAuthor.setAttribute("data-testid", "bookItemAuthor");

    const textYear = document.createElement("p");
    textYear.innerText = "Tahun: " + year;
    textYear.setAttribute("data-testid", "bookItemYear");

    const textContainer = document.createElement("div");
    textContainer.classList.add("inner");
    textContainer.append(textTitle, textAuthor, textYear);

    const container = document.createElement("div");
    container.classList.add("item", "shadow");
    container.setAttribute("data-bookid", id);
    container.setAttribute("data-testid", "bookItem");
    container.append(textContainer);

    // Tombol Pindah Rak
    const completeButton = document.createElement("button");
    completeButton.setAttribute("data-testid", "bookItemIsCompleteButton");
    completeButton.innerText = isComplete
        ? "Belum selesai dibaca"
        : "Selesai dibaca";
    completeButton.addEventListener("click", function () {
        toggleBookStatus(id);
    });

    // Tombol Edit
    const editButton = document.createElement("button");
    editButton.setAttribute("data-testid", "bookItemEditButton");
    editButton.innerText = "Edit buku";
    editButton.addEventListener("click", function () {
        openEditModal(bookObject);
    });

    // Tombol Hapus
    const deleteButton = document.createElement("button");
    deleteButton.setAttribute("data-testid", "bookItemDeleteButton");
    deleteButton.innerText = "Hapus buku";
    deleteButton.addEventListener("click", function () {
        removeBook(id);
    });

    const actionContainer = document.createElement("div");
    actionContainer.classList.add("action", "book-actions");
    actionContainer.append(completeButton, editButton, deleteButton);

    container.append(actionContainer);

    return container;
}

//Tambah Buku
function addBook() {
    const title = document.getElementById("bookFormTitle").value;
    const author = document.getElementById("bookFormAuthor").value;
    const year = Number(document.getElementById("bookFormYear").value);
    const isComplete = document.getElementById("bookFormIsComplete").checked;

    const generatedID = generateId();
    const bookObject = generateBookObject(
        generatedID,
        title,
        author,
        year,
        isComplete
    );
    books.push(bookObject);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

//fungsi Hapus Buku
function removeBook(bookId) {
    const bookTarget = findBookIndex(bookId);
    if (bookTarget === -1) return;
    books.splice(bookTarget, 1);

    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

//Pindah Rak 
function toggleBookStatus(bookId) {
    const bookTarget = findBook(bookId);
    if (!bookTarget) return;

    bookTarget.isComplete = !bookTarget.isComplete;
    document.dispatchEvent(new Event(RENDER_EVENT));
    saveData();
}

//Update Teks Tombol Submit biar dinamis
function updateSubmitButtonText() {
    const checkbox = document.getElementById("bookFormIsComplete");
    const submitButton = document.getElementById("bookFormSubmit");
    const span = submitButton.querySelector("span");

    if (checkbox.checked) {
        span.innerText = "Selesai dibaca";
    } else {
        span.innerText = "Belum selesai dibaca";
    }
}

//Modal Edit Buku
const editModal = document.getElementById("editModal");
const closeModalBtn = document.querySelector(".close");
let editBookId = null;

function openEditModal(bookObject) {
    editBookId = bookObject.id;
    document.getElementById("editTitle").value = bookObject.title;
    document.getElementById("editAuthor").value = bookObject.author;
    document.getElementById("editYear").value = bookObject.year;
    editModal.style.display = "block";
}

function closeEditModal() {
    editModal.style.display = "none";
}

closeModalBtn.addEventListener("click", closeEditModal);
window.addEventListener("click", function (event) {
    if (event.target == editModal) {
        closeEditModal();
    }
});

document
    .getElementById("editBookForm")
    .addEventListener("submit", function (e) {
        e.preventDefault();
        const title = document.getElementById("editTitle").value;
        const author = document.getElementById("editAuthor").value;
        const year = Number(document.getElementById("editYear").value);

        const bookTarget = findBook(editBookId);
        if (bookTarget) {
            bookTarget.title = title;
            bookTarget.author = author;
            bookTarget.year = year;

            document.dispatchEvent(new Event(RENDER_EVENT));
            saveData();
        }
        closeEditModal();
    });

//Event Listener Utamanya
document.addEventListener("DOMContentLoaded", function () {
    const submitForm = document.getElementById("bookForm");
    submitForm.addEventListener("submit", function (event) {
        event.preventDefault();
        addBook();
        submitForm.reset();
        updateSubmitButtonText(); // Reset text setelah submit
    });

    // Event listener untuk update teks tombol submit
    const isCompleteCheckbox = document.getElementById("bookFormIsComplete");
    isCompleteCheckbox.addEventListener("change", updateSubmitButtonText);

    const searchForm = document.getElementById("searchBook");
    searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const searchTitle = document
            .getElementById("searchBookTitle")
            .value.toLowerCase();

        const incompleteBookList = document.getElementById("incompleteBookList");
        const completeBookList = document.getElementById("completeBookList");
        incompleteBookList.innerHTML = "";
        completeBookList.innerHTML = "";

        for (const bookItem of books) {
            if (bookItem.title.toLowerCase().includes(searchTitle)) {
                const bookElement = makeBook(bookItem);
                if (!bookItem.isComplete) {
                    incompleteBookList.append(bookElement);
                } else {
                    completeBookList.append(bookElement);
                }
            }
        }
    });

    if (isStorageExist()) {
        loadDataFromStorage();
    }
});

//Render Event
document.addEventListener(RENDER_EVENT, function () {
    const incompleteBookList = document.getElementById("incompleteBookList");
    const completeBookList = document.getElementById("completeBookList");

    incompleteBookList.innerHTML = "";
    completeBookList.innerHTML = "";

    for (const bookItem of books) {
        const bookElement = makeBook(bookItem);
        if (!bookItem.isComplete) {
            incompleteBookList.append(bookElement);
        } else {
            completeBookList.append(bookElement);
        }

    }
});
