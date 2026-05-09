const admin = require("firebase-admin");
const serviceAccount = require("../firebase-service-account.json");
console.log("🚀 Script started");// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

// 🎯 Your venues
const venues = [
    {
        name: "Lost Bournemouth",
        description: "Tropical-themed nightclub with DJs, cocktails and VIP tables",
        location: { lat: 50.7204, lng: -1.8806 },
        image: "https://picsum.photos/400?1",
    },
    {
        name: "The Lost Paradise",
        description: "Bali-inspired cocktail bar and nightclub with VIP experiences",
        location: { lat: 50.7197, lng: -1.8799 },
        image: "https://picsum.photos/400?2",
    },
    {
        name: "Halo Nightclub",
        description: "Large multi-room nightclub inside a converted church",
        location: { lat: 50.7195, lng: -1.8798 },
        image: "https://picsum.photos/400?3",
    },
    {
        name: "Cameo Bournemouth",
        description: "Multi-room student-friendly club with different music zones",
        location: { lat: 50.7242, lng: -1.8746 },
        image: "https://picsum.photos/400?4",
    },
    {
        name: "Canvas Bournemouth",
        description: "Premium nightlife venue with DJs, events and VIP tables",
        location: { lat: 50.7190, lng: -1.8835 },
        image: "https://picsum.photos/400?5",
    },
];

// 🚀 Upload function
async function seedVenues() {
    try {
        const collectionRef = db.collection("venues");

        for (const venue of venues) {
            await collectionRef.add(venue);
            console.log(`✅ Added: ${venue.name}`);
        }

        console.log("🔥 All venues uploaded!");
        process.exit();
    } catch (error) {
        console.error("❌ Error:", error);
        process.exit(1);
    }
}

seedVenues();