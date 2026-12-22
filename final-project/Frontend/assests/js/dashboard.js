document.addEventListener("DOMContentLoaded", () => {
	loadDashboard();
});

async function loadDashboard() {
	const claimsBody = document.getElementById("claims-table-body");
	const itemsBody = document.getElementById("items-table-body");

	try {
		const [items, claims] = await Promise.all([
			apiRequest("/items"),
			apiRequest("/claims"),
		]);

		// Update KPI cards
		document.getElementById("kpi-total-items").textContent = items.length;
		document.getElementById("kpi-open-items").textContent = items.filter(
			(i) => i.status === "open",
		).length;
		document.getElementById("kpi-pending-claims").textContent =
			claims.filter((c) => c.status === "pending").length;
		document.getElementById("kpi-returned-items").textContent =
			items.filter((i) => i.status === "returned").length;

		// Render Claims Table
		if (claims.length === 0) {
			claimsBody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-[#64748B]">No claims found.</td></tr>`;
		} else {
			claimsBody.innerHTML = claims
				.map(
					(cl) => `
                <tr class="border-t border-[#E2E8F0] hover:bg-[#F8FAFC]">
                    <td class="py-3 px-4 font-medium text-[#1E293B]">
                        <a href="item-detail.html?id=${cl.item_id}" class="hover:text-[#0D9488] underline-offset-2 hover:underline">
                            ${cl.item_title}
                        </a>
                    </td>
                    <td class="py-3 px-4 text-[#64748B]">${cl.claimant_name}</td>
                    <td class="py-3 px-4 text-[#64748B] max-w-xs truncate" title="${cl.proof_description}">${cl.proof_description}</td>
                    <td class="py-3 px-4">${statusBadge(cl.status)}</td>
                    <td class="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        ${
							cl.status === "pending"
								? `
                            <button onclick="updateClaim(${cl.id}, 'approved')"
                                    class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white transition">
                                Approve
                            </button>
                            <button onclick="updateClaim(${cl.id}, 'rejected')"
                                    class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#F97316] hover:bg-orange-600 text-white transition">
                                Reject
                            </button>
                        `
								: `
                            <button onclick="deleteClaim(${cl.id})"
                                    class="px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#E2E8F0] text-[#64748B] hover:border-red-300 hover:text-red-600 transition">
                                Delete
                            </button>
                        `
						}
                    </td>
                </tr>
            `,
				)
				.join("");
		}

		// Render Items Table
		if (items.length === 0) {
			itemsBody.innerHTML = `<tr><td colspan="5" class="py-8 text-center text-[#64748B]">No items found.</td></tr>`;
		} else {
			itemsBody.innerHTML = items
				.map(
					(item) => `
                <tr class="border-t border-[#E2E8F0] hover:bg-[#F8FAFC]">
                    <td class="py-3 px-4 font-medium text-[#1E293B]">
                        <a href="item-detail.html?id=${item.id}" class="hover:text-[#0D9488] hover:underline">
                            ${item.title}
                        </a>
                    </td>
                    <td class="py-3 px-4">${statusBadge(item.item_type)}</td>
                    <td class="py-3 px-4 text-[#64748B]">${item.category_name}</td>
                    <td class="py-3 px-4">${statusBadge(item.status)}</td>
                    <td class="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        ${
							item.status !== "returned"
								? `
                            <button onclick="markItemReturned(${item.id})"
                                    class="px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#5EEAD4]/40 hover:bg-[#5EEAD4] text-[#0F766E] transition">
                                Mark Returned
                            </button>
                        `
								: ""
						}
                        <a href="report.html?id=${item.id}"
                           class="inline-block px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#E2E8F0] text-[#1E293B] hover:border-[#0D9488] transition">
                            Edit
                        </a>
                        <button onclick="deleteItem(${item.id})"
                                class="px-2.5 py-1 text-xs font-semibold rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition">
                            Delete
                        </button>
                    </td>
                </tr>
            `,
				)
				.join("");
		}
	} catch (err) {
		showAlert(
			"alert-box",
			`Failed to load dashboard: ${err.message}`,
			"error",
		);
	}
}

async function updateClaim(id, status) {
	try {
		await apiRequest(`/claims/${id}`, {
			method: "PUT",
			body: JSON.stringify({ status }),
		});
		showAlert("alert-box", `Claim #${id} marked as ${status}.`, "success");
		loadDashboard();
	} catch (err) {
		showAlert("alert-box", err.message, "error");
	}
}

async function deleteClaim(id) {
	if (!confirm("Delete this claim record?")) return;
	try {
		await apiRequest(`/claims/${id}`, { method: "DELETE" });
		showAlert("alert-box", "Claim deleted successfully.", "success");
		loadDashboard();
	} catch (err) {
		showAlert("alert-box", err.message, "error");
	}
}

async function markItemReturned(id) {
	try {
		await apiRequest(`/items/${id}`, {
			method: "PUT",
			body: JSON.stringify({ status: "returned" }),
		});
		showAlert("alert-box", `Item #${id} marked as returned.`, "success");
		loadDashboard();
	} catch (err) {
		showAlert("alert-box", err.message, "error");
	}
}

async function deleteItem(id) {
	if (!confirm("Delete this item and all its claims? This cannot be undone."))
		return;
	try {
		await apiRequest(`/items/${id}`, { method: "DELETE" });
		showAlert("alert-box", "Item deleted successfully.", "success");
		loadDashboard();
	} catch (err) {
		showAlert("alert-box", err.message, "error");
	}
}
