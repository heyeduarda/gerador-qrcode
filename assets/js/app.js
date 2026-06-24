(function () {
  const textInput = document.getElementById("qr-text");
  const charCount = document.getElementById("char-count");
  const sizeInput = document.getElementById("qr-size");
  const sizeValue = document.getElementById("qr-size-value");
  const dimensionsBadge = document.getElementById("qr-dimensions-badge");
  const correctionGroup = document.getElementById("qr-correction");
  const correctionButtons = correctionGroup.querySelectorAll(".segmented__item");
  const correctionHint = document.getElementById("qr-correction-hint");
  const colorDarkInput = document.getElementById("qr-color-dark");
  const colorLightInput = document.getElementById("qr-color-light");
  const colorDarkHex = document.getElementById("qr-color-dark-hex");
  const colorLightHex = document.getElementById("qr-color-light-hex");
  const resetBtn = document.getElementById("btn-reset");
  const downloadBtn = document.getElementById("btn-download");
  const copyBtn = document.getElementById("btn-copy");
  const qrcodeEl = document.getElementById("qrcode");
  const placeholderEl = document.getElementById("qrcode-placeholder");
  const placeholderTitle = document.getElementById("qrcode-placeholder-title");
  const placeholderSubtitle = document.getElementById("qrcode-placeholder-subtitle");
  const toastEl = document.getElementById("toast");
  const toastMessage = document.getElementById("toast-message");

  const DEFAULTS = {
    size: 240,
    correction: "M",
    colorDark: "#1a1a2e",
    colorLight: "#ffffff",
  };

  const CORRECTION_HINTS = {
    L: "Recupera ~7% de dados perdidos. Ideal para textos curtos em boa qualidade de impressão.",
    M: "Recupera ~15% de dados perdidos. Equilíbrio recomendado para a maioria dos casos.",
    Q: "Recupera ~25% de dados perdidos. Bom para ambientes com sujeira ou desgaste.",
    H: "Recupera ~30% de dados perdidos. Ideal para QR Codes com logo no centro.",
  };

  const EMPTY_PLACEHOLDER = {
    title: "Seu QR Code vai aparecer aqui",
    subtitle: "Digite algo ao lado para começar",
  };

  const ERROR_PLACEHOLDER = {
    title: "Não foi possível gerar o QR Code",
    subtitle: "O texto é muito longo para este tamanho. Aumente o tamanho ou reduza a correção de erro.",
  };

  let selectedCorrection = DEFAULTS.correction;
  let qrInstance = null;
  let debounceTimer = null;
  let toastTimer = null;

  function setPlaceholder(text) {
    placeholderTitle.textContent = text.title;
    placeholderSubtitle.textContent = text.subtitle;
    placeholderEl.style.display = "flex";
  }

  function showToast(message, isError) {
    toastMessage.textContent = message;
    toastEl.classList.toggle("is-error", Boolean(isError));
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
  }

  function render() {
    const text = textInput.value.trim();
    charCount.textContent = textInput.value.length;

    qrcodeEl.classList.add("is-updating");
    qrcodeEl.innerHTML = "";

    if (!text) {
      setPlaceholder(EMPTY_PLACEHOLDER);
      downloadBtn.disabled = true;
      copyBtn.disabled = true;
      qrInstance = null;
      qrcodeEl.classList.remove("is-updating");
      return;
    }

    const size = Number(sizeInput.value);

    try {
      qrInstance = new QRCode(qrcodeEl, {
        text: text,
        width: size,
        height: size,
        colorDark: colorDarkInput.value,
        colorLight: colorLightInput.value,
        correctLevel: QRCode.CorrectLevel[selectedCorrection],
      });
      placeholderEl.style.display = "none";
      downloadBtn.disabled = false;
      copyBtn.disabled = false;
    } catch (err) {
      qrcodeEl.innerHTML = "";
      setPlaceholder(ERROR_PLACEHOLDER);
      downloadBtn.disabled = true;
      copyBtn.disabled = true;
      qrInstance = null;
    }

    requestAnimationFrame(() => qrcodeEl.classList.remove("is-updating"));
  }

  function scheduleRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(render, 250);
  }

  function getQrDataUrl() {
    const img = qrcodeEl.querySelector("img");
    if (img) return Promise.resolve(img.src);

    const canvas = qrcodeEl.querySelector("canvas");
    if (canvas) return Promise.resolve(canvas.toDataURL("image/png"));

    return Promise.resolve(null);
  }

  function downloadQRCode() {
    getQrDataUrl().then((dataUrl) => {
      if (!dataUrl) return;
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = "qrcode.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast("PNG baixado com sucesso!");
    });
  }

  function copyQRCode() {
    if (!navigator.clipboard || !window.ClipboardItem) {
      showToast("Seu navegador não suporta copiar imagens.", true);
      return;
    }

    getQrDataUrl()
      .then((dataUrl) => {
        if (!dataUrl) throw new Error("no-image");
        return fetch(dataUrl).then((res) => res.blob());
      })
      .then((blob) => navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]))
      .then(() => showToast("QR Code copiado para a área de transferência!"))
      .catch(() => showToast("Não foi possível copiar a imagem.", true));
  }

  function updateHexLabels() {
    colorDarkHex.textContent = colorDarkInput.value.toUpperCase();
    colorLightHex.textContent = colorLightInput.value.toUpperCase();
  }

  function selectCorrection(value) {
    selectedCorrection = value;
    correctionButtons.forEach((btn) => {
      const isActive = btn.dataset.value === value;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-checked", String(isActive));
    });
    correctionHint.textContent = CORRECTION_HINTS[value];
  }

  function resetForm() {
    textInput.value = "";
    sizeInput.value = DEFAULTS.size;
    sizeValue.textContent = DEFAULTS.size;
    dimensionsBadge.textContent = `${DEFAULTS.size} × ${DEFAULTS.size} px`;
    colorDarkInput.value = DEFAULTS.colorDark;
    colorLightInput.value = DEFAULTS.colorLight;
    updateHexLabels();
    selectCorrection(DEFAULTS.correction);
    render();
    textInput.focus();
  }

  textInput.addEventListener("input", scheduleRender);

  sizeInput.addEventListener("input", () => {
    sizeValue.textContent = sizeInput.value;
    dimensionsBadge.textContent = `${sizeInput.value} × ${sizeInput.value} px`;
    scheduleRender();
  });

  correctionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectCorrection(btn.dataset.value);
      render();
    });
  });

  colorDarkInput.addEventListener("input", () => {
    updateHexLabels();
    render();
  });

  colorLightInput.addEventListener("input", () => {
    updateHexLabels();
    render();
  });

  downloadBtn.addEventListener("click", downloadQRCode);
  copyBtn.addEventListener("click", copyQRCode);
  resetBtn.addEventListener("click", resetForm);

  if (!navigator.clipboard || !window.ClipboardItem) {
    copyBtn.style.display = "none";
  }

  updateHexLabels();
  render();
})();
