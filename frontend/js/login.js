document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("login-form");

    if(!loginForm) return;

    loginForm.addEventListener("submit", async (event) => {
        
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const remember = document.getElementById("remember").checked ?? true;

        const submitButton = loginForm.querySelector('[type="submit"]');

        try {

            submitButton.disabled = true;

            const data = await authRequest("/login", {
                method: "POST",

                body: JSON.stringify({
                    email,
                    password
                })
            });

            saveSession(data.token, data.user, remember);

            alert(data.message || "Login successfull!");

            window.location.href = "index.html";
            
        } catch (error) {

            alert(error.message);
            
        } finally {

            submitButton.disabled = false;
            
        }

    });

});