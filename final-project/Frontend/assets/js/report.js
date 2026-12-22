document.addEventListener("DOMContentLoaded", async () => {
	const form = document.getElementById("item-form");
	if (!form) return;

	const params = new URLSearchParams(window.location.search);
	const editId = params.get("id");

	const pageTitle = document.getElementById("form-title");
	const submitBtn = document.getElementById("submit-btn");
	const userSelect = document.getElementById("user_id");
	const categorySelect = document.getElementById("category_id");
	const statusWrapper = document.getElementById("status-wrapper");
	const statusSelect = document.getElementById("status");

	// Load dropdown options (users & categories)
	try {
		const [users, categories] = await Promise.all([
			apiRequest("/users"),
			apiRequest("/categories"),
		]);

		users.forEach((user) => {
			const opt = document.createElement("option");
			opt.value = user.id;
			opt.textContent = `${user.full_name} (${user.role})`;
			userSelect.appendChild(opt);
		});

		categories.forEach((cat) => {
			const opt = document.createElement("option");
			opt.value = cat.id;
			opt.textContent = cat.name;
			categorySelect.appendChild(opt);
		});
	} catch (err) {
		showAlert(
			"alert-box",
			`Failed to load form options: ${err.message}`,
			"error",
		);
	}

	// If Edit mode, fetch existing item & pre-fill form
	if (editId) {
		if (pageTitle) pageTitle.textContent = "Edit Item Report";
		if (submitBtn) submitBtn.textContent = "Save Changes";
		if (statusWrapper) statusWrapper.classList.remove("hidden");

		try {
			const item = await apiRequest(`/items/${editId}`);
			document.getElementById("title").value = item.title;
			document.getElementById("item_type").value = item.item_type;
			document.getElementById("category_id").value = item.category_id;
			document.getElementById("user_id").value = item.user_id;
			document.getElementById("user_id").disabled = true;
			document.getElementById("location").value = item.location;
			document.getElementById("event_date").value =
				item.event_date?.split("T")[0] || "";
			document.getElementById("description").value = item.description;
			if (statusSelect) statusSelect.value = item.status;
		} catch (err) {
			showAlert(
				"alert-box",
				`Could not load item: ${err.message}`,
				"error",
			);
		}
	} else {
		// Default date to today for new reports
		const dateInput = document.getElementById("event_date");
		if (dateInput && !dateInput.value) {
			dateInput.value = new Date().toISOString().split("T")[0];
		}
	}

	// Handle form submit (client-side validation + POST/PUT)
	form.addEventListener("submit", async (e) => {
		e.preventDefault();

		const payload = {
			title: document.getElementById("title").value.trim(),
			item_type: document.getElementById("item_type").value,
			category_id: Number(document.getElementById("category_id").value),
			location: document.getElementById("location").value.trim(),
			event_date: document.getElementById("event_date").value,
			description: document.getElementById("description").value.trim(),
		};

		if (!editId) {
			payload.user_id = Number(document.getElementById("user_id").value);
		} else if (statusSelect) {
			payload.status = statusSelect.value;
		}

		// Client-side validation
		if (!payload.title || payload.title.length < 3) {
			return showAlert(
				"alert-box",
				"Title must be at least 3 characters long.",
				"error",
			);
		}
		if (!payload.category_id || (!editId && !payload.user_id)) {
			return showAlert(
				"alert-box",
				"Please select both a reporter and a category.",
				"error",
			);
		}
		if (!payload.location || !payload.event_date || !payload.description) {
			return showAlert(
				"alert-box",
				"Please fill in all required fields.",
				"error",
			);
		}

		submitBtn.disabled = true;
		submitBtn.textContent = editId ? "Saving..." : "Submitting...";

		try {
			if (editId) {
				await apiRequest(`/items/${editId}`, {
					method: "PUT",
					body: JSON.stringify(payload),
				});
				showAlert(
					"alert-box",
					"Item updated successfully! Redirecting...",
					"success",
				);
				setTimeout(() => {
					window.location.href = `item-detail.html?id=${editId}`;
				}, 1000);
			} else {
				const created = await apiRequest("/items", {
					method: "POST",
					body: JSON.stringify(payload),
				});
				showAlert(
					"alert-box",
					"Report submitted successfully! Redirecting...",
					"success",
				);
				setTimeout(() => {
					window.location.href = `item-detail.html?id=${created.id}`;
				}, 1000);
			}
		} catch (err) {
			showAlert("alert-box", err.message, "error");
			submitBtn.disabled = false;
			submitBtn.textContent = editId ? "Save Changes" : "Submit Report";
		}
	});
});
