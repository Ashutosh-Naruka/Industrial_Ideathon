import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js"; // ✅ full Firestore, NOT lite
import {
  getAuth,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBkM2JxxHBX5-fHxQsWnclDZPLQArdHttE",
  authDomain: "darpan-19567.firebaseapp.com",
  databaseURL: "https://darpan-19567-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "darpan-19567",
  storageBucket: "darpan-19567.appspot.com",
  messagingSenderId: "1001068615727",
  appId: "1:1001068615727:web:b3801235d4797863b6ceda"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
let currentUserUid = "";

const licenses = {
  manufacturing: ["Pollution Control Certificate", "Factory License", "Fire Safety Certificate"],
  retail: ["Shop and Establishment License", "Trade License"],
  fssai: ["FSSAI Food Safety License", "GST Registration"],
  ecommerce: ["GST Registration", "Digital Signature Certificate"],
  logistics: ["Vehicle Permit", "Trade License"]
};

document.addEventListener("DOMContentLoaded", () => {
  onAuthStateChanged(auth, async (user) => {
    console.log("Auth state changed:", user);
    if (user) {
      currentUserUid = user.uid;
      console.log("Set currentUserUid to:", currentUserUid);
      document.getElementById("userName").textContent = user.email;
      await loadBusinesses(currentUserUid);
      await loadLatestBusinessAndShowLicenses(currentUserUid);
      // Rebind event-based functions after auth
      document.querySelector('[onclick="addBusiness()"]')?.addEventListener("click", addBusiness);
    } else {
      console.warn("No user is logged in.");
      window.location.href = "login.html";
    }
  });
});

async function loadBusinesses(uid = currentUserUid) {
  const container = document.getElementById("userBusinesses");
  container.innerHTML = "";
  let businessDocs = [];
  let q = collection(db, "users", uid, "businesses");
  let querySnapshot = await getDocs(q);
  if (querySnapshot.empty) {
    // Try fallback: use current user's email as key
    const user = auth.currentUser;
    const email = user?.email?.trim();
    if (email) {
      const q2 = collection(db, "users", email, "businesses");
      const querySnapshot2 = await getDocs(q2);
      if (!querySnapshot2.empty) {
        businessDocs = querySnapshot2.docs;
      }
    }
  } else {
    businessDocs = querySnapshot.docs;
  }
  if (businessDocs.length === 0) {
    container.innerHTML = '<p class="text-muted">No businesses added yet.</p>';
    return;
  }
  businessDocs.forEach((docSnap) => {
    const data = docSnap.data();
    const card = document.createElement("div");
    card.className = "license-box";
    card.innerHTML = `<h6>${data.type}</h6>
      <button class="btn btn-outline-danger btn-sm mt-2" onclick="deleteBusiness('${docSnap.id}')">Delete</button>`;
    card.onclick = () => showRecommendations(data.type);
    container.appendChild(card);
  });
}

function showRecommendations(type) {
  const licenseCard = document.getElementById("licenseCard");
  const licenseList = document.getElementById("licenseList");
  licenseList.innerHTML = "";

  getDocs(collection(db, "users", currentUserUid, "licenses")).then((appliedSnap) => {
    const applied = {};
    appliedSnap.forEach(doc => {
      applied[doc.id] = doc.data().status;
    });

    licenses[type].forEach(license => {
      const box = document.createElement("div");
      box.className = "license-box";
      const title = document.createElement("h6");
      title.textContent = license;
      const btn = document.createElement("button");
      btn.className = "btn btn-outline-primary";

      const status = applied[license];
      if (status === "applied") {
        box.classList.add("applied");
        btn.classList.add("applied");
        btn.textContent = "Applied";
        btn.disabled = true;
      } else if (status === "granted") {
        box.classList.add("granted");
        btn.classList.add("applied");
        btn.textContent = "Granted";
        btn.disabled = true;
      } else {
        btn.textContent = "Apply";
        if (license === "Shop and Establishment License") {
          btn.onclick = () => {
            const url = new URL("apply-shop-license.html", window.location.href);
            url.searchParams.set("uid", currentUserUid);
            url.searchParams.set("business", type);
            window.location.href = url;
          };
        } else if (license === "Factory License") {
          btn.onclick = () => {
            const url = new URL("apply-factory-license.html", window.location.href);
            url.searchParams.set("uid", currentUserUid);
            url.searchParams.set("business", type);
            window.location.href = url;
          };
        } else if (license === "FSSAI Food Safety License") {
          btn.onclick = () => {
            const url = new URL("apply-fssai-license.html", window.location.href);
            url.searchParams.set("uid", currentUserUid);
            url.searchParams.set("business", type);
            window.location.href = url;
          };
        } else if (license === "GST Registration") {
          btn.onclick = () => {
            const url = new URL("apply-gst-registration.html", window.location.href);
            url.searchParams.set("uid", currentUserUid);
            url.searchParams.set("business", type);
            window.location.href = url;
          };
        } else {
          btn.onclick = async function () {
            box.classList.add("applied");
            btn.classList.add("applied");
            btn.textContent = "Applied";
            btn.disabled = true;
            await setDoc(doc(db, "users", currentUserUid, "licenses", license), {
              status: "applied",
              timestamp: new Date()
            });
          };
        }
      }

      box.appendChild(title);
      box.appendChild(btn);
      licenseList.appendChild(box);
    });

    licenseCard.style.display = "block";
  });
}

async function addBusiness() {
  const type = document.getElementById("businessType").value;
  console.log("Selected type:", type);
  const user = auth.currentUser;
  if (!type) {
    alert("Please select a business type.");
    return;
  }
  if (!user || !user.uid) {
    alert("User is not authenticated yet. Please wait and try again.");
    return;
  }
  const uid = user.uid;
  try {
    await addDoc(collection(db, "users", uid, "businesses"), {
      type,
      timestamp: new Date()
    });
    alert("Business added successfully.");
    await showRecommendationsForNewBusiness(type, uid);
    await loadBusinesses(uid);
  } catch (error) {
    console.error("Error adding business:", error);
    alert("Failed to add business. Please try again.");
  }
}
// Show recommendations for a just-added business (does not clear userBusinesses, does not bind click events)
async function showRecommendationsForNewBusiness(type, uid = currentUserUid) {
  const licenseCard = document.getElementById("licenseCard");
  const licenseList = document.getElementById("licenseList");
  const licenseBusinessType = document.getElementById("licenseBusinessType");
  // Set the text content to capitalized business type
  licenseBusinessType.textContent = type.charAt(0).toUpperCase() + type.slice(1);

  licenseList.innerHTML = "";

  const appliedSnap = await getDocs(collection(db, "users", uid, "licenses"));
  const applied = {};
  appliedSnap.forEach(doc => {
    applied[doc.id] = doc.data().status;
  });

  licenses[type].forEach(license => {
    const box = document.createElement("div");
    box.className = "license-box";
    const title = document.createElement("h6");
    title.textContent = license;
    const btn = document.createElement("button");
    btn.className = "btn btn-outline-primary";

    const status = applied[license];
    if (status === "applied") {
      box.classList.add("applied");
      btn.classList.add("applied");
      btn.textContent = "Applied";
      btn.disabled = true;
    } else if (status === "granted") {
      box.classList.add("granted");
      btn.classList.add("applied");
      btn.textContent = "Granted";
      btn.disabled = true;
    } else {
      btn.textContent = "Apply";
      if (license === "Shop and Establishment License") {
        btn.onclick = () => {
          const url = new URL("apply-shop-license.html", window.location.href);
          url.searchParams.set("uid", uid);
          url.searchParams.set("business", type);
          window.location.href = url;
        };
      } else if (license === "Factory License") {
        btn.onclick = () => {
          const url = new URL("apply-factory-license.html", window.location.href);
          url.searchParams.set("uid", uid);
          url.searchParams.set("business", type);
          window.location.href = url;
        };
      } else if (license === "FSSAI Food Safety License") {
        btn.onclick = () => {
          const url = new URL("apply-fssai-license.html", window.location.href);
          url.searchParams.set("uid", uid);
          url.searchParams.set("business", type);
          window.location.href = url;
        };
      } else if (license === "GST Registration") {
        btn.onclick = () => {
          const url = new URL("apply-gst-registration.html", window.location.href);
          url.searchParams.set("uid", uid);
          url.searchParams.set("business", type);
          window.location.href = url;
        };
      } else {
        btn.onclick = async function () {
          box.classList.add("applied");
          btn.classList.add("applied");
          btn.textContent = "Applied";
          btn.disabled = true;
          await setDoc(doc(db, "users", uid, "licenses", license), {
            status: "applied",
            timestamp: new Date()
          });
        };
      }
    }

    box.appendChild(title);
    box.appendChild(btn);
    licenseList.appendChild(box);
  });

  licenseCard.style.display = "block";
  licenseCard.scrollIntoView({ behavior: "smooth" });
}

function deleteBusiness(id) {
  const user = auth.currentUser;
  const uid = user?.uid || currentUserUid;
  if (!uid) {
    alert("User not authenticated");
    return;
  }
  deleteDoc(doc(db, "users", uid, "businesses", id)).then(() => {
    loadBusinesses(uid);
  }).catch(error => {
    console.error("Error deleting business:", error);
    alert("Failed to delete business.");
  });
}

function logout() {
  window.location.href = "login.html";
}

// Expose functions to window for HTML usage
window.addBusiness = addBusiness;
window.deleteBusiness = deleteBusiness;
window.showRecommendations = showRecommendations;
window.showRecommendationsForNewBusiness = showRecommendationsForNewBusiness;
window.logout = logout;

// Load the most recently added business for the user and show its licenses
async function loadLatestBusinessAndShowLicenses(uid) {
  const q = query(
    collection(db, "users", uid, "businesses"),
    orderBy("timestamp", "desc"),
    limit(1)
  );
  const querySnapshot = await getDocs(q);
  if (!querySnapshot.empty) {
    const docSnap = querySnapshot.docs[0];
    const data = docSnap.data();
    if (data && data.type) {
      await showRecommendationsForNewBusiness(data.type, uid);
      const licenseCard = document.getElementById("licenseCard");
      licenseCard.scrollIntoView({ behavior: "smooth" });
    }
  }
}