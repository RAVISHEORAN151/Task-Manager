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