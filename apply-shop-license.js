import emailjs from "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.esm.min.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyB0G00cD-NEowon8JWZ7oUE8dqQmbzkkGA",
  authDomain: "eodb-ee241.firebaseapp.com",
  projectId: "eodb-ee241",
  storageBucket: "eodb-ee241.appspot.com",
  messagingSenderId: "641621212896",
  appId: "1:641621212896:web:bcbc6132eff93bc1799a85"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Initialize EmailJS
emailjs.init("wxrI7gMB23NBkXHT0");

// Get URL params
const urlParams = new URLSearchParams(window.location.search);
const userEmail = urlParams.get("email");
const businessType = urlParams.get("business");

document.getElementById("licenseForm").addEventListener("submit", async function (e) {
  e.preventDefault(); // prevent default form submission
  const formData = new FormData(this);
  formData.append("email", userEmail);
  formData.append("businessType", businessType);

  try {
    const response = await fetch("http://127.0.0.1:5000/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Server responded with " + response.status);
    }

    const contentType = response.headers.get("content-type");
    console.log("Response content type:", contentType);
    const result = contentType && contentType.includes("application/json")
      ? await response.json()
      : { message: "Non-JSON response" };

    console.log("Server response:", result);


    // ✅ Show popup and prevent redirect
    alert("✅ Application submitted and files uploaded successfully!");
    this.reset();
  } catch (error) {
    console.error("Error saving application:", error);
    alert("❌ Error submitting application. Please try again.");
  }
});
