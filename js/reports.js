/**
 * AquaWatch - Report Leakage Module
 * Handles form validation, image compression, preview, and submission to LocalStorage.
 */

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('report-leakage-form');
  if (!form) return;

  const dropZone = document.getElementById('upload-drop-zone');
  const fileInput = document.getElementById('leakage-photo-input');
  const cameraInput = document.getElementById('leakage-camera-input');
  const galleryInput = document.getElementById('leakage-gallery-input');
  const compactUploadBox = document.getElementById('compact-upload-box');

  const btnTakePhoto = document.getElementById('btn-take-photo');
  const btnChooseGallery = document.getElementById('btn-choose-gallery');
  const btnRetakePhoto = document.getElementById('btn-retake-photo');

  const previewContainer = document.getElementById('preview-container');
  const previewThumb = document.getElementById('preview-thumb');
  const previewFilename = document.getElementById('preview-filename');
  const previewFilesize = document.getElementById('preview-filesize');
  const btnRemoveImg = document.getElementById('btn-remove-img');
  const submitBtn = document.getElementById('btn-submit-report');

  let compressedImageDataUrl = '';

  // Trigger camera capture on mobile (rear-facing camera)
  if (btnTakePhoto && cameraInput) {
    btnTakePhoto.addEventListener('click', () => {
      cameraInput.click();
    });
  }

  // Trigger gallery / file selection
  if (btnChooseGallery && galleryInput) {
    btnChooseGallery.addEventListener('click', () => {
      galleryInput.click();
    });
  }

  // Retake photo via camera
  if (btnRetakePhoto && cameraInput) {
    btnRetakePhoto.addEventListener('click', () => {
      cameraInput.click();
    });
  }

  // Setup Drag & Drop on compact upload box
  const dropTarget = compactUploadBox || dropZone;
  if (dropTarget) {
    ['dragenter', 'dragover'].forEach(eventName => {
      dropTarget.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropTarget.classList.add('dragover');
      });
    });

    ['dragleave', 'drop'].forEach(eventName => {
      dropTarget.addEventListener(eventName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropTarget.classList.remove('dragover');
      });
    });

    dropTarget.addEventListener('drop', (e) => {
      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        handleFileSelection(files[0]);
      }
    });
  }

  // Listen to file selection from any input (Camera, Gallery, Desktop)
  [cameraInput, galleryInput, fileInput].forEach(inp => {
    if (inp) {
      inp.addEventListener('change', (e) => {
        if (e.target.files && e.target.files.length > 0) {
          handleFileSelection(e.target.files[0]);
        }
      });
    }
  });

  // Handle image selection, validation and canvas compression
  async function handleFileSelection(file) {
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type) && !file.type.startsWith('image/')) {
      AquaUI.showToast('Invalid File', 'Only JPG, JPEG, and PNG images are allowed.', 'error');
      return;
    }

    // Validate 5 MB maximum file size
    if (file.size > 5 * 1024 * 1024) {
      AquaUI.showToast('File Too Large', 'Please select a photo under 5 MB.', 'error');
      return;
    }

    try {
      if (dropZone) dropZone.style.opacity = '0.5';
      AquaUI.showToast('Processing', 'Optimizing photograph for fast local storage...', 'info', 1800);
      
      const compressedData = await AquaUI.compressImage(file, 800, 800, 0.75);
      compressedImageDataUrl = compressedData;

      // Show preview
      previewThumb.src = compressedData;
      previewFilename.textContent = file.name || 'captured-photo.jpg';
      const approxKb = Math.round((compressedData.length * 3 / 4) / 1024);
      previewFilesize.textContent = `Optimized Size: ~${approxKb} KB`;

      if (previewContainer) previewContainer.style.display = 'flex';
      if (compactUploadBox) compactUploadBox.style.display = 'none';
    } catch (err) {
      if (compactUploadBox) compactUploadBox.style.opacity = '1';
      AquaUI.showToast('Image Error', err.message || 'Could not process photo', 'error');
    }
  }

  // Helper to reset image state
  function resetImageState() {
    compressedImageDataUrl = '';
    if (fileInput) fileInput.value = '';
    if (cameraInput) cameraInput.value = '';
    if (galleryInput) galleryInput.value = '';
    if (previewContainer) previewContainer.style.display = 'none';
    if (compactUploadBox) {
      compactUploadBox.style.display = 'flex';
      compactUploadBox.style.opacity = '1';
    }
  }

  // Remove selected image
  if (btnRemoveImg) {
    btnRemoveImg.addEventListener('click', () => {
      resetImageState();
      AquaUI.showToast('Photo Removed', 'Photograph detached from report.', 'info', 2000);
    });
  }

  // Character counter for detailed description
  const descInput = document.getElementById('description');
  const descCount = document.getElementById('desc-char-count');
  if (descInput && descCount) {
    descInput.addEventListener('input', () => {
      descCount.textContent = `${descInput.value.length} / 500`;
    });
  }

  // Form reset handler
  form.addEventListener('reset', () => {
    resetImageState();
    if (descCount) descCount.textContent = '0 / 500';
  });

  // Form submission handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Field references
    const reporterInput = document.getElementById('reporter-name');
    const locationSelect = document.getElementById('location');
    const specificLocInput = document.getElementById('specific-location');
    const categorySelect = document.getElementById('category');
    const severityInputs = document.querySelectorAll('input[name="severity"]');
    const descriptionInput = document.getElementById('description');

    let isValid = true;

    // Helper validation function
    function validateField(elem, condition) {
      if (!condition) {
        elem.classList.add('is-invalid');
        isValid = false;
      } else {
        elem.classList.remove('is-invalid');
      }
    }

    // Validate Reporter Name
    validateField(reporterInput, reporterInput.value.trim().length >= 2);

    // Validate Location
    validateField(locationSelect, locationSelect.value !== '');

    // Validate Specific Location
    validateField(specificLocInput, specificLocInput.value.trim().length >= 3);

    // Validate Category
    validateField(categorySelect, categorySelect.value !== '');

    // Validate Description
    validateField(descriptionInput, descriptionInput.value.trim().length >= 8);

    // Get selected severity
    let selectedSeverity = 'Medium';
    severityInputs.forEach(radio => {
      if (radio.checked) {
        selectedSeverity = radio.value;
      }
    });

    if (!isValid) {
      AquaUI.showToast('Validation Error', 'Please complete all required fields properly.', 'warning');
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Submit state
    submitBtn.disabled = true;
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = `
      <svg class="spin-icon" style="animation: spin 1s linear infinite; width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" stroke-opacity="0.25"></circle>
        <path d="M12 2a10 10 0 0 1 10 10"></path>
      </svg>
      Submitting Ticket...
    `;

    setTimeout(() => {
      try {
        const reportData = {
          reporter: reporterInput.value.trim(),
          location: locationSelect.value,
          specificLocation: specificLocInput.value.trim(),
          category: categorySelect.value,
          severity: selectedSeverity,
          description: descriptionInput.value.trim(),
          image: compressedImageDataUrl
        };

        const newReport = AquaStorage.createReport(reportData);

        if (newReport) {
          // Success! Show success modal
          showSuccessModal(newReport);

          // Reset form
          form.reset();
          resetImageState();
          if (descCount) descCount.textContent = '0 / 500';

          // Reset radio to medium default
          const defaultSev = document.getElementById('sev-medium');
          if (defaultSev) defaultSev.checked = true;

          AquaUI.showToast('Report Logged!', `Report ID ${newReport.id} generated successfully.`, 'success');
        } else {
          AquaUI.showToast('Submission Failed', 'Could not record the report. Please try again.', 'error');
        }
      } catch (err) {
        console.error(err);
        AquaUI.showToast('Submission Error', 'An unexpected error occurred.', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
    }, 400);
  });

  // Display success modal with ID and direct tracking button
  function showSuccessModal(report) {
    const modalId = 'modal-report-success';
    let modal = document.getElementById(modalId);
    if (!modal) return;

    const displayId = document.getElementById('success-report-id');
    const copyBtn = document.getElementById('btn-copy-id');
    const trackBtn = document.getElementById('btn-track-now');

    if (displayId) displayId.textContent = report.id;

    if (trackBtn) {
      trackBtn.onclick = () => {
        window.location.href = `tracking.html?id=${encodeURIComponent(report.id)}`;
      };
    }

    if (copyBtn) {
      copyBtn.onclick = () => {
        navigator.clipboard.writeText(report.id).then(() => {
          AquaUI.showToast('Copied!', `Report ID ${report.id} copied to clipboard`, 'success', 2500);
        }).catch(() => {
          AquaUI.showToast('Report ID', report.id, 'info');
        });
      };
    }

    // Render Location & Ticket QR Code in Success Modal
    const qrTarget = document.getElementById('success-location-qr');
    const locLabel = document.getElementById('success-location-label');
    if (locLabel) {
      locLabel.textContent = `📍 ${report.location}${report.specificLocation ? ' • ' + report.specificLocation : ''}`;
    }
    if (qrTarget) {
      const trackUrl = AquaUI.getTrackingUrl(report.id);
      AquaUI.renderQRCode(qrTarget, trackUrl, { width: 130, height: 130 });
    }

    AquaUI.openModal(modalId);
  }

  // Handle URL pre-fill from QR scan: e.g. report.html?location=College+Block+A&specificLocation=Floor+1
  function handleUrlLocationParams() {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const locParam = params.get('location');
    const specParam = params.get('specificLocation');

    if (locParam && locationSelect) {
      for (let i = 0; i < locationSelect.options.length; i++) {
        if (locationSelect.options[i].value.toLowerCase() === locParam.toLowerCase()) {
          locationSelect.selectedIndex = i;
          break;
        }
      }
      if (specParam && specificLocInput) {
        specificLocInput.value = specParam;
      }
      AquaUI.showToast('📍 Location Detected', `Auto-filled location from QR: ${locParam}`, 'success', 4000);
    }
  }
  handleUrlLocationParams();

  // Campus Location QR Scanner / Selector Modal
  const btnOpenLocQR = document.getElementById('btn-open-location-qr');
  const campusPresetGrid = document.getElementById('campus-preset-grid');

  const campusPresets = [
    { name: 'College Block A', spec: 'Ground Floor Restroom & Corridors', icon: '🏢' },
    { name: 'College Block B', spec: 'Rooftop Tanks & Science Labs', icon: '🏛️' },
    { name: 'Library', spec: 'Central Air-Conditioning & Water Coolers', icon: '📚' },
    { name: 'Laboratory', spec: 'Chemistry & Biology Wash Sinks', icon: '🔬' },
    { name: 'Washroom', spec: 'Student Common Washroom Facilities', icon: '🚻' },
    { name: 'Canteen', spec: 'Kitchen Taps & Dishwashing Sinks', icon: '🍽️' },
    { name: 'Parking Area', spec: 'Outdoor Irrigation & Pressure Lines', icon: '🚗' },
    { name: 'Other', spec: 'Sports Ground & Hostels Area', icon: '📍' }
  ];

  if (btnOpenLocQR && campusPresetGrid) {
    btnOpenLocQR.addEventListener('click', () => {
      campusPresetGrid.innerHTML = '';
      campusPresets.forEach(preset => {
        const card = document.createElement('div');
        card.className = 'campus-qr-card';
        card.style.cursor = 'pointer';
        card.title = `Click to auto-fill ${preset.name}`;

        const qrId = `preset-qr-${preset.name.replace(/\s+/g, '-').toLowerCase()}`;
        card.innerHTML = `
          <div style="font-size: 1.5rem; margin-bottom: 0.25rem;">${preset.icon}</div>
          <div class="campus-qr-name">${preset.name}</div>
          <div class="campus-qr-sub">${preset.spec}</div>
          <div id="${qrId}" class="qr-canvas-holder"></div>
          <button type="button" class="btn btn-sm btn-outline" style="width: 100%; margin-top: 0.5rem; pointer-events: none;">
            Select This Location
          </button>
        `;

        card.addEventListener('click', () => {
          if (locationSelect) {
            for (let i = 0; i < locationSelect.options.length; i++) {
              if (locationSelect.options[i].value === preset.name) {
                locationSelect.selectedIndex = i;
                break;
              }
            }
          }
          if (specificLocInput && !specificLocInput.value) {
            specificLocInput.value = preset.spec;
          }
          AquaUI.closeModal('modal-select-location-qr');
          AquaUI.showToast('Location Selected', `Set to ${preset.name}`, 'success');
        });

        campusPresetGrid.appendChild(card);

        // Render QR
        const reportUrl = AquaUI.getLocationReportUrl(preset.name, preset.spec);
        AquaUI.renderQRCode(qrId, reportUrl, { width: 110, height: 110 });
      });

      AquaUI.openModal('modal-select-location-qr');
    });
  }
});
