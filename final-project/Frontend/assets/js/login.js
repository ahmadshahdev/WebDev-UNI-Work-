document.addEventListener("DOMContentLoaded", () => {
	const form = document.getElementById("user-form");
	if (!form) return;

	const submitBtn = document.getElementById("submit-btn");

	form.addEventListener("submit", async (e) => {
		e.preventDefault();

		const payload = {
			full_name: document.getElementById("full_name").value.trim(),
			email: document.getElementById("email").value.trim().toLowerCase(),
			phone: document.getElementById("phone").value.trim() || null,
			role: document.getElementById("role").value,
		};

		// Simple client-side validation
		if (payload.full_name.length < 2) {
			return showAlert(
				"alert-box",
				"Please enter your full name.",
				"error",
			);
		}
		if (!payload.email.includes("@")) {
			return showAlert(
				"alert-box",
				"Please enter a valid email address.",
				"error",
			);
		}

		submitBtn.disabled = true;
		submitBtn.textContent = "Adding user...";

		try {
			const newUser = await apiRequest("/users", {
				method: "POST",
				body: JSON.stringify(payload),
			});

			showAlert(
				"alert-box",
				`Welcome, ${newUser.full_name}! Account created successfully. Redirecting...`,
				"success",
			);

			// Reset form and redirect to Browse Items after a short pause
			form.reset();
			setTimeout(() => {
				window.location.href = "items.html";
			}, 1200);
		} catch (err) {
			// Handles duplicate email (409) or server errors cleanly
			showAlert("alert-box", err.message, "error");
			submitBtn.disabled = false;
			submitBtn.textContent = "Create Account";
		}
	});
});
