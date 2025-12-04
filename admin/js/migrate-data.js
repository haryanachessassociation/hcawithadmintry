import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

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

const newsData = [
    {
        title: "India Shines at Asian Junior and Girls Chess Championship 2025 in Sri lanka",
        date: "June 27, 2025",
        link: "#"
    },
    {
        title: "Chess Day Marked by Inspiring Presence of Education Minister Shri Mahipal Dhanda",
        date: "July 20, 2025",
        link: "#"
    },
    {
        title: "Young Talents Shine at 38th National U-9 Chess Championship 2025",
        date: "June 15, 2025",
        link: "#"
    }
];

const tournamentData = [
    {
        name: "39th Haryana State Open and Women Chess Championship",
        startDate: "2025-08-02",
        endDate: "2025-08-03",
        location: "Karnal",
        link: "https://drive.google.com/file/d/1apCkRqO_QMyB61Q24jN2UfbPRAQxvU3z/view?usp=drive_link"
    },
    {
        name: "29th Haryana State Chess Championship (U-11 and U-17)",
        startDate: "2025-06-28",
        endDate: "2025-06-29",
        location: "Jhajjar",
        link: "https://drive.google.com/file/d/1QkoyzdrSa1ktcoJFWtivg4RRoSEWMUSc/view?usp=drive_link"
    },
    {
        name: "38th National U-9 Open and Women Chess Championship",
        startDate: "2025-06-15",
        endDate: "2025-06-21",
        location: "Gurugram",
        link: "#"
    },
    {
        name: "29th Haryana State Chess Championship (U-9 and U-15)",
        startDate: "2025-05-17",
        endDate: "2025-05-18",
        location: "Faridabad",
        link: "https://drive.google.com/file/d/1OFOvqdndsPaqGReplZCnZkb0gg_6_i4I/view?usp=drive_link"
    },
    {
        name: "29th Haryana State Chess Championship (U-7, U-13 and U-19)",
        startDate: "2025-05-03",
        endDate: "2025-05-04",
        location: "Sonipat",
        link: "https://drive.google.com/file/d/15DBPXBMdNMluh0JkgUrotnzbdH9yFZK7/view?usp=drive_link"
    }
];

const resultsData = [
    {
        name: "39th Haryana State Open Chess Championship - 2025",
        link: "https://docs.google.com/spreadsheets/d/1yBjQQo_9wYwd2vHZUe3cvIEB3SwNCuld/edit?usp=drive_link&ouid=117451317446928535181&rtpof=true&sd=true",
        type: "result"
    },
    {
        name: "39th Haryana State Women Chess Championship - 2025",
        link: "https://docs.google.com/spreadsheets/d/1pDxfLhqX1Ksb2C3mQ6loQPv0uzXhPbl5/edit?usp=drive_link&ouid=117451317446928535181&rtpof=true&sd=true",
        type: "result"
    },
    {
        name: "38th National U-9 Open Chess Championship- 2025",
        link: "https://docs.google.com/spreadsheets/d/1Z47Nx9yMLx3unUkGMffdBD3mxxotqzcw/edit?usp=drive_link&ouid=117451317446928535181&rtpof=true&sd=true",
        type: "result"
    },
    {
        name: "38th National U-9 Women Chess Championship- 2025",
        link: "https://docs.google.com/spreadsheets/d/1bsnm8iePp9VdOoPpawozalWklFZc1yIE/edit?usp=drive_link&ouid=117451317446928535181&rtpof=true&sd=true",
        type: "result"
    }
];

const certificatesData = [
    {
        name: "29th Haryana State Championship U-11 and U-17",
        link: "https://docs.google.com/spreadsheets/d/1gkZHTVol-m5MXrIUlzmjsQ-EQ1yNQIyNyzrH_2-VrLs/edit?usp=sharing",
        type: "certificate"
    }
];

const galleryData = [
    { imageUrl: "assets/gallery/39th_open_1.png", caption: "39th Haryana State Open" },
    { imageUrl: "assets/gallery/39th_open_2.png", caption: "39th Haryana State Open" },
    { imageUrl: "assets/gallery/agm_2025_1.png", caption: "AGM 2025" },
    { imageUrl: "assets/gallery/29th_u11u17_1.png", caption: "29th U-11 U-17 Championship" },
    { imageUrl: "assets/gallery/special_olympiad.png", caption: "44th Chess Olympiad 2022" }
];

async function migrate() {
    const status = document.getElementById('status');
    status.innerHTML = "Starting migration...<br>";

    try {
        // News
        for (const item of newsData) {
            await addDoc(collection(db, "news"), { ...item, timestamp: new Date() });
            status.innerHTML += `Added News: ${item.title}<br>`;
        }

        // Tournaments
        for (const item of tournamentData) {
            await addDoc(collection(db, "tournaments"), { ...item, timestamp: new Date() });
            status.innerHTML += `Added Tournament: ${item.name}<br>`;
        }

        // Results
        for (const item of resultsData) {
            await addDoc(collection(db, "results"), { ...item, timestamp: new Date() });
            status.innerHTML += `Added Result: ${item.name}<br>`;
        }

        // Certificates
        for (const item of certificatesData) {
            await addDoc(collection(db, "certificates"), { ...item, timestamp: new Date() });
            status.innerHTML += `Added Certificate: ${item.name}<br>`;
        }

        // Gallery
        for (const item of galleryData) {
            await addDoc(collection(db, "gallery"), { ...item, timestamp: new Date() });
            status.innerHTML += `Added Gallery Image: ${item.caption}<br>`;
        }

        status.innerHTML += "<strong>Migration Complete! You can now delete this file.</strong>";

    } catch (e) {
        status.innerHTML += `<strong style="color:red">Error: ${e.message}</strong>`;
        console.error(e);
    }
}

window.migrate = migrate;
