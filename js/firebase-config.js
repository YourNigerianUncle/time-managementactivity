const firebaseConfig = {
  apiKey: "AIzaSyAh9YWXpjs4ZF-WxKMRHp7G8yE_NZT2h8g",
  authDomain: "chatapp-a68d4.firebaseapp.com",
  databaseURL: "https://chatapp-a68d4-default-rtdb.firebaseio.com",
  projectId: "chatapp-a68d4",
  storageBucket: "chatapp-a68d4.firebasestorage.app",
  messagingSenderId: "983076161662",
  appId: "1:983076161662:web:978fffff99cc47c8a7b02f"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firestore and expose globally
const db = firebase.firestore();

db.collection('leaderboard').doc('rank1').get()
  .then((doc) => {
    console.log(`Firestore connectivity OK - rank1 exists: ${doc.exists}`);
  })
  .catch((error) => {
    console.error('Firestore connectivity FAILED', error.code, error.message);
  });

// Verify Firebase initialization (optional - can be removed in production)
console.log('Firebase initialized successfully');
console.log('Firestore database ready');
