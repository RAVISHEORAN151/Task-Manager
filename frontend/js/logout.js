
document.addEventListener("DOMContentLoaded", () => {

    const logoutLinks = document.querySelectorAll("[data-logout]");

    logoutLinks.forEach(link => {

        link.addEventListener("click", async (event) => {

            event.preventDefault();

            const confirmLogout = confirm("Are you sure you want to log out?");

            if (!confirmLogout) return;

            try {

                await authRequest("/logout", {
                    method: "POST"
                });

            } catch (error) {

                console.error("Logout request failed:", error.message);

            } finally {

                clearSession();

                sessionStorage.setItem("taskFlow_loggedOut", "true");

                window.location.replace("logout.html");

            }

        });

    });

});
