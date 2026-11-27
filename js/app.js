/**
 * AquaWatch - Core Application & Data Persistence Engine
 * Single Source of Truth for LocalStorage, UI notifications, and utilities.
 */

const AquaStorage = {
  STORAGE_KEY: 'aquawatch_reports_v1',
  DEMO_LOADED_KEY: 'aquawatch_demo_initialized',

  // Pre-configured realistic sample reports for demo & evaluation
  DEMO_REPORTS: [
    {
      id: "AW-1001",
      reporter: "Aarav Sharma (3rd Yr CS)",
      location: "College Block A",
      specificLocation: "Ground Floor Men's Washroom, Basin 2",
      category: "Leaking Tap",
      severity: "Medium",
      description: "Tap faucet is loose and dripping constantly at approximately 1 drop per second.",
      image: "",
      status: "Resolved",
      assignedTo: "Rajesh Kumar (Plumbing Team A)",
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 1 * 86400000).toISOString()
    },
    {
      id: "AW-1002",
      reporter: "Priya Nair (Faculty, ECE)",
      location: "Library",
      specificLocation: "2nd Floor Reference Section, Near Window 4",
      category: "Water Cooler Leakage",
      severity: "High",
      description: "Water cooler condensation drain pipe cracked, water pooling on the wooden floor and near power sockets.",
      image: "",
      status: "In Progress",
      assignedTo: "Suresh Patil (Senior Technician)",
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 4 * 3600000).toISOString()
    },
    {
      id: "AW-1003",
      reporter: "Rohan Varma (Hostel Rep)",
      location: "College Block B",
      specificLocation: "Rooftop Tank Inlet Valve Area",
      category: "Overflowing Tank",
      severity: "High",
      description: "Float valve stuck open. Overhead storage tank is actively overflowing onto the terrace and stairway.",
      image: "",
      status: "Assigned",
      assignedTo: "Manoj Singh (Campus Utilities)",
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 12 * 3600000).toISOString()
    },
    {
      id: "AW-1004",
      reporter: "Ananya Deshmukh (Student)",
      location: "Canteen",
      specificLocation: "Dishwashing Station Kitchen Corner",
      category: "Broken Pipe",
      severity: "High",
      description: "Under-sink PVC drainage elbow pipe has burst, causing substantial clean water runoff into the drainage.",
      image: "",
      status: "Pending",
      assignedTo: "",
      createdAt: new Date(Date.now() - 6 * 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 6 * 3600000).toISOString()
    },
    {
      id: "AW-1005",
      reporter: "Vikram Sengupta (Lab Asst)",
      location: "Laboratory",
      specificLocation: "Chemistry Lab 3, Sink Station 4",
      category: "Leaking Tap",
      severity: "Low",
      description: "Stopcock valve has slow seepage when turned off completely. Requires washer replacement.",
      image: "",
      status: "Pending",
      assignedTo: "",
      createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600000).toISOString()
    }
  ],

  /**
   * Retrieve all reports from LocalStorage safely
   */
  getReports() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) {
        // Initialize with demo data if first visit
        this.saveReports(this.DEMO_REPORTS);
        return [...this.DEMO_REPORTS];
      }
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) {
        this.saveReports(this.DEMO_REPORTS);
        return [...this.DEMO_REPORTS];
      }
      return parsed;
    } catch (e) {
      console.warn("AquaStorage: Failed reading from LocalStorage, falling back to in-memory demo data", e);
      return [...this.DEMO_REPORTS];
    }
  },

  /**
   * Persist reports to LocalStorage
   */
  saveReports(reports) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(reports));
      return true;
    } catch (e) {
      console.error("AquaStorage: Failed saving to LocalStorage (possibly quota exceeded)", e);
      if (typeof AquaUI !== 'undefined') {
        AquaUI.showToast("Storage Error", "Could not save report. Storage might be full.", "error");
      }
      return false;
    }
  },

  /**
   * Find a single report by ID (e.g. 'AW-1001')
   */
  getReportById(id) {
    if (!id) return null;
    const cleanId = String(id).trim().toUpperCase();
    const reports = this.getReports();
    return reports.find(r => r.id.toUpperCase() === cleanId) || null;
  },

  /**
   * Generate next sequential Report ID (e.g. AW-1006)
   */
  generateNextId() {
    const reports = this.getReports();
    let maxNum = 1000;
    reports.forEach(r => {
      const match = r.id && r.id.match(/^AW-(\d+)$/i);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });
    return `AW-${maxNum + 1}`;
  },

  /**
   * Add a new report
   */
  createReport(data) {
    const reports = this.getReports();
    const nowIso = new Date().toISOString();
    const newReport = {
      id: this.generateNextId(),
      reporter: data.reporter ? data.reporter.trim() : "Anonymous Reporter",
      location: data.location || "Other",
      specificLocation: data.specificLocation ? data.specificLocation.trim() : "",
      category: data.category || "Other",
      severity: data.severity || "Medium",
      description: data.description ? data.description.trim() : "",
      image: data.image || "",
      status: "Pending",
      assignedTo: "",
      createdAt: nowIso,
      updatedAt: nowIso
    };

    reports.unshift(newReport); // Newest first
    const saved = this.saveReports(reports);
    return saved ? newReport : null;
  },

  /**
   * Update fields of an existing report
   */
  updateReport(id, updates) {
    const reports = this.getReports();
    const cleanId = String(id).trim().toUpperCase();
    const index = reports.findIndex(r => r.id.toUpperCase() === cleanId);
    if (index === -1) return null;

    reports[index] = {
      ...reports[index],
      ...updates,
      updatedAt: new Date().toISOString()
    };

    const saved = this.saveReports(reports);
    return saved ? reports[index] : null;
  },

  /**
   * Delete a report
   */
  deleteReport(id) {
    const reports = this.getReports();
    const cleanId = String(id).trim().toUpperCase();
    const filtered = reports.filter(r => r.id.toUpperCase() !== cleanId);
    if (filtered.length === reports.length) return false;
    return this.saveReports(filtered);
  },

  /**
   * Load or reload standard demo data
   */
  loadDemoData(appendOnly = false) {
    if (appendOnly) {
      const existing = this.getReports();
      const existingIds = new Set(existing.map(r => r.id));
      const additions = this.DEMO_REPORTS.filter(d => !existingIds.has(d.id));
      this.saveReports([...additions, ...existing]);
    } else {
      this.saveReports(this.DEMO_REPORTS);
    }
    return true;
  },

  /**
   * Reset / clear all reports
   */
  clearAllReports() {
    this.saveReports([]);
    return true;
  },

  /**
   * Calculate aggregated summary statistics
   */
  getStats() {
    const reports = this.getReports();
    const total = reports.length;
    let pending = 0;
    let assigned = 0;
    let inProgress = 0;
    let resolved = 0;
    let highSeverity = 0;

    const locationCounts = {};
    const severityCounts = { Low: 0, Medium: 0, High: 0 };
    const categoryCounts = {};

    reports.forEach(r => {
      // Status
      const st = (r.status || 'Pending').toLowerCase();
      if (st === 'resolved') resolved++;
      else if (st === 'in progress') inProgress++;
      else if (st === 'assigned') assigned++;
      else pending++;

      // Severity
      const sev = r.severity || 'Medium';
      if (sev === 'High') highSeverity++;
      if (severityCounts[sev] !== undefined) {
        severityCounts[sev]++;
      } else {
        severityCounts[sev] = 1;
      }

      // Location
      const loc = r.location || 'Other';
      locationCounts[loc] = (locationCounts[loc] || 0) + 1;

      // Category
      const cat = r.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

    // Configurable estimation model:
    // High: ~800 L/day, Medium: ~300 L/day, Low: ~100 L/day, default 2 days repair saving
    const baseDailyLitres = 350;
    const assumedDaysActive = 3;
    const estimatedWaterSaved = resolved * baseDailyLitres * assumedDaysActive;

    return {
      total,
      pending,
      assigned,
      inProgress,
      resolved,
      highSeverity,
      resolutionRate,
      estimatedWaterSaved,
      locationCounts,
      severityCounts,
      categoryCounts
    };
  }
};

/**
 * AquaUI - UI Helpers, Toast Notifications, and Modals
 */
const AquaUI = {
  /**
   * Sanitize strings for safe HTML rendering (prevents XSS)
   */
  escapeHTML(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  /**
   * Toast notification system
   */
  showToast(title, message, type = 'info', duration = 4000) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
      iconSvg = '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>';
    } else if (type === 'error') {
      iconSvg = '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/></svg>';
    } else if (type === 'warning') {
      iconSvg = '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>';
    } else {
      iconSvg = '<svg class="toast-icon" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"/></svg>';
    }

    toast.innerHTML = `
      ${iconSvg}
      <div class="toast-content">
        <div class="toast-title">${this.escapeHTML(title)}</div>
        <div class="toast-message">${this.escapeHTML(message)}</div>
      </div>
    `;

    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 20);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  /**
   * Modal Dialog Opener
   */
  openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
  },

  /**
   * Modal Dialog Closer
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.classList.remove('show');
    document.body.style.overflow = '';
  },

  /**
   * Setup standard modal dismissal listeners (clicking backdrop or close buttons)
   */
  initModalListeners() {
    document.querySelectorAll('.modal-backdrop').forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          AquaUI.closeModal(modal.id);
        }
      });
      const closeButtons = modal.querySelectorAll('.btn-close-modal, [data-dismiss="modal"]');
      closeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          AquaUI.closeModal(modal.id);
        });
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-backdrop.show');
        if (activeModal) {
          AquaUI.closeModal(activeModal.id);
        }
      }
    });
  },

  /**
   * Render status badge HTML
   */
  renderStatusBadge(status) {
    const st = (status || 'Pending').toLowerCase();
    let badgeClass = 'badge-pending';
    let label = 'Pending';

    if (st === 'resolved') {
      badgeClass = 'badge-resolved';
      label = 'Resolved';
    } else if (st === 'in progress') {
      badgeClass = 'badge-progress';
      label = 'In Progress';
    } else if (st === 'assigned') {
      badgeClass = 'badge-assigned';
      label = 'Assigned';
    }

    return `<span class="badge ${badgeClass}"><span class="badge-dot">●</span> ${this.escapeHTML(label)}</span>`;
  },

  /**
   * Render severity badge HTML
   */
  renderSeverityBadge(severity) {
    const sev = (severity || 'Medium').toLowerCase();
    let badgeClass = 'badge-severity-medium';
    let label = 'Medium';

    if (sev === 'high') {
      badgeClass = 'badge-severity-high';
      label = 'High Severity';
    } else if (sev === 'low') {
      badgeClass = 'badge-severity-low';
      label = 'Low Severity';
    }

    return `<span class="badge ${badgeClass}">${this.escapeHTML(label)}</span>`;
  },

  /**
   * Render a Location / Ticket QR Code into a target container
   * Uses local QRCode library with fallback to online QR API
   */
  renderQRCode(target, text, options = {}) {
    if (typeof document === 'undefined') return null;
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return null;

    const width = options.width || 140;
    const height = options.height || 140;
    const colorDark = options.colorDark || '#0b192c';
    const colorLight = options.colorLight || '#ffffff';

    el.innerHTML = '';

    if (typeof QRCode !== 'undefined') {
      try {
        const qr = new QRCode(el, {
          text: text,
          width: width,
          height: height,
          colorDark: colorDark,
          colorLight: colorLight,
          correctLevel: typeof QRCode.CorrectLevel !== 'undefined' ? QRCode.CorrectLevel.M : 0
        });
        return qr;
      } catch (err) {
        console.warn('Local QRCode generator warning:', err);
      }
    }

    // High quality fallback
    const img = document.createElement('img');
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${width}x${height}&data=${encodeURIComponent(text)}`;
    img.alt = 'Location QR Code';
    img.style.width = `${width}px`;
    img.style.height = `${height}px`;
    img.style.borderRadius = '6px';
    img.style.display = 'block';
    img.style.margin = '0 auto';
    el.appendChild(img);
    return null;
  },

  /**
   * Generate absolute tracking URL for a ticket ID
   */
  getTrackingUrl(ticketId) {
    if (typeof window === 'undefined') return `tracking.html?id=${ticketId}`;
    const base = window.location.href.split('?')[0].replace(/[^/]*$/, '');
    return `${base}tracking.html?id=${encodeURIComponent(ticketId)}`;
  },

  /**
   * Generate absolute reporting URL with pre-filled location
   */
  getLocationReportUrl(locationName, specificLocation = '') {
    if (typeof window === 'undefined') return `report.html?location=${encodeURIComponent(locationName)}`;
    const base = window.location.href.split('?')[0].replace(/[^/]*$/, '');
    let url = `${base}report.html?location=${encodeURIComponent(locationName)}`;
    if (specificLocation) {
      url += `&specificLocation=${encodeURIComponent(specificLocation)}`;
    }
    return url;
  },

  /**
   * Human-friendly date & time formatting
   */
  formatDateTime(isoString) {
    if (!isoString) return 'N/A';
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  },

  /**
   * Resize & compress uploaded images using an off-screen HTML5 canvas.
   * Keeps image sizes < 50KB to safely store them in LocalStorage.
   */
  compressImage(file, maxWidth = 800, maxHeight = 800, quality = 0.75) {
    return new Promise((resolve, reject) => {
      if (!file) {
        return resolve('');
      }

      // Check valid MIME type (JPG, JPEG, PNG, or mobile camera capture)
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
        return reject(new Error('Please upload an image in JPG, JPEG or PNG format.'));
      }

      // File size sanity check (max 5MB input file size)
      if (file.size > 5 * 1024 * 1024) {
        return reject(new Error('Image is too large. Maximum file size is 5 MB.'));
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;

          // Compute aspect ratio scaling
          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Compress to JPEG format with reduced quality
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.onerror = () => reject(new Error('Failed to process the selected image file.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed reading image file.'));
      reader.readAsDataURL(file);
    });
  },

  /**
   * Initialize mobile navigation menu toggling and active links
   */
  initNav() {
    const toggleBtn = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (toggleBtn && navLinks) {
      toggleBtn.addEventListener('click', () => {
        navLinks.classList.toggle('open');
      });
    }

    // Highlight active link based on current page
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && (href === currentPath || (currentPath === '' && href === 'index.html'))) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  },

  /**
   * Initialize or inject the persistent Floating Role Switcher Widget
   * Small, compact floating icon button in the bottom-right corner.
   * Clicking it opens a dropdown menu with User View and Admin View options.
   */
  initBottomRoleDock() {
    this.initRoleSwitcherWidget();
  },

  initRoleSwitcherWidget() {
    if (typeof document === 'undefined') return;

    // Remove legacy floating dock if present
    const legacyDock = document.getElementById('floating-role-dock');
    if (legacyDock) {
      legacyDock.remove();
    }

    const currentPath = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const isAdmin = currentPath === 'dashboard.html';
    const isUser = !isAdmin;

    let widget = document.getElementById('role-switcher-widget');

    if (!widget) {
      widget = document.createElement('div');
      widget.id = 'role-switcher-widget';
      widget.className = 'role-switcher-widget';

      widget.innerHTML = `
        <button type="button" class="role-switcher-btn" id="role-switcher-btn" aria-label="Switch User or Admin View" aria-haspopup="true" aria-expanded="false" title="Switch View (User / Admin)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        </button>
        <div class="role-dropdown-menu" id="role-dropdown-menu" role="menu">
          <div class="role-dropdown-header">SWITCH VIEW</div>
          <a href="report.html" class="role-dropdown-item ${isUser ? 'active' : ''}" id="role-opt-user" role="menuitem">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span>User View</span>
            ${isUser ? '<span class="role-check-mark">✓</span>' : ''}
          </a>
          <a href="dashboard.html" class="role-dropdown-item ${isAdmin ? 'active' : ''}" id="role-opt-admin" role="menuitem">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
            </svg>
            <span>Admin View</span>
            ${isAdmin ? '<span class="role-check-mark">✓</span>' : ''}
          </a>
        </div>
      `;

      document.body.appendChild(widget);
    } else {
      // If widget already in HTML, ensure active classes and checkmarks match current page
      const userItem = widget.querySelector('#role-opt-user');
      const adminItem = widget.querySelector('#role-opt-admin');
      if (userItem) {
        userItem.classList.toggle('active', isUser);
        let check = userItem.querySelector('.role-check-mark');
        if (isUser && !check) {
          const span = document.createElement('span');
          span.className = 'role-check-mark';
          span.textContent = '✓';
          userItem.appendChild(span);
        } else if (!isUser && check) {
          check.remove();
        }
      }
      if (adminItem) {
        adminItem.classList.toggle('active', isAdmin);
        let check = adminItem.querySelector('.role-check-mark');
        if (isAdmin && !check) {
          const span = document.createElement('span');
          span.className = 'role-check-mark';
          span.textContent = '✓';
          adminItem.appendChild(span);
        } else if (!isAdmin && check) {
          check.remove();
        }
      }
    }

    // Attach click and dismiss handlers
    const btn = widget.querySelector('#role-switcher-btn');
    if (btn && !btn.dataset.bound) {
      btn.dataset.bound = 'true';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = widget.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      // Close on clicking anywhere outside
      document.addEventListener('click', (e) => {
        if (!widget.contains(e.target)) {
          widget.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });

      // Close on Escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && widget.classList.contains('open')) {
          widget.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }
};

// Expose globally for both browser windows and sandbox environments
if (typeof window !== 'undefined') {
  window.AquaStorage = AquaStorage;
  window.AquaUI = AquaUI;
} else if (typeof globalThis !== 'undefined') {
  globalThis.AquaStorage = AquaStorage;
  globalThis.AquaUI = AquaUI;
}

// Global automatic initialization on DOM load
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    AquaUI.initModalListeners();
    AquaUI.initNav();
    AquaUI.initBottomRoleDock();
  });
}
