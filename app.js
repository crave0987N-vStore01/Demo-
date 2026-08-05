/**
 * CeylonHost - Main Application Script
 * Firebase Realtime Database integration + UI helpers
 */

import {
  db, ref, push, set, update, remove, onValue, get, query, orderByChild, limitToLast
} from './firebase-config.js';

// ========== Toast Notifications ==========
export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer') || createToastContainer();
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'alert');
  toast.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function createToastContainer() {
  const c = document.createElement('div');
  c.className = 'toast-container';
  c.id = 'toastContainer';
  document.body.appendChild(c);
  return c;
}

// ========== Mobile Nav ==========
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('mainNav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
  }

  // Hero search
  const heroSearch = document.getElementById('heroSearch');
  if (heroSearch) {
    heroSearch.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = heroSearch.q.value.trim();
      const cat = heroSearch.category.value;
      let url = 'pages/venues.html';
      if (cat === 'restaurants') url = 'pages/restaurants.html';
      else if (cat === 'events') url = 'pages/events.html';
      else if (cat === 'travel') url = 'pages/travel.html';
      else if (cat && cat !== 'venues') url = `pages/services.html?cat=${cat}`;
      if (q) url += (url.includes('?') ? '&' : '?') + `q=${encodeURIComponent(q)}`;
      window.location.href = url;
    });
  }

  // Load featured content
  loadFeaturedVenues();
  loadFeaturedServices();
});

// ========== Default Seed Data (used when DB empty) ==========
const DEFAULT_VENUES = [
  {
    id: 'v1',
    name: 'Cinnamon Grand Ballroom',
    category: 'Wedding Venue',
    location: 'Colombo 03',
    district: 'Colombo',
    capacity: '800 guests',
    price: 'From LKR 450,000',
    rating: 4.9,
    reviews: 128,
    badge: 'Featured',
    description: 'Luxury 5-star hotel ballroom with elegant interiors, gourmet catering and full event support.',
    image: 'gradient1'
  },
  {
    id: 'v2',
    name: 'Jetwing Lagoon Wedding Pavilion',
    category: 'Wedding Venue',
    location: 'Negombo',
    district: 'Gampaha',
    capacity: '350 guests',
    price: 'From LKR 320,000',
    rating: 4.8,
    reviews: 96,
    badge: 'Popular',
    description: 'Scenic lagoon-side outdoor pavilion perfect for tropical destination weddings.',
    image: 'gradient2'
  },
  {
    id: 'v3',
    name: 'Earl\'s Regency Grand Hall',
    category: 'Wedding Venue',
    location: 'Kandy',
    district: 'Kandy',
    capacity: '500 guests',
    price: 'From LKR 280,000',
    rating: 4.7,
    reviews: 84,
    badge: null,
    description: 'Hill-country elegance with mountain views and traditional Sri Lankan hospitality.',
    image: 'gradient3'
  },
  {
    id: 'v4',
    name: 'Amari Galle Ballroom',
    category: 'Wedding Venue',
    location: 'Galle',
    district: 'Galle',
    capacity: '400 guests',
    price: 'From LKR 380,000',
    rating: 4.9,
    reviews: 72,
    badge: 'Luxury',
    description: 'Coastal luxury venue with ocean views and world-class service.',
    image: 'gradient4'
  }
];

const DEFAULT_SERVICES = [
  {
    id: 's1',
    name: 'Eternal Moments Photography',
    category: 'Photographer',
    location: 'Colombo',
    price: 'From LKR 85,000',
    rating: 4.9,
    reviews: 210,
    experience: '12 years',
    badge: 'Top Rated',
    description: 'Award-winning wedding photography with cinematic storytelling.'
  },
  {
    id: 's2',
    name: 'Blissful Weddings Lanka',
    category: 'Wedding Planner',
    location: 'Colombo & Island-wide',
    price: 'From LKR 150,000',
    rating: 4.8,
    reviews: 156,
    experience: '15 years',
    badge: 'Featured',
    description: 'Full & partial wedding planning, destination and traditional ceremonies.'
  },
  {
    id: 's3',
    name: 'Floral Elegance Decor',
    category: 'Decorator',
    location: 'Colombo',
    price: 'From LKR 120,000',
    rating: 4.7,
    reviews: 98,
    experience: '10 years',
    badge: null,
    description: 'Luxury floral decorations, stage setups and complete venue transformations.'
  },
  {
    id: 's4',
    name: 'CineStory Films',
    category: 'Videographer',
    location: 'Island-wide',
    price: 'From LKR 95,000',
    rating: 4.9,
    reviews: 134,
    experience: '8 years',
    badge: 'Popular',
    description: 'Cinematic wedding films, drone coverage and same-day highlights.'
  }
];

// ========== Render Helpers ==========
function getGradient(seed) {
  const gradients = [
    'linear-gradient(135deg, #0d7377, #14919b)',
    'linear-gradient(135deg, #095456, #0d7377)',
    'linear-gradient(135deg, #1a1a2e, #0d7377)',
    'linear-gradient(135deg, #c9a227, #0d7377)',
    'linear-gradient(135deg, #14919b, #c9a227)'
  ];
  const i = typeof seed === 'string' ? seed.length % gradients.length : (seed || 0) % gradients.length;
  return gradients[i];
}

export function renderListingCard(item, type = 'venue') {
  const badge = item.badge ? `<span class="listing-badge">${item.badge}</span>` : '';
  const rating = item.rating ? `
    <div class="listing-rating">
      <svg width="14" height="14" fill="currentColor" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
      ${item.rating} (${item.reviews || 0})
    </div>` : '';
  
  const detailUrl = type === 'venue' 
    ? `pages/venue-detail.html?id=${item.id}` 
    : `pages/service-detail.html?id=${item.id}`;

  return `
    <article class="listing-card">
      <div class="listing-image" style="background: ${getGradient(item.id || item.name)};">
        ${badge}
        <button class="listing-fav" aria-label="Save to favourites" data-id="${item.id}">
          <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg>
        </button>
      </div>
      <div class="listing-body">
        <span class="listing-category">${item.category || type}</span>
        <h3 class="listing-title"><a href="${detailUrl}">${item.name}</a></h3>
        <div class="listing-location">
          <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>
          ${item.location || item.district || 'Sri Lanka'}
        </div>
        <div class="listing-meta">
          ${rating}
          ${item.capacity ? `<span>${item.capacity}</span>` : ''}
          ${item.experience ? `<span>${item.experience}</span>` : ''}
        </div>
        <div class="listing-price">
          <strong>${item.price || 'Contact for price'}</strong>
          <a href="${detailUrl}" class="btn btn-primary btn-sm">View</a>
        </div>
      </div>
    </article>
  `;
}

async function loadFeaturedVenues() {
  const container = document.getElementById('featuredVenues');
  if (!container) return;

  try {
    const snap = await get(query(ref(db, 'venues'), limitToLast(4)));
    let venues = [];
    if (snap.exists()) {
      snap.forEach(child => {
        venues.push({ id: child.key, ...child.val() });
      });
      venues = venues.reverse();
    }
    if (venues.length === 0) venues = DEFAULT_VENUES;
    container.innerHTML = venues.map(v => renderListingCard(v, 'venue')).join('');
  } catch (err) {
    console.warn('Firebase load failed, using defaults', err);
    container.innerHTML = DEFAULT_VENUES.map(v => renderListingCard(v, 'venue')).join('');
  }
}

async function loadFeaturedServices() {
  const container = document.getElementById('featuredServices');
  if (!container) return;

  try {
    const snap = await get(query(ref(db, 'services'), limitToLast(4)));
    let services = [];
    if (snap.exists()) {
      snap.forEach(child => {
        services.push({ id: child.key, ...child.val() });
      });
      services = services.reverse();
    }
    if (services.length === 0) services = DEFAULT_SERVICES;
    container.innerHTML = services.map(s => renderListingCard(s, 'service')).join('');
  } catch (err) {
    console.warn('Firebase load failed, using defaults', err);
    container.innerHTML = DEFAULT_SERVICES.map(s => renderListingCard(s, 'service')).join('');
  }
}

// ========== Form Submission Helper ==========
export async function submitToFirebase(path, data) {
  try {
    const newRef = push(ref(db, path));
    await set(newRef, {
      ...data,
      createdAt: new Date().toISOString(),
      status: 'pending'
    });
    return { success: true, id: newRef.key };
  } catch (err) {
    console.error('Firebase submit error:', err);
    return { success: false, error: err.message };
  }
}

// ========== Inquiry Form Handler (reusable) ==========
export function initInquiryForm(formId, path = 'inquiries') {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type="submit"]');
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.innerHTML = '<span class="loader"></span> Sending...';

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    // Basic validation
    if (!data.name || !data.email || !data.phone) {
      showToast('Please fill all required fields', 'error');
      btn.disabled = false;
      btn.textContent = originalText;
      return;
    }

    const result = await submitToFirebase(path, data);
    if (result.success) {
      showToast('Inquiry sent successfully! We will contact you soon.');
      form.reset();
    } else {
      showToast('Failed to send. Please try again.', 'error');
    }
    btn.disabled = false;
    btn.textContent = originalText;
  });
}

// ========== Favourites (session based for simplicity, can sync to Firebase) ==========
document.addEventListener('click', (e) => {
  const fav = e.target.closest('.listing-fav');
  if (fav) {
    fav.classList.toggle('active');
    showToast(fav.classList.contains('active') ? 'Saved to favourites' : 'Removed from favourites');
  }
});

// Export for other pages
export { DEFAULT_VENUES, DEFAULT_SERVICES, getGradient };
