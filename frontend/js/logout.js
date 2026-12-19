document.addEventListener("DOMContentLoaded", () => {

    const loginOutForm = document.querySelector("[data-logout]");

    if(!loginOutForm) return;

    loginOutForm.addEventListener("submit", async (event) => {
        
        event.preventDefault();

        const confirmLogout = confirm("Are you sure you want to log out?");

        if(!confirmLogout) return;

        try {

            await authRequest("/logout",{
                method: "POST"
            });

            alert("You have been logged out successfully.");
            
        } catch (error) {

            console.error("Logout request failed:", error.message);
            
        } finally {

            clearSession();

            sessionStorage.setItem("taskFlow_loggedOut", "true");

            window.location.href = "logout.html";

        }

        
      

    });

});