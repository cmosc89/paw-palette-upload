(() => {
  const ENDPOINT = "https://formsubmit.co/ajax/joeypoey021@gmail.com";
  const MAX_BYTES = 10 * 1024 * 1024;

  const form = document.getElementById("upload-form");
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const previewImage = document.getElementById("preview-image");
  const orderNumber = document.getElementById("order-number");
  const petName = document.getElementById("pet-name");
  const styleSelect = document.getElementById("style-select");
  const petBreed = document.getElementById("pet-breed");
  const message = document.getElementById("message");
  const submitBtn = document.getElementById("submit-btn");
  const formStatus = document.getElementById("form-status");

  if (
    !form ||
    !dropzone ||
    !fileInput ||
    !previewImage ||
    !orderNumber ||
    !petName ||
    !styleSelect ||
    !submitBtn ||
    !formStatus
  ) {
    return;
  }

  let selectedFile = null;
  let previewUrl = null;

  function clearStateClasses() {
    form.classList.remove("is-uploading", "is-success", "is-error");
    document.body.classList.remove("is-uploading", "is-success", "is-error");
  }

  function setStatus(text, state) {
    formStatus.textContent = text || "";
    clearStateClasses();
    if (state) {
      form.classList.add(state);
      document.body.classList.add(state);
    }
  }

  function revokePreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      previewUrl = null;
    }
  }

  function clearFile() {
    selectedFile = null;
    fileInput.value = "";
    revokePreview();
    previewImage.removeAttribute("src");
    previewImage.hidden = true;
    dropzone.classList.remove("has-file");
  }

  function showFileError(msg) {
    setStatus(msg, "is-error");
  }

  function acceptFile(file) {
    if (!file) return;

    if (!file.type || !file.type.startsWith("image/")) {
      showFileError("Please choose an image file (JPG, PNG, GIF, or WebP).");
      clearFile();
      return;
    }

    if (file.size > MAX_BYTES) {
      showFileError("That photo is too large. Please use an image under 10MB.");
      clearFile();
      return;
    }

    selectedFile = file;
    revokePreview();
    previewUrl = URL.createObjectURL(file);
    previewImage.src = previewUrl;
    previewImage.hidden = false;
    dropzone.classList.add("has-file");
    setStatus("", null);
  }

  dropzone.addEventListener("click", (event) => {
    if (event.target === fileInput) return;
    fileInput.click();
  });

  dropzone.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    acceptFile(file);
  });

  ["dragenter", "dragover"].forEach((type) => {
    dropzone.addEventListener(type, (event) => {
      event.preventDefault();
      event.stopPropagation();
      dropzone.classList.add("is-dragover");
    });
  });

  ["dragleave", "dragend"].forEach((type) => {
    dropzone.addEventListener(type, (event) => {
      event.preventDefault();
      event.stopPropagation();
      dropzone.classList.remove("is-dragover");
    });
  });

  dropzone.addEventListener("drop", (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.remove("is-dragover");

    const file =
      event.dataTransfer &&
      event.dataTransfer.files &&
      event.dataTransfer.files[0];
    if (!file) return;

    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
    } catch (_) {
      // Some browsers block assigning to input.files; keep selectedFile instead.
    }

    acceptFile(file);
  });

  function validateForm() {
    const order = (orderNumber.value || "").trim();
    const name = (petName.value || "").trim();
    const errors = [];

    if (!order) errors.push("Please enter your order number.");
    if (!name) errors.push("Please enter your pet's name.");
    if (!selectedFile) errors.push("Please add a photo of your pet.");

    if (errors.length) {
      setStatus(errors.join(" "), "is-error");
      return false;
    }

    return true;
  }

  function resetAfterSuccess() {
    form.reset();
    clearFile();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (form.classList.contains("is-uploading")) return;
    if (!validateForm()) return;

    const data = new FormData();
    data.append("order_number", (orderNumber.value || "").trim());
    data.append("pet_name", (petName.value || "").trim());
    data.append("style", styleSelect.value || "watercolor");
    data.append("pet_breed", ((petBreed && petBreed.value) || "").trim());
    data.append("message", ((message && message.value) || "").trim());
    data.append("photo", selectedFile, selectedFile.name);

    setStatus("Uploading your photo…", "is-uploading");
    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        body: data,
        headers: {
          Accept: "application/json",
        },
      });

      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }

      const ok =
        response.ok &&
        (!payload || payload.success !== "false") &&
        !(payload && payload.error);

      if (ok) {
        resetAfterSuccess();
        setStatus(
          "Got it! We received your photo and will start on your portrait soon.",
          "is-success"
        );
      } else {
        const detail =
          (payload && (payload.message || payload.error)) ||
          "Something went wrong while sending your photo.";
        setStatus(
          detail +
            " Please try again, or email your photo to the store with your order number.",
          "is-error"
        );
      }
    } catch (_) {
      setStatus(
        "We couldn't reach the upload service. Please email your pet photo to the store address and include your order number so we can match it to your order.",
        "is-error"
      );
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      form.classList.remove("is-uploading");
      document.body.classList.remove("is-uploading");
    }
  });
})();
