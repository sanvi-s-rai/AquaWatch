/**
 * AquaWatch - Admin Dashboard & Analytics Module
 * Handles KPI metrics, zero-dependency HTML5 Canvas charts, table filtering, 
 * modal actions (view, update, assign, delete), demo data management, and 
 * interactive water conservation calculations.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const kpiTotal = document.getElementById('kpi-total');
  const kpiPending = document.getElementById('kpi-pending');
  const kpiAssigned = document.getElementById('kpi-assigned');
  const kpiProgress = document.getElementById('kpi-progress');
  const kpiResolved = document.getElementById('kpi-resolved');
  const kpiHigh = document.getElementById('kpi-high');
  const resRateBadge = document.getElementById('chart-res-rate-badge');

  // Filters
  const filterStatus = document.getElementById('filter-status');
  const filterSeverity = document.getElementById('filter-severity');
  const filterLocation = document.getElementById('filter-location');
  const searchInput = document.getElementById('admin-search-input');
  const btnResetFilters = document.getElementById('btn-reset-filters');

  // Table
  const tableBody = document.getElementById('reports-tbody');
  const tableEmpty = document.getElementById('table-empty-state');
  const tableCountLabel = document.getElementById('table-count-label');

  // Action Buttons
  const btnLoadDemo = document.getElementById('btn-load-demo');
  const btnExportData = document.getElementById('btn-export-data');
  const btnClearData = document.getElementById('btn-clear-data');

  // Calculator & Hotspots
  const sliderLitres = document.getElementById('slider-litres-rate');
  const sliderDays = document.getElementById('slider-days-active');
  const labelLitresVal = document.getElementById('label-litres-val');
  const labelDaysVal = document.getElementById('label-days-val');
  const calcDisplayLitres = document.getElementById('calc-display-litres');
  const calcDisplaySubtext = document.getElementById('calc-display-subtext');
  const hotspotsContainer = document.getElementById('hotspots-list-container');

  // Canvas elements for charts
  const canvasStatus = document.getElementById('chart-status');
  const canvasLocation = document.getElementById('chart-location');
  const canvasSeverity = document.getElementById('chart-severity');
  const legendStatus = document.getElementById('chart-status-legend');
  const legendSeverity = document.getElementById('chart-severity-legend');

  // Active state for modals
  let pendingDeleteId = null;

  /**
   * Main dashboard refresh function
   */
  function refreshDashboard() {
    const stats = AquaStorage.getStats();
    const reports = AquaStorage.getReports();

    // 1. Update KPI Cards
    if (kpiTotal) kpiTotal.textContent = stats.total;
    if (kpiPending) kpiPending.textContent = stats.pending;
    if (kpiAssigned) kpiAssigned.textContent = stats.assigned;
    if (kpiProgress) kpiProgress.textContent = stats.inProgress;
    if (kpiResolved) kpiResolved.textContent = stats.resolved;
    if (kpiHigh) kpiHigh.textContent = stats.highSeverity;

    if (resRateBadge) {
      resRateBadge.textContent = `${stats.resolutionRate}% Resolved`;
    }

    // 2. Render Charts
    renderStatusChart(stats);
    renderLocationChart(stats);
    renderSeverityChart(stats);

    // 3. Render Table
    renderTable();

    // 4. Update Calculator & Hotspots
    updateConservationCalculator();
    renderHotspots(stats);
  }

  /**
   * Filter and render reports in table
   */
  function renderTable() {
    const reports = AquaStorage.getReports();
    const statusVal = filterStatus ? filterStatus.value : 'ALL';
    const severityVal = filterSeverity ? filterSeverity.value : 'ALL';
    const locationVal = filterLocation ? filterLocation.value : 'ALL';
    const searchVal = searchInput ? searchInput.value.trim().toLowerCase() : '';

    const filtered = reports.filter(r => {
      // Status match
      if (statusVal !== 'ALL' && r.status !== statusVal) return false;
      // Severity match
      if (severityVal !== 'ALL' && r.severity !== severityVal) return false;
      // Location match
      if (locationVal !== 'ALL' && r.location !== locationVal) return false;

      // Text search match across ID, reporter, location, specific location, category, description
      if (searchVal) {
        const idMatch = (r.id || '').toLowerCase().includes(searchVal);
        const reporterMatch = (r.reporter || '').toLowerCase().includes(searchVal);
        const locMatch = (r.location || '').toLowerCase().includes(searchVal);
        const specMatch = (r.specificLocation || '').toLowerCase().includes(searchVal);
        const catMatch = (r.category || '').toLowerCase().includes(searchVal);
        const descMatch = (r.description || '').toLowerCase().includes(searchVal);
        if (!idMatch && !reporterMatch && !locMatch && !specMatch && !catMatch && !descMatch) {
          return false;
        }
      }

      return true;
    });

    if (tableCountLabel) {
      tableCountLabel.textContent = `Showing ${filtered.length} of ${reports.length} reports`;
    }

    if (!tableBody) return;

    if (filtered.length === 0) {
      tableBody.innerHTML = '';
      if (tableEmpty) tableEmpty.style.display = 'block';
      return;
    }

    if (tableEmpty) tableEmpty.style.display = 'none';

    let rowsHtml = '';
    filtered.forEach(report => {
      rowsHtml += `
        <tr>
          <td>
            <a href="javascript:void(0)" class="table-id-link" data-action="view" data-id="${AquaUI.escapeHTML(report.id)}">
              ${AquaUI.escapeHTML(report.id)}
            </a>
          </td>
          <td>
            <div style="font-weight: 600; color: var(--primary-dark);">${AquaUI.escapeHTML(report.reporter)}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${report.assignedTo ? 'Tech: ' + AquaUI.escapeHTML(report.assignedTo) : 'Unassigned'}</div>
          </td>
          <td>
            <div style="font-weight: 600;">${AquaUI.escapeHTML(report.location)}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${AquaUI.escapeHTML(report.specificLocation || '')}</div>
          </td>
          <td>${AquaUI.escapeHTML(report.category)}</td>
          <td>${AquaUI.renderSeverityBadge(report.severity)}</td>
          <td style="font-size: 0.82rem; color: var(--text-body);">${AquaUI.formatDateTime(report.createdAt)}</td>
          <td>${AquaUI.renderStatusBadge(report.status)}</td>
          <td style="text-align: right;">
            <div class="table-actions" style="justify-content: flex-end;">
              <button 
                type="button" 
                class="btn-table-action" 
                data-action="view" 
                data-id="${AquaUI.escapeHTML(report.id)}" 
                title="View Full Ticket Details"
              >
                <svg style="width: 14px; height: 14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
                View
              </button>

              <button 
                type="button" 
                class="btn-table-action" 
                data-action="edit" 
                data-id="${AquaUI.escapeHTML(report.id)}" 
                title="Update Status / Assign Staff"
              >
                <svg style="width: 14px; height: 14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                </svg>
                Edit
              </button>

              <button 
                type="button" 
                class="btn-table-action btn-del" 
                data-action="delete" 
                data-id="${AquaUI.escapeHTML(report.id)}" 
                title="Delete Ticket"
              >
                <svg style="width: 14px; height: 14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    tableBody.innerHTML = rowsHtml;

    // Attach event delegation for table actions
    attachTableActionListeners();
  }

  /**
   * Action buttons listener delegation on table
   */
  function attachTableActionListeners() {
    if (!tableBody) return;
    tableBody.querySelectorAll('[data-action]').forEach(elem => {
      elem.onclick = (e) => {
        const action = elem.getAttribute('data-action');
        const id = elem.getAttribute('data-id');
        if (action === 'view') {
          openViewModal(id);
        } else if (action === 'edit') {
          openEditModal(id);
        } else if (action === 'delete') {
          openDeleteModal(id);
        }
      };
    });
  }

  /**
   * View Details Modal
   */
  function openViewModal(id) {
    const report = AquaStorage.getReportById(id);
    if (!report) {
      AquaUI.showToast('Error', 'Report ticket not found.', 'error');
      return;
    }

    const modalIdBadge = document.getElementById('view-modal-id-badge');
    const modalBody = document.getElementById('view-modal-body');
    const btnToEdit = document.getElementById('btn-view-to-edit');

    if (modalIdBadge) modalIdBadge.textContent = report.id;

    if (btnToEdit) {
      btnToEdit.onclick = () => {
        AquaUI.closeModal('modal-view-details');
        setTimeout(() => openEditModal(report.id), 200);
      };
    }

    let photoHtml = '';
    if (report.image) {
      photoHtml = `
        <div style="margin-top: 1.25rem; padding: 1rem; background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-md);">
          <div style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.5rem;">
            Attached Photograph
          </div>
          <img src="${report.image}" alt="Leakage Photograph" style="max-height: 260px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); object-fit: contain; background: #000000; width: 100%;">
        </div>
      `;
    }

    if (modalBody) {
      modalBody.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; flex-wrap: wrap; gap: 0.5rem;">
          <div style="display: flex; gap: 0.5rem; align-items: center;">
            ${AquaUI.renderSeverityBadge(report.severity)}
            ${AquaUI.renderStatusBadge(report.status)}
          </div>
          <a href="tracking.html?id=${encodeURIComponent(report.id)}" class="btn btn-outline btn-sm" target="_blank" title="Open student tracking page">
            Open Tracking Page ↗
          </a>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; font-size: 0.9rem; margin-bottom: 1.25rem;">
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Campus Location</span>
            <strong>${AquaUI.escapeHTML(report.location)}</strong>
          </div>
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Specific Location</span>
            <strong>${AquaUI.escapeHTML(report.specificLocation || 'Not provided')}</strong>
          </div>
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Category</span>
            <strong>${AquaUI.escapeHTML(report.category)}</strong>
          </div>
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Reported By</span>
            <strong>${AquaUI.escapeHTML(report.reporter)}</strong>
          </div>
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Assigned Technician</span>
            <strong style="color: ${report.assignedTo ? 'var(--secondary)' : 'var(--text-muted)'};">
              ${report.assignedTo ? AquaUI.escapeHTML(report.assignedTo) : '⏳ Not yet assigned'}
            </strong>
          </div>
          <div>
            <span style="font-size: 0.78rem; color: var(--text-muted); display: block;">Date Submitted</span>
            <span>${AquaUI.formatDateTime(report.createdAt)}</span>
          </div>
        </div>

        <div style="background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1rem; margin-bottom: 1rem;">
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted); text-transform: uppercase; margin-bottom: 0.35rem;">
            Issue Description
          </div>
          <div style="font-size: 0.9rem; color: var(--text-body); line-height: 1.5;">
            ${AquaUI.escapeHTML(report.description)}
          </div>
        </div>

        ${photoHtml}

        <!-- Location QR Code for Field Staff -->
        <div style="margin-top: 1rem; padding: 1rem; background: #f0f7ff; border: 1px solid rgba(0, 141, 218, 0.25); border-radius: var(--radius-md); display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;">
          <div style="background: #ffffff; padding: 6px; border-radius: var(--radius-sm); border: 1px solid var(--border-color); flex-shrink: 0;">
            <div id="view-location-qr" class="qr-canvas-holder" style="min-width: 100px; min-height: 100px;"></div>
          </div>
          <div style="flex: 1; min-width: 200px;">
            <div style="font-size: 0.72rem; font-weight: 700; color: var(--secondary); text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.25rem;">
              Field Technician Location QR
            </div>
            <strong style="color: var(--primary-dark); font-size: 0.95rem; display: block;">
              ${AquaUI.escapeHTML(report.location)}
            </strong>
            <span style="font-size: 0.82rem; color: var(--text-muted); display: block; margin-bottom: 0.4rem;">
              ${AquaUI.escapeHTML(report.specificLocation || 'General Campus Area')}
            </span>
            <span style="font-size: 0.76rem; color: var(--text-body);">
              Scan from screen with smartphone to open ticket & navigate directly to this spot.
            </span>
          </div>
        </div>

        <div style="font-size: 0.75rem; color: var(--text-muted); text-align: right; margin-top: 1rem;">
          Last updated: ${AquaUI.formatDateTime(report.updatedAt)}
        </div>
      `;

      // Render QR
      const trackingUrl = AquaUI.getTrackingUrl(report.id);
      AquaUI.renderQRCode('view-location-qr', trackingUrl, { width: 100, height: 100 });
    }

    AquaUI.openModal('modal-view-details');
  }

  /**
   * Update Status & Assign Modal
   */
  function openEditModal(id) {
    const report = AquaStorage.getReportById(id);
    if (!report) {
      AquaUI.showToast('Error', 'Report ticket not found.', 'error');
      return;
    }

    const editIdBadge = document.getElementById('edit-modal-id-badge');
    const inputId = document.getElementById('edit-report-id');
    const selectStatus = document.getElementById('edit-status');
    const selectPreset = document.getElementById('edit-staff-preset');
    const inputAssigned = document.getElementById('edit-assigned');
    const selectSeverity = document.getElementById('edit-severity');
    const inputNotes = document.getElementById('edit-notes');

    if (editIdBadge) editIdBadge.textContent = report.id;
    if (inputId) inputId.value = report.id;
    if (selectStatus) selectStatus.value = report.status || 'Pending';
    if (inputAssigned) inputAssigned.value = report.assignedTo || '';
    if (selectPreset) selectPreset.value = '';
    if (selectSeverity) selectSeverity.value = report.severity || 'Medium';
    if (inputNotes) inputNotes.value = '';

    // Populate Left-hand Live Report Context & Evidence
    const infoSev = document.getElementById('edit-info-severity');
    const infoStat = document.getElementById('edit-info-status');
    const infoLoc = document.getElementById('edit-info-location');
    const infoCat = document.getElementById('edit-info-category');
    const infoRep = document.getElementById('edit-info-reporter');
    const infoDate = document.getElementById('edit-info-date');
    const infoDesc = document.getElementById('edit-info-description');
    const photoContainer = document.getElementById('edit-info-photo-container');
    const photoImg = document.getElementById('edit-info-photo');

    if (infoSev) infoSev.innerHTML = AquaUI.renderSeverityBadge(report.severity);
    if (infoStat) infoStat.innerHTML = AquaUI.renderStatusBadge(report.status);
    if (infoLoc) infoLoc.textContent = report.location + (report.specificLocation ? ` (${report.specificLocation})` : '');
    if (infoCat) infoCat.textContent = report.category || 'General';
    if (infoRep) infoRep.textContent = report.reporter || 'Anonymous';
    if (infoDate) infoDate.textContent = AquaUI.formatDateTime(report.createdAt);
    if (infoDesc) infoDesc.textContent = report.description || 'No description provided';

    if (photoContainer && photoImg) {
      if (report.image) {
        photoImg.src = report.image;
        photoContainer.style.display = 'block';
      } else {
        photoContainer.style.display = 'none';
        photoImg.src = '';
      }
    }

    // Preset dropdown fills text input
    if (selectPreset && inputAssigned) {
      selectPreset.onchange = () => {
        if (selectPreset.value) {
          inputAssigned.value = selectPreset.value;
          // If status was Pending, auto switch to Assigned
          if (selectStatus && selectStatus.value === 'Pending') {
            selectStatus.value = 'Assigned';
          }
        }
      };
    }

    AquaUI.openModal('modal-update-status');
  }

  // Full-screen toggle button listeners for Update and View modals
  function initModalFullscreenToggles() {
    const bindFullscreen = (btnId, modalContentSelector) => {
      const btn = document.getElementById(btnId);
      const modalContent = document.querySelector(modalContentSelector);
      if (!btn || !modalContent || btn.dataset.fsBound) return;
      btn.dataset.fsBound = 'true';

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isFull = modalContent.classList.toggle('modal-fullscreen');
        const iconExpand = btn.querySelector('.icon-expand');
        const iconCompress = btn.querySelector('.icon-compress');
        if (iconExpand && iconCompress) {
          iconExpand.style.display = isFull ? 'none' : 'block';
          iconCompress.style.display = isFull ? 'block' : 'none';
        }
        btn.setAttribute('title', isFull ? 'Restore Normal Window' : 'Toggle Full Screen View');
      });
    };

    bindFullscreen('btn-update-fullscreen', '#modal-update-status .modal-content');
    bindFullscreen('btn-view-fullscreen', '#modal-view-details .modal-content');
  }

  initModalFullscreenToggles();

  // Handle Edit Form Submission
  const formUpdate = document.getElementById('form-update-report');
  if (formUpdate) {
    formUpdate.addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-report-id').value;
      const newStatus = document.getElementById('edit-status').value;
      const newAssigned = document.getElementById('edit-assigned').value.trim();
      const newSeverity = document.getElementById('edit-severity').value;
      const notes = document.getElementById('edit-notes').value.trim();

      const existing = AquaStorage.getReportById(id);
      let updatedDesc = existing.description;
      if (notes) {
        updatedDesc += `\n[Staff Note: ${notes}]`;
      }

      const updated = AquaStorage.updateReport(id, {
        status: newStatus,
        assignedTo: newAssigned,
        severity: newSeverity,
        description: updatedDesc
      });

      if (updated) {
        AquaUI.closeModal('modal-update-status');
        AquaUI.showToast('Ticket Updated', `Report ${id} updated to "${newStatus}"`, 'success');
        refreshDashboard();
      } else {
        AquaUI.showToast('Update Failed', 'Could not save modifications.', 'error');
      }
    });
  }

  /**
   * Delete Modal
   */
  function openDeleteModal(id) {
    pendingDeleteId = id;
    const delDisplay = document.getElementById('del-report-id-display');
    if (delDisplay) delDisplay.textContent = id;
    AquaUI.openModal('modal-confirm-delete');
  }

  const btnConfirmDelete = document.getElementById('btn-confirm-delete-action');
  if (btnConfirmDelete) {
    btnConfirmDelete.onclick = () => {
      if (!pendingDeleteId) return;
      const success = AquaStorage.deleteReport(pendingDeleteId);
      AquaUI.closeModal('modal-confirm-delete');
      if (success) {
        AquaUI.showToast('Deleted', `Report ticket ${pendingDeleteId} has been removed.`, 'success');
        pendingDeleteId = null;
        refreshDashboard();
      } else {
        AquaUI.showToast('Delete Failed', 'Could not remove report.', 'error');
      }
    };
  }

  /**
   * Helper to draw rounded rectangle with fallback
   */
  function drawRoundRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
    } else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
    }
  }

  /**
   * Demo Data Controls
   */
  if (btnLoadDemo) {
    btnLoadDemo.addEventListener('click', () => {
      AquaStorage.loadDemoData(false); // Reloads clean 5 demo reports
      AquaUI.showToast('Demo Data Loaded', '5 realistic campus reports loaded into LocalStorage.', 'success');
      refreshDashboard();
    });
  }

  if (btnClearData) {
    btnClearData.addEventListener('click', () => {
      AquaUI.openModal('modal-confirm-clear');
    });
  }

  const btnConfirmClear = document.getElementById('btn-confirm-clear-action');
  if (btnConfirmClear) {
    btnConfirmClear.onclick = () => {
      AquaStorage.clearAllReports();
      AquaUI.closeModal('modal-confirm-clear');
      AquaUI.showToast('Storage Cleared', 'All reports have been removed from LocalStorage.', 'info');
      refreshDashboard();
    };
  }

  if (btnExportData) {
    btnExportData.addEventListener('click', () => {
      const reports = AquaStorage.getReports();
      const jsonStr = JSON.stringify(reports, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aquawatch-reports-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      AquaUI.showToast('Export Complete', 'Downloaded reports JSON file.', 'success');
    });
  }

  // Filter Event Listeners
  [filterStatus, filterSeverity, filterLocation].forEach(sel => {
    if (sel) sel.addEventListener('change', renderTable);
  });

  if (searchInput) {
    searchInput.addEventListener('input', renderTable);
  }

  if (btnResetFilters) {
    btnResetFilters.addEventListener('click', () => {
      if (filterStatus) filterStatus.value = 'ALL';
      if (filterSeverity) filterSeverity.value = 'ALL';
      if (filterLocation) filterLocation.value = 'ALL';
      if (searchInput) searchInput.value = '';
      renderTable();
      AquaUI.showToast('Filters Reset', 'Showing all reports.', 'info', 2000);
    });
  }

  // Campus Location QRs Hub
  const btnCampusQrs = document.getElementById('btn-campus-qrs');
  const adminCampusGrid = document.getElementById('admin-campus-qr-grid');

  const campusLocations = [
    { name: 'College Block A', spec: 'Ground Floor Restroom & Corridors', icon: '🏢' },
    { name: 'College Block B', spec: 'Rooftop Tanks & Science Labs', icon: '🏛️' },
    { name: 'Library', spec: 'Central Air-Conditioning & Water Coolers', icon: '📚' },
    { name: 'Laboratory', spec: 'Chemistry & Biology Wash Sinks', icon: '🔬' },
    { name: 'Washroom', spec: 'Student Common Washroom Facilities', icon: '🚻' },
    { name: 'Canteen', spec: 'Kitchen Taps & Dishwashing Sinks', icon: '🍽️' },
    { name: 'Parking Area', spec: 'Outdoor Irrigation & Pressure Lines', icon: '🚗' },
    { name: 'Other', spec: 'Sports Ground & Hostels Area', icon: '📍' }
  ];

  if (btnCampusQrs && adminCampusGrid) {
    btnCampusQrs.addEventListener('click', () => {
      adminCampusGrid.innerHTML = '';
      campusLocations.forEach(loc => {
        const card = document.createElement('div');
        card.className = 'campus-qr-card';
        const qrId = `admin-qr-${loc.name.replace(/\s+/g, '-').toLowerCase()}`;
        const reportUrl = AquaUI.getLocationReportUrl(loc.name, loc.spec);

        card.innerHTML = `
          <div style="font-size: 1.6rem; margin-bottom: 0.25rem;">${loc.icon}</div>
          <div class="campus-qr-name">${loc.name}</div>
          <div class="campus-qr-sub">${loc.spec}</div>
          <div id="${qrId}" class="qr-canvas-holder"></div>
          <div style="font-size: 0.72rem; color: var(--secondary); font-weight: 600; margin-top: 0.25rem;">
            Scan to Report Leakage Here
          </div>
        `;

        adminCampusGrid.appendChild(card);
        AquaUI.renderQRCode(qrId, reportUrl, { width: 120, height: 120 });
      });

      AquaUI.openModal('modal-campus-qrs');
    });
  }

  /**
   * Conservation Calculator
   */
  function updateConservationCalculator() {
    if (!sliderLitres || !sliderDays) return;

    const litresRate = parseInt(sliderLitres.value, 10) || 350;
    const daysActive = parseInt(sliderDays.value, 10) || 3;

    if (labelLitresVal) labelLitresVal.textContent = `${litresRate} Litres / Day`;
    if (labelDaysVal) labelDaysVal.textContent = `${daysActive} Day${daysActive > 1 ? 's' : ''}`;

    const stats = AquaStorage.getStats();
    const resolvedCount = stats.resolved;
    const totalLitresSaved = resolvedCount * litresRate * daysActive;

    if (calcDisplayLitres) {
      calcDisplayLitres.textContent = `${totalLitresSaved.toLocaleString()} L`;
    }

    if (calcDisplaySubtext) {
      calcDisplaySubtext.textContent = `Conserved through ${resolvedCount} resolved maintenance ticket${resolvedCount !== 1 ? 's' : ''} (assumed ${litresRate}L/day × ${daysActive} days)`;
    }
  }

  if (sliderLitres) sliderLitres.addEventListener('input', updateConservationCalculator);
  if (sliderDays) sliderDays.addEventListener('input', updateConservationCalculator);

  /**
   * Render Campus Hotspots List
   */
  function renderHotspots(stats) {
    if (!hotspotsContainer) return;

    const locCounts = stats.locationCounts || {};
    const sorted = Object.entries(locCounts).sort((a, b) => b[1] - a[1]);

    if (sorted.length === 0) {
      hotspotsContainer.innerHTML = '<div style="color: #cbd5e1; font-size: 0.85rem;">No location records yet.</div>';
      return;
    }

    // Top 3 hotspots
    let html = '';
    sorted.slice(0, 3).forEach(([loc, count], idx) => {
      html += `
        <div class="hotspot-item" style="background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.15); color: #ffffff;">
          <div class="hotspot-name" style="color: #ffffff; font-size: 0.85rem;">
            #${idx + 1} ${AquaUI.escapeHTML(loc)}
          </div>
          <div class="hotspot-count" style="background: #ef4444; color: #ffffff;">
            ${count} report${count > 1 ? 's' : ''}
          </div>
        </div>
      `;
    });

    hotspotsContainer.innerHTML = html;
  }

  /* ==========================================================================
     ZERO-DEPENDENCY HTML5 CANVAS CHARTS
     High resolution, retina-ready, smooth rendering
     ========================================================================== */

  /**
   * Helper to set high-DPI canvas dimensions
   */
  function setupCanvas(canvas) {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || canvas.width;
    const height = rect.height || canvas.height;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return { ctx, width, height };
  }

  /**
   * Chart 1: Donut Chart for Status Distribution
   */
  function renderStatusChart(stats) {
    if (!canvasStatus) return;
    const { ctx, width, height } = setupCanvas(canvasStatus);

    ctx.clearRect(0, 0, width, height);

    const data = [
      { label: 'Pending', count: stats.pending, color: '#d97706' },
      { label: 'Assigned', count: stats.assigned, color: '#2563eb' },
      { label: 'In Progress', count: stats.inProgress, color: '#7c3aed' },
      { label: 'Resolved', count: stats.resolved, color: '#059669' }
    ];

    const total = stats.total;
    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = Math.min(centerX, centerY) - 16;
    const innerRadius = outerRadius * 0.58;

    if (total === 0) {
      // Empty state circle
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 14;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No Reports', centerX, centerY);

      if (legendStatus) legendStatus.innerHTML = '<span style="color: #94a3b8;">No data logged</span>';
      return;
    }

    let startAngle = -0.5 * Math.PI;

    data.forEach(item => {
      if (item.count === 0) return;
      const sliceAngle = (item.count / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Center text
    ctx.fillStyle = '#0f172a';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${stats.resolutionRate}%`, centerX, centerY - 8);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('Resolved', centerX, centerY + 14);

    // Render legend
    if (legendStatus) {
      legendStatus.innerHTML = data.map(d => `
        <span style="display: inline-flex; align-items: center; gap: 4px;">
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${d.color};"></span>
          <span>${d.label}: <strong>${d.count}</strong></span>
        </span>
      `).join('');
    }
  }

  /**
   * Chart 2: Horizontal Bar Chart for Reports by Location
   */
  function renderLocationChart(stats) {
    if (!canvasLocation) return;
    const { ctx, width, height } = setupCanvas(canvasLocation);

    ctx.clearRect(0, 0, width, height);

    const locCounts = stats.locationCounts || {};
    const entries = Object.entries(locCounts).filter(([_, c]) => c > 0);

    if (entries.length === 0) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No Location Data', width / 2, height / 2);
      return;
    }

    // Sort descending and take top 5
    entries.sort((a, b) => b[1] - a[1]);
    const topLocations = entries.slice(0, 5);
    const maxVal = Math.max(...topLocations.map(e => e[1]), 1);

    const paddingLeft = 100;
    const paddingRight = 40;
    const paddingTop = 20;
    const paddingBottom = 20;
    const availableWidth = width - paddingLeft - paddingRight;
    const rowHeight = (height - paddingTop - paddingBottom) / topLocations.length;
    const barHeight = Math.min(rowHeight * 0.55, 18);

    topLocations.forEach(([loc, count], idx) => {
      const y = paddingTop + idx * rowHeight + (rowHeight - barHeight) / 2;
      const barWidth = Math.max((count / maxVal) * availableWidth, 6);

      // Label
      ctx.fillStyle = '#334155';
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      // Truncate label if too long
      let displayLoc = loc;
      if (displayLoc.length > 14) displayLoc = displayLoc.slice(0, 13) + '…';
      ctx.fillText(displayLoc, paddingLeft - 10, y + barHeight / 2);

      // Background Track
      ctx.beginPath();
      drawRoundRect(ctx, paddingLeft, y, availableWidth, barHeight, 4);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();

      // Colored Bar
      ctx.beginPath();
      drawRoundRect(ctx, paddingLeft, y, barWidth, barHeight, 4);
      ctx.fillStyle = '#0284c7';
      ctx.fill();

      // Value Label
      ctx.fillStyle = '#0f172a';
      ctx.font = '700 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${count}`, paddingLeft + barWidth + 8, y + barHeight / 2);
    });
  }

  /**
   * Chart 3: Severity Donut Chart
   */
  function renderSeverityChart(stats) {
    if (!canvasSeverity) return;
    const { ctx, width, height } = setupCanvas(canvasSeverity);

    ctx.clearRect(0, 0, width, height);

    const data = [
      { label: 'Low', count: stats.severityCounts.Low || 0, color: '#059669' },
      { label: 'Medium', count: stats.severityCounts.Medium || 0, color: '#d97706' },
      { label: 'High', count: stats.severityCounts.High || 0, color: '#dc2626' }
    ];

    const total = stats.total;
    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = Math.min(centerX, centerY) - 16;
    const innerRadius = outerRadius * 0.58;

    if (total === 0) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, 0, 2 * Math.PI);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 14;
      ctx.stroke();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('No Severity Data', centerX, centerY);

      if (legendSeverity) legendSeverity.innerHTML = '<span style="color: #94a3b8;">No data</span>';
      return;
    }

    let startAngle = -0.5 * Math.PI;

    data.forEach(item => {
      if (item.count === 0) return;
      const sliceAngle = (item.count / total) * 2 * Math.PI;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.arc(centerX, centerY, outerRadius, startAngle, endAngle);
      ctx.arc(centerX, centerY, innerRadius, endAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();

      startAngle = endAngle;
    });

    // Center text
    ctx.fillStyle = '#dc2626';
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${stats.highSeverity}`, centerX, centerY - 8);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('High Urgency', centerX, centerY + 14);

    // Legend
    if (legendSeverity) {
      legendSeverity.innerHTML = data.map(d => `
        <span style="display: inline-flex; align-items: center; gap: 4px;">
          <span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:${d.color};"></span>
          <span>${d.label}: <strong>${d.count}</strong></span>
        </span>
      `).join('');
    }
  }

  // Initial load
  refreshDashboard();

  // Listen for storage events (updates from other tabs)
  window.addEventListener('storage', () => {
    refreshDashboard();
  });
});
