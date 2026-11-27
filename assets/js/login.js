
const loginForm = document.getElementById("loginForm");
const loginCard = document.getElementById("loginCard");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.querySelector(".login-btn");

let isLoggingIn = false;

togglePassword.addEventListener("click", () => {
    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";
    togglePassword.textContent = isPassword ? "Hide" : "Show";
});

loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (isLoggingIn) {
        return;
    }

    const username = document.getElementById("username").value.trim();
    const password = passwordInput.value;

    if (username === "Kap Nino" && password === "password") {
        isLoggingIn = true;

         document.getElementById("welcomeText").textContent = `Welcome, ${username}!`;

        localStorage.removeItem("barangayUser");
        sessionStorage.setItem("barangayUser", username);

        loginButton.disabled = true;
        togglePassword.disabled = true;

        loginMessage.textContent = "";

        loginCard.classList.add("is-loading");

        setTimeout(() => {
            window.location.replace("index.html");
        }, 2800);

    } else {
        loginMessage.style.color = "#c62828";
        loginMessage.textContent = "Incorrect username or password.";
    }
});
