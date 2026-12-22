document.addEventListener("DOMContentLoaded", async () => {
	const params = new URLSearchParams(window.location.search);
	const itemId = params.get("id");

	const detailContainer = document.getElementById("item-detail-container");
	const claimsList = document.getElementById("item-claims-list");
	const claimForm = document.getElementById("claim-form");
	const claimantSelect = document.getElementById("claimant_id");

	if (!itemId) {
		if (detailContainer) {
			detailContainer.innerHTML = `<p class="text-orange-600 font-medium">No item ID provided. <a href="items.html" class="underline text-[#0D9488]">Browse items</a>.</p>`;
		}
		return;
	}

	// Load users for the claimant dropdown
	if (claimantSelect) {
		try {
			const users = await apiRequest("/users");
			users.forEach((user) => {
				const opt = document.createElement("option");
				opt.value = user.id;
				opt.textContent = `${user.full_name} (${user.email})`;
				claimantSelect.appendChild(opt);
			});
		} catch (err) {
			showAlert(
				"alert-box",
				`Could not load users: ${err.message}`,
				"error",
			);
		}
	}

	async function loadItemDetails() {
		try {
			const item = await apiRequest(`/items/${itemId}`);
			detailContainer.innerHTML = `
                <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div class="flex items-center gap-2">
                        ${statusBadge(item.item_type)}
                        ${statusBadge(item.status)}
                        <span class="text-xs font-semibold text-[#0D9488] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                            ${item.category_name}
                        </span>
                    </div>
                    <a href="report.html?id=${item.id}"
                       class="px-3 py-1.5 text-sm font-semibold rounded-lg border border-[#E2E8F0] text-[#1E293B] hover:border-[#0D9488] hover:text-[#0D9488] transition">
                        Edit Item
                    </a>
                </div>

                <h1 class="text-2xl sm:text-3xl font-bold text-[#1E293B]">${item.title}</h1>
                <p class="mt-4 text-[#64748B] leading-relaxed">${item.description}</p>

                <div class="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#E2E8F0] text-sm">
                    <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                        <p class="text-xs font-semibold uppercase text-[#64748B]">Location</p>
                        <p class="text-[#1E293B] font-medium mt-1">${item.location}</p>
                    </div>
                    <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                        <p class="text-xs font-semibold uppercase text-[#64748B]">Date Reported</p>
                        <p class="text-[#1E293B] font-medium mt-1">${formatDate(item.event_date)}</p>
                    </div>
                    <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                        <p class="text-xs font-semibold uppercase text-[#64748B]">Reported By</p>
                        <p class="text-[#1E293B] font-medium mt-1">${item.reporter_name}</p>
                    </div>
                    <div class="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
                        <p class="text-xs font-semibold uppercase text-[#64748B]">Contact</p>
                        <p class="text-[#1E293B] font-medium mt-1">${item.reporter_email}${item.reporter_phone ? ` · ${item.reporter_phone}` : ""}</p>
                    </div>
                </div>
            `;
		} catch (err) {
			detailContainer.innerHTML = `<p class="text-orange-600">${err.message}</p>`;
		}
	}

	async function loadItemClaims() {
		if (!claimsList) return;
		try {
			const claims = await apiRequest(`/claims?item_id=${itemId}`);
			if (claims.length === 0) {
				claimsList.innerHTML = `<p class="text-sm text-[#64748B]">No claims submitted for this item yet.</p>`;
				return;
			}
			claimsList.innerHTML = claims
				.map(
					(cl) => `
                <div class="p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <p class="font-semibold text-sm text-[#1E293B]">${cl.claimant_name}</p>
                        ${statusBadge(cl.status)}
                    </div>
                    <p class="text-sm text-[#64748B]">${cl.proof_description}</p>
                    <p class="text-xs text-[#64748B] mt-2">Submitted ${formatDate(cl.created_at)}</p>
                </div>
            `,
				)
				.join("");
		} catch (err) {
			claimsList.innerHTML = `<p class="text-sm text-orange-600">${err.message}</p>`;
		}
	}

	// Handle claim submission
	claimForm?.addEventListener("submit", async (e) => {
		e.preventDefault();
		const claimant_id = Number(claimantSelect.value);
		const proof_description = document
			.getElementById("proof_description")
			.value.trim();

		if (!claimant_id) {
			return showAlert(
				"alert-box",
				"Please select your name from the dropdown.",
				"error",
			);
		}
		if (proof_description.length < 10) {
			return showAlert(
				"alert-box",
				"Please provide at least 10 characters describing proof of ownership.",
				"error",
			);
		}

		const btn = document.getElementById("claim-submit-btn");
		btn.disabled = true;
		btn.textContent = "Submitting...";

		try {
			await apiRequest("/claims", {
				method: "POST",
				body: JSON.stringify({
					item_id: Number(itemId),
					claimant_id,
					proof_description,
				}),
			});
			showAlert(
				"alert-box",
				"Claim submitted! An admin will review it shortly.",
				"success",
			);
			claimForm.reset();
			await loadItemClaims();
		} catch (err) {
			showAlert("alert-box", err.message, "error");
		} finally {
			btn.disabled = false;
			btn.textContent = "Submit Claim";
		}
	});

	await Promise.all([loadItemDetails(), loadItemClaims()]);
});
