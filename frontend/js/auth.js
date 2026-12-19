const AUTH_API = `${CONFIG.API_BASE_URL}/auth`;

function getToken() {
    return localStorage.getItem("taskFlow_token") ||
           sessionStorage.getItem("taskFlow_token");
}

function clearSession() {
    localStorage.removeItem("taskFlow_token");
    localStorage.removeItem("taskFlow_user");
    sessionStorage.removeItem("taskFlow_token");
    sessionStorage.removeItem("taskFlow_user");
}

function saveSession(token, user, remember = true) {
    clearSession();

    const storage = remember ? localStorage : sessionStorage;

    storage.setItem("taskFlow_token", token);
    storage.setItem("taskFlow_user", JSON.stringify(user));
}

async function authRequest(endpoint, options = {}) {
    const token = getToken();

    const headers = {
        "Content-Type": "application/json",
        ...options.headers
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${AUTH_API}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({
        success: false,
        message: "Invalid server response."
    }));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

document.addEventListener("DOMContentLoaded", () => {

    const toggleButtons = document.querySelectorAll(".toggle-password");

    toggleButtons.forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;
            const passwordInput = document.getElementById(targetId);

            if (!passwordInput) return;

            if (passwordInput.type === "password") {

                passwordInput.type = "text";

                button.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
                button.setAttribute("aria-label", "Hide password");

            } else {

                passwordInput.type = "password";

                button.innerHTML = '<i class="fa-regular fa-eye"></i>';
                button.setAttribute("aria-label", "Show password");

            }

        });

    });

});

function checkAuthentication() {

    const protectedPages = [
        "index.html",
        "settings.html",
        "profile.html",
        "help.html"
    ];

    const currentPage = window.location.pathname.split("/").pop();

    if (protectedPages.includes(currentPage) && !getToken()) {
        window.location.replace("login.html");
    }
}

window.addEventListener("pageshow", checkAuthentication);

document.addEventListener("DOMContentLoaded", checkAuthentication);