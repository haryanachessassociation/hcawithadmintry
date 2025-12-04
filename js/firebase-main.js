// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, query, orderBy, limit, getDocs, where } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyBcrMAVXHxc25LJOsfv4zo7KwWpGc8d4no",
    authDomain: "haryana-chess-association.firebaseapp.com",
    projectId: "haryana-chess-association",
    storageBucket: "haryana-chess-association.firebasestorage.app",
    messagingSenderId: "742197293792",
    appId: "1:742197293792:web:b6de5091615ec9178a1685"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Function to load Latest News on Homepage
async function loadHomeNews() {
    const newsContainer = document.querySelector('.news-grid');
    if (!newsContainer) return;

    const q = query(collection(db, "news"), orderBy("timestamp", "desc"), limit(3));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        newsContainer.innerHTML = ''; // Clear static content
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const newsHTML = `
                <div class="news-card">
                    <div class="news-img">
                        <img src="assets/home/news_1.png" alt="News Image"> 
                    </div>
                    <div class="news-content">
                        <div class="news-date">${data.date}</div>
                        <h3 class="news-title">${data.title}</h3>
                        <a href="${data.link || '#'}" class="news-link" target="_blank">Read More →</a>
                    </div>
                </div>
            `;
            newsContainer.innerHTML += newsHTML;
        });
    } else {
        newsContainer.innerHTML = '<p style="text-align:center; width:100%;">No news available.</p>';
    }
}

// Function to load Tournaments on Homepage (Limit 4)
async function loadHomeTournaments() {
    const eventsContainer = document.querySelector('.events-grid');
    if (!eventsContainer) return;

    const q = query(collection(db, "tournaments"), orderBy("timestamp", "desc"), limit(4));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        eventsContainer.innerHTML = ''; // Clear static content
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const dateObj = new Date(data.startDate);
            const month = dateObj.toLocaleString('default', { month: 'short' });
            const day = dateObj.getDate();

            const eventHTML = `
                <div class="event-card">
                    <div class="event-date">
                        <span class="month">${month}</span>
                        <span class="day">${day}</span>
                    </div>
                    <div class="event-details">
                        <h3 class="event-title">${data.name}</h3>
                        <p class="event-location">
                            <img src="assets/home/icon_location.png" alt="Location Icon" class="location-icon">
                            ${data.location}
                        </p>
                        <a href="${data.link || 'tournaments.html'}" class="event-link" target="_blank">View Details →</a>
                    </div>
                </div>
            `;
            eventsContainer.innerHTML += eventHTML;
        });
    } else {
        eventsContainer.innerHTML = '<p style="text-align:center; width:100%;">No upcoming events.</p>';
    }
}

// Function to load Gallery Images (Updated for Albums)
async function loadGallery() {
    const galleryContainer = document.querySelector('.gallery-container'); // Need to add this class in gallery.html or target existing
    // Assuming gallery.html has a structure we can append to.
    // Let's target .gallery-grid for now, but we want to group by albums.

    const gallerySection = document.querySelector('.gallery-section .container');
    if (!gallerySection) return;

    // 1. Load Albums
    const qAlbums = query(collection(db, "albums"), orderBy("timestamp", "desc"));
    const albumsSnapshot = await getDocs(qAlbums);

    // 2. Load All Images
    const qImages = query(collection(db, "gallery"), orderBy("timestamp", "desc"));
    const imagesSnapshot = await getDocs(qImages);

    const imagesByAlbum = {};
    const specialEvents = [];
    const generalImages = [];

    imagesSnapshot.forEach(doc => {
        const data = doc.data();
        if (data.isSpecial) {
            specialEvents.push(data);
        } else if (data.albumId && data.albumId !== 'default') {
            if (!imagesByAlbum[data.albumId]) imagesByAlbum[data.albumId] = [];
            imagesByAlbum[data.albumId].push(data);
        } else {
            generalImages.push(data);
        }
    });

    gallerySection.innerHTML = '<h1 class="section-title">Gallery</h1>';

    // Render Special Events
    if (specialEvents.length > 0) {
        let specialHTML = `
            <div class="special-events-section">
                <h2 class="album-title">Special Events</h2>
                <div class="gallery-grid">
        `;
        specialEvents.forEach(img => {
            specialHTML += `
                <div class="gallery-item special-event">
                    <img src="${img.imageUrl}" alt="${img.caption}">
                    <div class="special-caption"><h3>${img.caption}</h3></div>
                </div>
            `;
        });
        specialHTML += `</div></div>`;
        gallerySection.innerHTML += specialHTML;
    }

    // Render Albums
    albumsSnapshot.forEach(doc => {
        const album = doc.data();
        const albumImages = imagesByAlbum[doc.id];

        if (albumImages && albumImages.length > 0) {
            let albumHTML = `
                <div class="album-section">
                    <h2 class="album-title">${album.name}</h2>
                    <div class="gallery-grid">
            `;
            albumImages.forEach(img => {
                albumHTML += `
                    <div class="gallery-item">
                        <img src="${img.imageUrl}" alt="${img.caption}">
                    </div>
                `;
            });
            albumHTML += `</div></div>`;
            gallerySection.innerHTML += albumHTML;
        }
    });

    // Render General Gallery
    if (generalImages.length > 0) {
        let generalHTML = `
            <div class="general-section">
                <h2 class="album-title">General Gallery</h2>
                <div class="gallery-grid">
        `;
        generalImages.forEach(img => {
            generalHTML += `
                <div class="gallery-item">
                    <img src="${img.imageUrl}" alt="${img.caption}">
                </div>
            `;
        });
        generalHTML += `</div></div>`;
        gallerySection.innerHTML += generalHTML;
    }
}

// Function to load Results
async function loadResults() {
    const resultsContainer = document.querySelector('.results-links');
    if (!resultsContainer) return;

    const q = query(collection(db, "results"), orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        resultsContainer.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const resultHTML = `
                <a href="${data.link}" class="result-link" target="_blank">
                    <div class="result-item">
                        <h3>${data.name}</h3>
                    </div>
                </a>
            `;
            resultsContainer.innerHTML += resultHTML;
        });
    } else {
        resultsContainer.innerHTML = '<p>No results available.</p>';
    }
}

// Function to load Certificates
async function loadCertificates() {
    const certsContainer = document.querySelector('.certificates-links');
    if (!certsContainer) return;

    const q = query(collection(db, "certificates"), orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        certsContainer.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const certHTML = `
                <a href="${data.link}" class="certificate-link" target="_blank">
                    <div class="certificate-item">
                        <h3>${data.name}</h3>
                    </div>
                </a>
            `;
            certsContainer.innerHTML += certHTML;
        });
    } else {
        certsContainer.innerHTML = '<p>No certificates available.</p>';
    }
}

// Function to load All Tournaments (Calendar Page)
async function loadAllTournaments() {
    const tournamentCardsContainer = document.querySelector('.tournament-cards');
    if (!tournamentCardsContainer) return;

    const q = query(collection(db, "tournaments"), orderBy("timestamp", "desc"));
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
        tournamentCardsContainer.innerHTML = '';
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const startDate = new Date(data.startDate);
            const monthName = startDate.toLocaleString('default', { month: 'short' });
            const fullMonth = startDate.toLocaleString('default', { month: 'long' }).toLowerCase();
            const day = startDate.getDate();
            const year = startDate.getFullYear();

            const cardHTML = `
                <div class="tournament-card" data-category="open" data-location="${data.location.toLowerCase()}" data-month="${fullMonth}" data-year="${year}">
                    <div class="tournament-date">
                        <span class="date-number">${day}</span>
                        <span class="date-month">${monthName}</span>
                    </div>
                    <div class="tournament-details">
                        <h3 class="tournament-name">${data.name}</h3>
                        <div class="tournament-info">
                            <div class="info-item">
                                <img src="assets/tournaments/icon_location.png" alt="Location" class="info-icon">
                                <span>${data.location}</span>
                            </div>
                            <div class="info-item">
                                <img src="assets/tournaments/icon_calendar.png" alt="Calendar" class="info-icon">
                                <span>${data.startDate} to ${data.endDate}</span>
                            </div>
                        </div>
                        <div class="tournament-actions">
                            <div class="action-buttons">
                                <a href="${data.link || '#'}" class="btn btn-primary" target="_blank">Register / Details</a>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            tournamentCardsContainer.innerHTML += cardHTML;
        });
    } else {
        tournamentCardsContainer.innerHTML = '<p style="text-align:center; width:100%;">No tournaments found.</p>';
    }
}


// Initialize based on page
document.addEventListener('DOMContentLoaded', () => {
    // Check which page we are on
    const path = window.location.pathname;

    if (path.includes('index.html') || path === '/' || path.endsWith('/')) {
        loadHomeNews();
        loadHomeTournaments();
    } else if (path.includes('gallery.html')) {
        loadGallery();
    } else if (path.includes('results.html')) {
        loadResults();
        loadCertificates();
    } else if (path.includes('tournaments.html')) {
        loadAllTournaments();
    }
});
