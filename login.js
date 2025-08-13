let selectedRole = null;
// Role selection functionality

export function selectRole(role) {
    selectedRole = role;
    document.querySelectorAll('.role-box').forEach(box => box.classList.remove('selected'));
    document.getElementById(`${role}-box`).classList.add('selected');
}


import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-app.js";
import { getDatabase, ref, get, child } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-database.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-analytics.js";
import { getAuth, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-auth.js";
// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBkM2JxxHBX5-fHxQsWnclDZPLQArdHttE",
  authDomain: "darpan-19567.firebaseapp.com",
  databaseURL: "https://darpan-19567-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "darpan-19567",
  storageBucket: "darpan-19567.firebasestorage.app",
  messagingSenderId: "1001068615727",
  appId: "1:1001068615727:web:b3801235d4797863b6ceda",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const analytics = getAnalytics(app);



// Handling form submission
document.getElementById('loginForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!selectedRole) {
        alert("Please select a role.");
        return;
    }

    if (!email || !password) {
        alert("Please fill in all fields.");
        return;
    }

    const auth = getAuth();
    signInWithEmailAndPassword(auth, email, password)
        .then(userCredential => {
            console.log("User logged in:", userCredential.user);
            alert("Login successful!");
            window.location.href = `${selectedRole}-dashboard.html`; // Redirect based on role
        })
        .catch(error => {
            console.error("Login error:", error);
            alert("Invalid credentials. Please try again.");
        });
});



