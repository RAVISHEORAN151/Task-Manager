document.addEventListener("DOMContentLoaded", () => {

    const RegisterForm = document.getElementById("register-form");

    if (!RegisterForm) return;

    RegisterForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirm").value;

        if (password !== confirmPassword) {
            alert("Passwords do not match. Please enter the same password in both fields.");
            return;
        }

        const submitButton = RegisterForm.querySelector('[type="submit"]');

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            const data = await authRequest("/register", {
                method: "POST",
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            if (!data.token || !data.user) {
                throw new Error("Invalid registration response from server.");
            }

            saveSession(data.token, data.user);

            alert(data.message || "Registration successful!");

            window.location.href = "index.html";

        } catch (error) {

            alert(error.message);

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

});