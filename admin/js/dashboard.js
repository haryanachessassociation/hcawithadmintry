
// Import Firebase functions
import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

// Auth Check
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'index.html';
    } else {
        console.log("User logged in:", user.email);
        loadDashboardData();
        loadAlbumsForSelect();
    }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', async () => {
    try {
        await signOut(auth);
        window.location.href = 'index.html';
    } catch (error) {
        console.error('Logout error', error);
    }
});

// Navigation
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.content-section');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = item.getAttribute('data-section');

        // Update Active Nav
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');

        // Show Section
        sections.forEach(section => {
            section.classList.remove('active');
            if (section.id === `${targetId} -section`) {
                section.classList.add('active');
            }
        });

        // Update Title
        document.getElementById('pageTitle').textContent = item.textContent.trim();
    });
});

// --- Modal Handling ---
const modals = {
    news: document.getElementById('addNewsModal'),
    tournament: document.getElementById('addTournamentModal'),
    result: document.getElementById('addResultModal'),
    certificate: document.getElementById('addCertificateModal'),
    gallery: document.getElementById('addGalleryModal'),
    createAlbum: document.getElementById('createAlbumModal'),
    edit: document.getElementById('editModal')
};

// Close Modal Logic
document.querySelectorAll('.close').forEach(span => {
    span.onclick = function () {
        Object.values(modals).forEach(modal => {
            if (modal) modal.style.display = "none";
        });
    }
});

window.onclick = function (event) {
    if (Object.values(modals).includes(event.target)) {
        event.target.style.display = "none";
    }
}

// Show Modal Functions
window.showAddNewsModal = () => modals.news.style.display = "block";
window.showAddTournamentModal = () => modals.tournament.style.display = "block";
window.showAddResultModal = () => modals.result.style.display = "block";
window.showAddCertificateModal = () => modals.certificate.style.display = "block";
window.showAddGalleryModal = () => modals.gallery.style.display = "block";
window.showCreateAlbumModal = () => modals.createAlbum.style.display = "block";


// --- Data Handling ---

// 1. News
const newsForm = document.getElementById('addNewsForm');
if (newsForm) {
    newsForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = document.getElementById('newsTitle').value;
        const date = document.getElementById('newsDate').value;
        const link = document.getElementById('newsLink').value;

        try {
            await addDoc(collection(db, "news"), {
                title, date, link, timestamp: new Date()
            });
            alert("News added successfully!");
            modals.news.style.display = "none";
            newsForm.reset();
        } catch (e) {
            console.error("Error adding news: ", e);
            alert("Error adding news");
        }
    });
}

// 2. Tournaments
const tournForm = document.getElementById('addTournamentForm');
if (tournForm) {
    tournForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('tournName').value;
        const startDate = document.getElementById('tournStartDate').value;
        const endDate = document.getElementById('tournEndDate').value;
        const location = document.getElementById('tournLocation').value;
        const link = document.getElementById('tournLink').value;

        try {
            await addDoc(collection(db, "tournaments"), {
                name, startDate, endDate, location, link, timestamp: new Date()
            });
            alert("Tournament added successfully!");
            modals.tournament.style.display = "none";
            tournForm.reset();
        } catch (e) {
            console.error("Error adding tournament: ", e);
            alert("Error adding tournament");
        }
    });
}

// 3. Results
const resultForm = document.getElementById('addResultForm');
if (resultForm) {
    resultForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('resultName').value;
        const link = document.getElementById('resultLink').value;

        try {
            await addDoc(collection(db, "results"), {
                name, link, type: 'result', timestamp: new Date()
            });
            alert("Result added successfully!");
            modals.result.style.display = "none";
            resultForm.reset();
        } catch (e) {
            console.error("Error adding result: ", e);
            alert("Error adding result");
        }
    });
}

// 4. Certificates
const certForm = document.getElementById('addCertificateForm');
if (certForm) {
    certForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('certName').value;
        const link = document.getElementById('certLink').value;

        try {
            await addDoc(collection(db, "certificates"), {
                name, link, type: 'certificate', timestamp: new Date()
            });
            alert("Certificate added successfully!");
            modals.certificate.style.display = "none";
            certForm.reset();
        } catch (e) {
            console.error("Error adding certificate: ", e);
            alert("Error adding certificate");
        }
    });
}

// 5. Create Album
const createAlbumForm = document.getElementById('createAlbumForm');
if (createAlbumForm) {
    createAlbumForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('albumName').value;

        try {
            await addDoc(collection(db, "albums"), {
                name, timestamp: new Date()
            });
            alert("Album created successfully!");
            modals.createAlbum.style.display = "none";
            createAlbumForm.reset();
            loadAlbumsForSelect(); // Refresh select
        } catch (e) {
            console.error("Error creating album: ", e);
            alert("Error creating album");
        }
    });
}

// 6. Gallery (Image Upload via GitHub API)
const galleryForm = document.getElementById('addGalleryForm');
if (galleryForm) {
    galleryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = document.getElementById('galleryImage').files[0];
        const caption = document.getElementById('galleryCaption').value;
        const albumId = document.getElementById('galleryAlbumSelect').value;
        const isSpecial = document.getElementById('gallerySpecialEvent').checked;

        const progressDiv = document.getElementById('uploadProgress');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');

        if (!file) return;

        progressDiv.style.display = 'block';
        progressText.textContent = "Uploading to GitHub...";

        try {
            // 1. Convert File to Base64
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async function () {
                const base64Content = reader.result.split(',')[1];
                const fileName = Date.now() + '_' + file.name.replace(/\s+/g, '_'); // Clean filename
                const filePath = `assets / gallery / ${fileName} `;

                // 2. Upload to GitHub
                const githubRepo = "haryanachessassociation/hcawithadmintry";
                const githubToken = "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"; // Note: In production, use a backend proxy to hide this!

                const response = await fetch(`https://api.github.com/repos/${githubRepo}/contents/${filePath}`, {
                    method: 'PUT',
                    headers: {
                        'Authorization': `token ${githubToken}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        message: `Add gallery image: ${caption}`,
                        content: base64Content
                    })
                });

                if (!response.ok) {
                    throw new Error('GitHub Upload Failed');
                }

                const data = await response.json();
                const imageUrl = `https://raw.githubusercontent.com/${githubRepo}/master/${filePath}`;
                const relativePath = `assets/gallery/${fileName}`;

                // 3. Save Metadata to Firestore
                await addDoc(collection(db, "gallery"), {
                    imageUrl: relativePath, // Store relative path
                    fullUrl: imageUrl,      // Store full URL just in case
                    caption: caption,
                    albumId: albumId,
                    isSpecial: isSpecial,
                    timestamp: new Date()
                });

                progressBar.style.width = '100%';
                progressText.textContent = "Upload Complete! (Site update may take 1-2 mins)";

                setTimeout(() => {
                    alert("Image uploaded successfully! It will appear on the site after Netlify rebuilds.");
                    modals.gallery.style.display = "none";
                    galleryForm.reset();
                    progressDiv.style.display = 'none';
                    progressBar.style.width = '0%';
                }, 1000);
            };

        } catch (e) {
            console.error("Error uploading image: ", e);
            alert("Error uploading image: " + e.message);
            progressDiv.style.display = 'none';
        }
    });
}

// --- Edit Functionality ---
const editForm = document.getElementById('editForm');
if (editForm) {
    editForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('editId').value;
        const collectionName = document.getElementById('editCollection').value;
        const updates = {};

        // Gather updates based on fields present
        const inputs = document.getElementById('editFields').querySelectorAll('input, select');
        inputs.forEach(input => {
            updates[input.name] = input.value;
        });

        try {
            await updateDoc(doc(db, collectionName, id), updates);
            alert("Item updated successfully!");
            modals.edit.style.display = "none";
        } catch (e) {
            console.error("Error updating item: ", e);
            alert("Error updating item");
        }
    });
}

window.editItem = async (collectionName, id) => {
    const docRef = doc(db, collectionName, id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        const editFields = document.getElementById('editFields');
        editFields.innerHTML = ''; // Clear previous fields
        document.getElementById('editId').value = id;
        document.getElementById('editCollection').value = collectionName;
        document.getElementById('editModalTitle').textContent = `Edit ${collectionName}`;

        // Generate Fields based on Collection
        if (collectionName === 'news') {
            editFields.innerHTML = `
                <div class="form-group"><label>Title</label><input type="text" name="title" value="${data.title}" required></div>
                <div class="form-group"><label>Date</label><input type="date" name="date" value="${data.date}" required></div>
                <div class="form-group"><label>Link</label><input type="text" name="link" value="${data.link || ''}"></div>
            `;
        } else if (collectionName === 'tournaments') {
            editFields.innerHTML = `
                <div class="form-group"><label>Name</label><input type="text" name="name" value="${data.name}" required></div>
                <div class="form-group"><label>Start Date</label><input type="date" name="startDate" value="${data.startDate}" required></div>
                <div class="form-group"><label>End Date</label><input type="date" name="endDate" value="${data.endDate}" required></div>
                <div class="form-group"><label>Location</label><input type="text" name="location" value="${data.location}" required></div>
                <div class="form-group"><label>Link</label><input type="text" name="link" value="${data.link || ''}"></div>
            `;
        } else if (collectionName === 'results' || collectionName === 'certificates') {
            editFields.innerHTML = `
                <div class="form-group"><label>Name</label><input type="text" name="name" value="${data.name}" required></div>
                <div class="form-group"><label>Link</label><input type="text" name="link" value="${data.link}" required></div>
            `;
        } else if (collectionName === 'albums') {
            editFields.innerHTML = `
                <div class="form-group"><label>Name</label><input type="text" name="name" value="${data.name}" required></div>
            `;
        }

        modals.edit.style.display = "block";
    } else {
        console.log("No such document!");
    }
};


// --- Load Data & Realtime Listeners ---

function loadAlbumsForSelect() {
    const select = document.getElementById('galleryAlbumSelect');
    if (!select) return;

    // Keep default option
    select.innerHTML = '<option value="default">General Gallery</option>';

    const q = query(collection(db, "albums"), orderBy("timestamp", "desc"));
    onSnapshot(q, (snapshot) => {
        // Reset to default first to avoid duplicates if we just appended
        select.innerHTML = '<option value="default">General Gallery</option>';
        snapshot.forEach((doc) => {
            const data = doc.data();
            const option = document.createElement('option');
            option.value = doc.id;
            option.textContent = data.name;
            select.appendChild(option);
        });
    });
}

function loadDashboardData() {
    // News Listener
    const qNews = query(collection(db, "news"), orderBy("timestamp", "desc"));
    onSnapshot(qNews, (snapshot) => {
        const tbody = document.querySelector('#newsTable tbody');
        if (tbody) {
            tbody.innerHTML = '';
            document.getElementById('newsCount').textContent = snapshot.size;

            snapshot.forEach((doc) => {
                const data = doc.data();
                const row = `
                    <tr>
                        <td>${data.date}</td>
                        <td>${data.title}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editItem('news', '${doc.id}')"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-delete" onclick="deleteItem('news', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
        }
    });

    // Tournaments Listener
    const qTourn = query(collection(db, "tournaments"), orderBy("timestamp", "desc"));
    onSnapshot(qTourn, (snapshot) => {
        const tbody = document.querySelector('#tournamentsTable tbody');
        if (tbody) {
            tbody.innerHTML = '';
            document.getElementById('tournamentCount').textContent = snapshot.size;

            snapshot.forEach((doc) => {
                const data = doc.data();
                const row = `
                    <tr>
                        <td>${data.startDate}</td>
                        <td>${data.name}</td>
                        <td>${data.location}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editItem('tournaments', '${doc.id}')"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-delete" onclick="deleteItem('tournaments', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
        }
    });

    // Results Listener
    const qResults = query(collection(db, "results"), orderBy("timestamp", "desc"));
    onSnapshot(qResults, (snapshot) => {
        const tbody = document.querySelector('#resultsTable tbody');
        if (tbody) {
            tbody.innerHTML = '';
            let count = 0;

            snapshot.forEach((doc) => {
                const data = doc.data();
                count++;
                const row = `
                    <tr>
                        <td>${data.name}</td>
                        <td><a href="${data.link}" target="_blank">View</a></td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editItem('results', '${doc.id}')"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-delete" onclick="deleteItem('results', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
            // Update total count
            const certRows = document.getElementById('certificatesTable') ? document.getElementById('certificatesTable').rows.length - 1 : 0;
            document.getElementById('resultsCount').textContent = count + (certRows > 0 ? certRows : 0);
        }
    });

    // Certificates Listener
    const qCerts = query(collection(db, "certificates"), orderBy("timestamp", "desc"));
    onSnapshot(qCerts, (snapshot) => {
        const tbody = document.querySelector('#certificatesTable tbody');
        if (tbody) {
            tbody.innerHTML = '';

            snapshot.forEach((doc) => {
                const data = doc.data();
                const row = `
                    <tr>
                        <td>${data.name}</td>
                        <td><a href="${data.link}" target="_blank">View</a></td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editItem('certificates', '${doc.id}')"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-delete" onclick="deleteItem('certificates', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
        }
    });

    // Albums Listener
    const qAlbums = query(collection(db, "albums"), orderBy("timestamp", "desc"));
    onSnapshot(qAlbums, (snapshot) => {
        const tbody = document.querySelector('#albumsTable tbody');
        if (tbody) {
            tbody.innerHTML = '';

            snapshot.forEach((doc) => {
                const data = doc.data();
                const row = `
                    <tr>
                        <td>${data.name}</td>
                        <td>
                            <button class="action-btn btn-edit" onclick="editItem('albums', '${doc.id}')"><i class="fas fa-edit"></i></button>
                            <button class="action-btn btn-delete" onclick="deleteItem('albums', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </td>
                    </tr>
                `;
                tbody.innerHTML += row;
            });
        }
    });

    // Gallery Listener
    const qGallery = query(collection(db, "gallery"), orderBy("timestamp", "desc"));
    onSnapshot(qGallery, (snapshot) => {
        const grid = document.getElementById('galleryGrid');
        if (grid) {
            grid.innerHTML = '';
            document.getElementById('galleryCount').textContent = snapshot.size;

            snapshot.forEach((doc) => {
                const data = doc.data();
                // Handle image path for admin panel
                let displayUrl = data.imageUrl;
                if (displayUrl && !displayUrl.startsWith('http') && !displayUrl.startsWith('../')) {
                    displayUrl = '../' + displayUrl;
                } else if (data.fullUrl) {
                    displayUrl = data.fullUrl;
                }

                const specialBadge = data.isSpecial ? '<span style="background:gold; padding:2px 5px; border-radius:3px; font-size:10px;">Special</span>' : '';

                const card = `
                    <div class="gallery-card">
                        <img src="${displayUrl}" alt="${data.caption}">
                        <div style="padding:5px;">
                            <small>${data.caption}</small>
                            ${specialBadge}
                        </div>
                        <div class="gallery-actions">
                            <button class="btn-delete-img" onclick="deleteItem('gallery', '${doc.id}')"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
                grid.innerHTML += card;
            });
        }
    });
}

// Global Delete Function
window.deleteItem = async (collectionName, id) => {
    if (confirm("Are you sure you want to delete this item?")) {
        try {
            await deleteDoc(doc(db, collectionName, id));
            // Note: For gallery, we should also delete from Storage, but keeping it simple for now.
        } catch (e) {
            console.error("Error deleting document: ", e);
            alert("Error deleting item");
        }
    }
};
