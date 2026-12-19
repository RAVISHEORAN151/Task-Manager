
document.addEventListener("DOMContentLoaded", async () => {

    const $ = (id) => document.getElementById(id);

    const profileAvatar = $("profile-avatar");
    const profileForm = $("profile-form");

    if (!profileAvatar || !profileForm) return;

    const DEFAULT_AVATAR = profileAvatar.src;

    const nameInput = $("name");
    const roleInput = $("role");
    const emailInput = $("email");
    const bioInput = $("bio");

    const changePhotoButton = $("change-photo");
    const removePhotoButton = $("remove-photo");
    const avatarFile = $("avatar-file");

    function showHero() {
        $("hero-name").textContent =
            nameInput.value.trim() || "Your name";

        $("hero-role").textContent =
            roleInput.value.trim() || "Workspace";
    }

    nameInput.addEventListener("input", showHero);
    roleInput.addEventListener("input", showHero);

    function displayProfile(user) {

        nameInput.value = user.name || "";
        roleInput.value = user.role || "";
        emailInput.value = user.email || "";
        bioInput.value = user.bio || "";

        profileAvatar.src = user.avatar || DEFAULT_AVATAR;

        showHero();

        localStorage.setItem(
            "taskFlow_user",
            JSON.stringify(user)
        );
    }

    async function loadProfile() {

        try {

            if (!getToken()) {
                window.location.href = "login.html";
                return;
            }

            const data = await authRequest("/me");

            if (!data.user) {
                throw new Error("Unable to load user profile.");
            }

            displayProfile(data.user);

        } catch (error) {

            alert(error.message);

        }
    }

    await loadProfile();

    profileForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const submitButton =
            profileForm.querySelector('[type="submit"]');

        const profileData = {
            name: nameInput.value.trim(),
            role: roleInput.value.trim(),
            email: emailInput.value.trim(),
            bio: bioInput.value.trim()
        };

        if (!profileData.name || !profileData.email) {
            alert("Name and email are required.");
            return;
        }

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            const data = await authRequest("/profile", {
                method: "PATCH",
                body: JSON.stringify(profileData)
            });

            if (!data.user) {
                throw new Error(
                    data.message || "Profile update failed."
                );
            }

            displayProfile(data.user);

            alert(data.message || "Profile updated successfully!");

        } catch (error) {

            alert(error.message);

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

    changePhotoButton?.addEventListener("click", () => {
        avatarFile?.click();
    });

    avatarFile?.addEventListener("change", (event) => {

        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            avatarFile.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            profileAvatar.src = reader.result;
        };

        reader.readAsDataURL(file);

    });

    removePhotoButton?.addEventListener("click", () => {

        profileAvatar.src = DEFAULT_AVATAR;

        if (avatarFile) {
            avatarFile.value = "";
        }

    });

});
