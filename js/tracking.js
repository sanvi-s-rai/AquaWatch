/**
 * AquaWatch - Report Tracking Module
 * Real-time status lookup, visual 4-step progress stepper, and complaint inspection.
 */

document.addEventListener('DOMContentLoaded', () => {
  const searchInput = document.getElementById('tracking-search-input');
  const searchBtn = document.getElementById('btn-track-search');
  const resultContainer = document.getElementById('tracking-result-area');
  const recentPillsContainer = document.getElementById('recent-ids-pills');

  // Populate recent / sample IDs for quick 1-click testing
  function renderRecentPills() {
    if (!recentPillsContainer) return;
    const reports = AquaStorage.getReports();
    if (reports.length === 0) {
      recentPillsContainer.innerHTML = '<span>No reports in storage yet.</span>';
      return;
    }

    // Show up to 4 most recent IDs
    const samples = reports.slice(0, 4);
    recentPillsContainer.innerHTML = 'Quick demo links: ';
    samples.forEach(r => {
      const pill = document.createElement('span');
      pill.className = 'recent-id-pill';
      pill.textContent = r.id;
      pill.title = `Status: ${r.status} (${r.category})`;
      pill.addEventListener('click', () => {
        if (searchInput) searchInput.value = r.id;
        trackReport(r.id);
      });
      recentPillsContainer.appendChild(pill);
    });
  }

  // Check URL parameters for direct linking (e.g. tracking.html?id=AW-1002)
  function checkUrlParams() {
    const urlParams = new URLSearchParams(window.location.search);
    const queryId = urlParams.get('id');
    if (queryId) {
      if (searchInput) searchInput.value = queryId;
      trackReport(queryId);
    }
  }

  // Lookup and render report
  function trackReport(rawId) {
    if (!rawId || !resultContainer) return;

    let searchId = rawId.trim().toUpperCase();
    // Allow entering just the number, e.g., '1001' -> 'AW-1001'
    if (/^\d+$/.test(searchId)) {
      searchId = `AW-${searchId}`;
      if (searchInput) searchInput.value = searchId;
    }

    const report = AquaStorage.getReportById(searchId);

    if (!report) {
      renderNotFound(searchId);
      return;
    }

    renderReportDetails(report);
  }

  // Render 4-step stepper and full complaint card
  function renderReportDetails(report) {
    const status = (report.status || 'Pending').toLowerCase();
    
    // Status index: 0 = Pending, 1 = Assigned, 2 = In Progress, 3 = Resolved
    let activeStep = 0;
    let progressPercent = 0;

    if (status === 'assigned') {
      activeStep = 1;
      progressPercent = 33;
    } else if (status === 'in progress') {
      activeStep = 2;
      progressPercent = 66;
    } else if (status === 'resolved') {
      activeStep = 3;
      progressPercent = 100;
    }

    const steps = [
      { name: 'Pending', desc: 'Complaint Received' },
      { name: 'Assigned', desc: 'Technician Dispatched' },
      { name: 'In Progress', desc: 'Work Underway' },
      { name: 'Resolved', desc: 'Repaired & Verified' }
    ];

    let stepperHtml = `
      <div class="stepper">
        <div class="stepper-progress-bar" style="width: ${progressPercent}%;"></div>
    `;

    steps.forEach((step, idx) => {
      let stepClass = '';
      let circleContent = idx + 1;

      if (idx < activeStep || (idx === activeStep && status === 'resolved')) {
        stepClass = 'completed';
        circleContent = '✓';
      } else if (idx === activeStep) {
        stepClass = 'active';
      }

      stepperHtml += `
        <div class="step-item ${stepClass}">
          <div class="step-circle">${circleContent}</div>
          <div class="step-label">${step.name}</div>
          <div style="font-size: 0.7rem; color: #94a3b8; margin-top: 2px;">${step.desc}</div>
        </div>
      `;
    });

    stepperHtml += `</div>`;

    // Photo HTML if available
    let photoHtml = '';
    if (report.image) {
      photoHtml = `
        <div class="track-photo-box">
          <div class="track-info-label">Attached Leakage Photograph</div>
          <img src="${report.image}" alt="Leakage Photograph" class="track-photo-img" />
        </div>
      `;
    }

    // Resolution celebration banner
    let resolutionBanner = '';
    if (status === 'resolved') {
      resolutionBanner = `
        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 1rem 1.25rem; margin: 1.5rem 2rem 0; display: flex; align-items: center; gap: 0.75rem;">
          <svg style="width: 24px; height: 24px; color: #059669; flex-shrink: 0;" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
          </svg>
          <div>
            <div style="font-weight: 700; color: #065f46; font-size: 0.95rem;">Maintenance Completed & Verified</div>
            <div style="font-size: 0.82rem; color: #047857;">This leakage has been successfully repaired, conserving an estimated 350+ litres of water per day.</div>
          </div>
        </div>
      `;
    }

    resultContainer.innerHTML = `
      <div class="track-detail-card">
        <div class="track-card-header">
          <div class="track-id-badge">
            <svg style="width: 24px; height: 24px; color: var(--secondary);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>
            </svg>
            ${AquaUI.escapeHTML(report.id)}
          </div>
          <div style="display: flex; gap: 0.6rem; align-items: center;">
            ${AquaUI.renderSeverityBadge(report.severity)}
            ${AquaUI.renderStatusBadge(report.status)}
          </div>
        </div>

        <div class="stepper-container">
          ${stepperHtml}
        </div>

        ${resolutionBanner}

        <div class="track-info-grid">
          <div class="track-info-item">
            <div class="track-info-label">Campus Location</div>
            <div class="track-info-val">${AquaUI.escapeHTML(report.location)}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Specific Location</div>
            <div class="track-info-val">${AquaUI.escapeHTML(report.specificLocation || 'Not specified')}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Leakage Category</div>
            <div class="track-info-val">${AquaUI.escapeHTML(report.category)}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Severity Level</div>
            <div class="track-info-val">${AquaUI.escapeHTML(report.severity)}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Reported By</div>
            <div class="track-info-val">${AquaUI.escapeHTML(report.reporter)}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Assigned Maintenance Staff</div>
            <div class="track-info-val" style="color: ${report.assignedTo ? 'var(--secondary)' : 'var(--text-muted)'};">
              ${report.assignedTo ? AquaUI.escapeHTML(report.assignedTo) : '⏳ Awaiting Staff Assignment'}
            </div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Reported On</div>
            <div class="track-info-val" style="font-size: 0.9rem;">${AquaUI.formatDateTime(report.createdAt)}</div>
          </div>

          <div class="track-info-item">
            <div class="track-info-label">Last Status Update</div>
            <div class="track-info-val" style="font-size: 0.9rem;">${AquaUI.formatDateTime(report.updatedAt)}</div>
          </div>

          <div class="track-description-box">
            <div class="track-info-label">Issue Description</div>
            <div style="font-size: 0.95rem; color: var(--text-body); line-height: 1.6; margin-top: 0.25rem;">
              ${AquaUI.escapeHTML(report.description)}
            </div>
          </div>

          ${photoHtml}

          <!-- Location & Ticket QR Code Card -->
          <div class="track-qr-card">
            <div class="track-qr-box">
              <div id="track-location-qr" class="qr-canvas-holder"></div>
              <div class="track-qr-caption">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
                Location QR
              </div>
            </div>
            <div class="track-qr-details">
              <div class="track-qr-badge">📍 Verified Campus Spot</div>
              <h4 class="track-qr-title">${AquaUI.escapeHTML(report.location)}</h4>
              <p class="track-qr-subtitle">
                ${AquaUI.escapeHTML(report.specificLocation || 'General Campus Area')}
              </p>
              <p class="track-qr-help">
                Scan this QR code with any mobile camera to view exact location coordinates, check real-time technician assignments, and verify leakage resolution.
              </p>
              <div class="track-qr-actions">
                <button type="button" class="btn btn-sm btn-outline" id="btn-print-qr-sticker" title="Print physical sticker for this location">
                  <svg style="width: 14px; height: 14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="6 9 6 2 18 2 18 9"></polyline>
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                    <rect x="6" y="14" width="12" height="8"></rect>
                  </svg>
                  Print Location Sticker
                </button>
                <button type="button" class="btn btn-sm btn-outline" id="btn-copy-track-link" title="Copy tracking link">
                  <svg style="width: 14px; height: 14px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                  </svg>
                  Copy Location Link
                </button>
              </div>
            </div>
          </div>
        </div>

        <div style="padding: 1.25rem 2rem; background: #fafcff; border-top: 1px solid var(--border-color); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
          <div style="font-size: 0.82rem; color: var(--text-muted);">
            Need immediate escalation for emergencies? Contact Campus Facilities: <strong>ext. 4401</strong>
          </div>
          <a href="report.html" class="btn btn-secondary btn-sm">Report Another Leak</a>
        </div>
      </div>
    `;

    // Render Location QR Code
    const trackingUrl = AquaUI.getTrackingUrl(report.id);
    AquaUI.renderQRCode('track-location-qr', trackingUrl, { width: 130, height: 130 });

    // Print Location Sticker button listener
    const btnPrintSticker = document.getElementById('btn-print-qr-sticker');
    if (btnPrintSticker) {
      btnPrintSticker.addEventListener('click', () => {
        const target = document.getElementById('sticker-qr-target');
        const idDisplay = document.getElementById('sticker-ticket-id');
        const locDisplay = document.getElementById('sticker-location-name');
        const specDisplay = document.getElementById('sticker-location-spec');

        if (idDisplay) idDisplay.textContent = report.id;
        if (locDisplay) locDisplay.textContent = report.location;
        if (specDisplay) specDisplay.textContent = report.specificLocation || 'Campus Area';

        if (target) {
          AquaUI.renderQRCode(target, trackingUrl, { width: 160, height: 160 });
        }
        AquaUI.openModal('modal-print-sticker');
      });
    }

    // Copy Track Link button listener
    const btnCopyLink = document.getElementById('btn-copy-track-link');
    if (btnCopyLink) {
      btnCopyLink.addEventListener('click', () => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(trackingUrl).then(() => {
            AquaUI.showToast('Link Copied', 'Location tracking URL copied to clipboard!', 'success');
          }).catch(() => {
            AquaUI.showToast('URL', trackingUrl, 'info');
          });
        } else {
          AquaUI.showToast('URL', trackingUrl, 'info');
        }
      });
    }
  }

  // Render Not Found state
  function renderNotFound(searchedId) {
    resultContainer.innerHTML = `
      <div class="track-detail-card empty-state">
        <svg class="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          <line x1="8" y1="11" x2="14" y2="11"></line>
        </svg>
        <h3 class="empty-title">Report Not Found</h3>
        <p class="empty-subtitle">
          No leakage report was found matching ID "<strong>${AquaUI.escapeHTML(searchedId)}</strong>". Please double check the ID format (e.g. <code>AW-1001</code>).
        </p>
        <div>
          <button class="btn btn-primary btn-sm" onclick="document.getElementById('tracking-search-input').focus();">Try Another ID</button>
          <a href="report.html" class="btn btn-outline btn-sm" style="margin-left: 0.5rem;">File New Report</a>
        </div>
      </div>
    `;
  }

  // Search event listeners
  if (searchBtn && searchInput) {
    searchBtn.addEventListener('click', () => {
      trackReport(searchInput.value);
    });

    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        trackReport(searchInput.value);
      }
    });
  }

  // Initialize
  renderRecentPills();
  checkUrlParams();
});
