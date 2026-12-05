  import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
  import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
  } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
  import {
    getDatabase,
    ref,
    set,
    onValue
  } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-database.js";

  // Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAM7tuPKyyP7sheVLEVU9TGI5RzdwY7zRg",
  authDomain: "automatizare-casa-b001a.firebaseapp.com",
  databaseURL: "https://automatizare-casa-b001a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "automatizare-casa-b001a",
  storageBucket: "automatizare-casa-b001a.firebasestorage.app",
  messagingSenderId: "151941335878",
  appId: "1:151941335878:web:a008fe50e47041bb737347"
};

  // Initialize Firebase
  const app = initializeApp(firebaseConfig);
  const auth = getAuth();
  const db = getDatabase(app);

  // UI elements
  const authBox = document.getElementById("authBox");
  const controlBox = document.getElementById("controlBox");
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const authMsg = document.getElementById("authMsg");
  const badge = document.getElementById("statusBadge");

  const gpioButtons = {
    gpio1: document.getElementById("gpio1Btn"),
    gpio2: document.getElementById("gpio2Btn"),
    gpio3: document.getElementById("gpio3Btn")
  };

  const gpioLabels = {
    gpio1: document.getElementById("gpio1Status"),
    gpio2: document.getElementById("gpio2Status"),
    gpio3: document.getElementById("gpio3Status")
  };

  // Login
  loginBtn.onclick = async () => {
    authMsg.textContent = "";
    try {
      await signInWithEmailAndPassword(
        auth,
        document.getElementById("emailField").value,
        document.getElementById("passwordField").value
      );
    } catch (e) {
      authMsg.textContent = e.message;
    }
  };

  logoutBtn.onclick = () => signOut(auth);

  // Auth state monitor
  onAuthStateChanged(auth, (user) => {
    if (user) {
      authBox.style.display = "none";
      controlBox.style.display = "block";
      badge.className = "status-badge online";
      badge.textContent = "Online";
      startListeners();
    } else {
      authBox.style.display = "block";
      controlBox.style.display = "none";
      badge.className = "status-badge offline";
      badge.textContent = "Offline";
    }
  });

  // Listen to DB
  function startListeners() {

    //---

    // Comanda PWM

const pwmSlider = document.getElementById("pwmSlider");

const pwmStatus = document.getElementById("pwmStatus");

const pwmValue = document.getElementById("pwmValue");

// Afisarea valorii PWM

function afisarePWM(valoare) {

    pwmSlider.value = valoare;

    pwmValue.textContent =
        "Valoare PWM: " + valoare;

    pwmStatus.textContent =
        "Factor de umplere: " +
        (valoare * 100 / 255).toFixed(1) + "%";
}

// Citirea valorii din Firebase

onValue(ref(db, "/pwm1"), (snapshot) => {

    let valoare = snapshot.val();

    if (typeof valoare === "number") {
        afisarePWM(valoare);
        pwmSlider.disabled = false;
    }

});

// Actualizarea afisajului la deplasarea cursorului

pwmSlider.oninput = () => {

    afisarePWM(Number(pwmSlider.value));

};

// Transmiterea valorii catre Firebase

pwmSlider.onchange = async () => {

    let valoare = Number(pwmSlider.value);

    try {
        await set(ref(db, "/pwm1"), valoare);
    }
    catch (eroare) {
        pwmStatus.textContent = "Eroare de transmitere";
        console.error(eroare);
    }

};
    
    //---

    // Afisarea valorii ADC

onValue(ref(db, "/adc1"), (snapshot) => {

    let valoare = snapshot.val();

   console.log("ADC receptionat", valoare);

    document.getElementById("adcStatus").textContent =
        "Valoare ADC: " + valoare;

});

// Afisarea tensiunii

onValue(ref(db, "/tensiune1"), (snapshot) => {

    let tensiune_mV = snapshot.val();
    console.log("Tensiune receptionata:", tensiune_mV);
  
    let tensiune_V = tensiune_mV / 1000;

    document.getElementById("tensiuneStatus").textContent =
        "Tensiune: " + tensiune_V.toFixed(3) + " V";

    document.getElementById("indicatorAnalogic").value =
        tensiune_mV;

});

    //---
    
    onValue(ref(db, "/buton1"), (snapshot) => {

    let stare = snapshot.val();

    let indicator = document.getElementById("butonStatus");

    if (stare === 1) {
        indicator.textContent = "Buton K1: APASAT";
        indicator.style.color = "#9effae";
    }
    else if (stare === 0) {
        indicator.textContent = "Buton K1: ELIBERAT";
        indicator.style.color = "#d1d1d1";
    }
    else {
        indicator.textContent = "Buton K1: NECUNOSCUT";
    }

  });
    //---

    
    ["gpio1", "gpio2", "gpio3"].forEach((key) => {
      onValue(ref(db, "/" + key), (snapshot) => {
        let value = snapshot.val() ? 1 : 0;
        updateUI(key, value);
      });
    });

    // Button click
    Object.values(gpioButtons).forEach((btn) => {
      btn.onclick = () => {
        let gpio = btn.dataset.gpio;
        let newState = btn.classList.contains("on") ? 0 : 1;
        set(ref(db, "/" + gpio), newState);
      };
    });
  }

  // Update UI
  function updateUI(key, val) {
    let btn = gpioButtons[key];
    let lab = gpioLabels[key];

    if (val === 1) {
      btn.classList.add("on");
      lab.textContent = "Status: ON";
      lab.style.color = "#9effae";
    } else {
      btn.classList.remove("on");
      lab.textContent = "Status: OFF";
      lab.style.color = "#d1d1d1";
    }
  }
