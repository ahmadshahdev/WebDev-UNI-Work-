// Single source of truth for your backend API URL.
// Change this to your live Render/Vercel URL after deployment.
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Shared fetch wrapper with consistent JSON parsing and error handling.
 */
async function apiRequest(endpoint, options = {}) {
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    };

    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        const message = data.error || `Request failed (${response.status})`;
        throw new Error(message);
    }

    return data;
}

// Reusable UI helpers
function showAlert(containerId, message, type = 'success') {
    const el = document.getElementById(containerId);
    if (!el) return;

    const styles =
        type === 'error'
            ? 'bg-orange-50 border-orange-300 text-orange-800'
            : 'bg-teal-50 border-teal-300 text-teal-800';

    el.className = `p-4 rounded-xl border text-sm font-medium animate-fade-in ${styles}`;
    el.textContent = message;
    el.classList.remove('hidden');

    setTimeout(() => {
        el.classList.add('hidden');
    }, 5000);
}

function formatDate(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function statusBadge(status) {
    const map = {
        open: 'bg-amber-50 text-amber-700 border-amber-200',
        claimed: 'bg-teal-50 text-teal-700 border-teal-200',
        returned: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        rejected: 'bg-red-50 text-red-700 border-red-200',
        lost: 'bg-orange-50 text-orange-700 border-orange-200',
        found: 'bg-teal-50 text-teal-700 border-teal-200',
    };
    const cls = map[status] || 'bg-slate-100 text-slate-600 border-slate-200';
    return `<span class="px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide rounded-full border ${cls}">${status}</span>`;
}

// Mobile hamburger menu toggle
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            const isOpen = !mobileMenu.classList.contains('hidden');
            menuBtn.setAttribute('aria-expanded', isOpen);
        });
    }
});