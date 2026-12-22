document.addEventListener("DOMContentLoaded", () => {
	const itemsGrid = document.getElementById("items-grid");
	const recentGrid = document.getElementById("recent-items-grid");

	// If on index.html (Home page)
	if (recentGrid) {
		loadHomeStatsAndRecent(recentGrid);
	}

	// If on items.html (Browse / Search / Filter page)
	if (itemsGrid) {
		initItemsPage(itemsGrid);
	}
});

async function loadHomeStatsAndRecent(container) {
	try {
		const items = await apiRequest("/items");

		// Update hero stats if elements exist
		const totalEl = document.getElementById("stat-total");
		const openEl = document.getElementById("stat-open");
		const returnedEl = document.getElementById("stat-returned");

		if (totalEl) totalEl.textContent = items.length;
		if (openEl)
			openEl.textContent = items.filter(
				(i) => i.status === "open",
			).length;
		if (returnedEl)
			returnedEl.textContent = items.filter(
				(i) => i.status === "returned",
			).length;

		// Show latest 6 items on Home
		const recent = items.slice(0, 6);
		renderItemCards(container, recent);
	} catch (err) {
		container.innerHTML = `<p class="col-span-full text-center text-orange-600 py-8">${err.message}</p>`;
	}
}

async function initItemsPage(container) {
	const searchInput = document.getElementById("filter-search");
	const typeSelect = document.getElementById("filter-type");
	const categorySelect = document.getElementById("filter-category");
	const statusSelect = document.getElementById("filter-status");
	const resetBtn = document.getElementById("filter-reset");
	const countLabel = document.getElementById("results-count");

	// Populate category dropdown from PostgreSQL
	if (categorySelect) {
		try {
			const categories = await apiRequest("/categories");
			categories.forEach((cat) => {
				const option = document.createElement("option");
				option.value = cat.id;
				option.textContent = cat.name;
				categorySelect.appendChild(option);
			});
		} catch (err) {
			showAlert(
				"alert-box",
				`Could not load categories: ${err.message}`,
				"error",
			);
		}
	}

	async function fetchAndRender() {
		const params = new URLSearchParams();
		if (searchInput?.value.trim())
			params.append("search", searchInput.value.trim());
		if (typeSelect?.value) params.append("type", typeSelect.value);
		if (categorySelect?.value)
			params.append("category_id", categorySelect.value);
		if (statusSelect?.value) params.append("status", statusSelect.value);

		container.innerHTML = `<p class="col-span-full text-center text-[#64748B] py-10">Loading items...</p>`;

		try {
			const query = params.toString() ? `?${params.toString()}` : "";
			const items = await apiRequest(`/items${query}`);

			if (countLabel) {
				countLabel.textContent = `${items.length} item${items.length === 1 ? "" : "s"} found`;
			}

			renderItemCards(container, items);
		} catch (err) {
			showAlert("alert-box", err.message, "error");
			container.innerHTML = `<p class="col-span-full text-center text-orange-600 py-8">${err.message}</p>`;
		}
	}

	// Event listeners
	let debounceTimer;
	searchInput?.addEventListener("input", () => {
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(fetchAndRender, 300);
	});
	typeSelect?.addEventListener("change", fetchAndRender);
	categorySelect?.addEventListener("change", fetchAndRender);
	statusSelect?.addEventListener("change", fetchAndRender);
	resetBtn?.addEventListener("click", () => {
		if (searchInput) searchInput.value = "";
		if (typeSelect) typeSelect.value = "";
		if (categorySelect) categorySelect.value = "";
		if (statusSelect) statusSelect.value = "";
		fetchAndRender();
	});

	// Initial load
	fetchAndRender();
}

function renderItemCards(container, items) {
	if (!items || items.length === 0) {
		container.innerHTML = `
            <div class="col-span-full text-center py-12 bg-white border border-[#E2E8F0] rounded-2xl">
                <p class="text-[#1E293B] font-semibold">No matching items found</p>
                <p class="text-sm text-[#64748B] mt-1">Try adjusting your filters or report a new item.</p>
            </div>
        `;
		return;
	}

	container.innerHTML = items
		.map(
			(item) => `
        <article class="reclaim-card rounded-2xl p-5 flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between gap-2 mb-3">
                    ${statusBadge(item.item_type)}
                    ${statusBadge(item.status)}
                </div>
                <h3 class="text-lg font-bold text-[#1E293B] line-clamp-1">${escapeHtml(item.title)}</h3>
                <p class="text-xs font-medium text-[#0D9488] mt-1">${escapeHtml(item.category_name)}</p>
                <p class="text-sm text-[#64748B] mt-2 line-clamp-2">${escapeHtml(item.description)}</p>
            </div>

            <div class="mt-4 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
                <div class="space-y-0.5">
                    <p class="truncate max-w-[170px]">📍 ${escapeHtml(item.location)}</p>
                    <p>📅 ${formatDate(item.event_date)}</p>
                </div>
                <a href="item-detail.html?id=${item.id}"
                   class="px-3 py-1.5 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold transition">
                    View
                </a>
            </div>
        </article>
    `,
		)
		.join("");
}

function escapeHtml(text) {
	if (!text) return "";
	return String(text)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}
