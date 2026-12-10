/* ============================================================
 * Canvas 一鍵合成並下載牌陣結果圖
 * ============================================================ */
function loadImageForCanvas(src) {
  return new Promise((resolve) => {
    const img = new Image();
    const isAbsoluteCrossOrigin = /^https?:\/\//i.test(src) && !src.startsWith(window.location.origin);
    if (window.location.protocol !== "file:" && isAbsoluteCrossOrigin) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function canvasToBlob(canvas, type = "image/png") {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("canvas.toBlob returned null"));
      }, type);
    } else {
      try {
        const dataUrl = canvas.toDataURL(type);
        const byteStr = atob(dataUrl.split(",")[1]);
        const arr = new Uint8Array(byteStr.length);
        for (let i = 0; i < byteStr.length; i++) arr[i] = byteStr.charCodeAt(i);
        resolve(new Blob([arr], { type }));
      } catch (err) {
        reject(err);
      }
    }
  });
}

function triggerBlobDownload(blobUrl, filename) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = blobUrl;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

let activeExportPreviewUrl = null;

function closeExportPreviewModal() {
  const modal = document.getElementById("exportPreviewModal");
  if (!modal) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  const imgEl = modal.querySelector(".export-preview-img");
  if (imgEl) imgEl.src = "";
  if (activeExportPreviewUrl) {
    URL.revokeObjectURL(activeExportPreviewUrl);
    activeExportPreviewUrl = null;
  }
}

function openExportPreviewModal(blob, filename) {
  if (activeExportPreviewUrl) {
    URL.revokeObjectURL(activeExportPreviewUrl);
    activeExportPreviewUrl = null;
  }

  const blobUrl = URL.createObjectURL(blob);
  activeExportPreviewUrl = blobUrl;

  let modal = document.getElementById("exportPreviewModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "exportPreviewModal";
    modal.className = "card-lightbox export-preview-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
      <div class="lightbox-dialog export-preview-dialog">
        <button type="button" class="lightbox-close" id="exportPreviewCloseBtn" aria-label="關閉">×</button>
        <div class="export-preview-title">✦ 專屬牌陣結果圖 ✦</div>
        <div class="export-preview-hint">長按下方圖片可直接「儲存圖片」到手機相簿</div>
        <div class="export-preview-img-box">
          <img class="export-preview-img" id="exportPreviewImg" src="" alt="專屬牌陣結果圖" />
        </div>
        <div class="export-preview-actions">
          <button type="button" class="btn-save-img export-action-btn" id="exportShareBtn">儲存到相簿／分享</button>
          <button type="button" class="btn-secondary export-action-btn" id="exportDownloadBtn">下載 PNG 檔案</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#exportPreviewCloseBtn").addEventListener("click", closeExportPreviewModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeExportPreviewModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeExportPreviewModal();
      }
    });
  }

  const imgEl = modal.querySelector("#exportPreviewImg");
  const shareBtn = modal.querySelector("#exportShareBtn");
  const downloadBtn = modal.querySelector("#exportDownloadBtn");
  imgEl.src = blobUrl;

  let shareFile = null;
  let canShareFile = false;
  try {
    if (typeof File !== "undefined" && typeof navigator.share === "function") {
      shareFile = new File([blob], filename, { type: "image/png" });
      canShareFile = !navigator.canShare || navigator.canShare({ files: [shareFile] });
    }
  } catch (e) {
    canShareFile = false;
  }

  shareBtn.style.display = canShareFile ? "inline-flex" : "none";
  shareBtn.onclick = async () => {
    if (!shareFile) return;
    try {
      await navigator.share({ files: [shareFile], title: "線上星星塔羅牌" });
    } catch (err) {
      if (err && err.name === "AbortError") return;
      triggerBlobDownload(blobUrl, filename);
    }
  };

  downloadBtn.onclick = () => {
    triggerBlobDownload(blobUrl, filename);
  };

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
  const chars = Array.from(text || "");
  let line = "";
  let curY = y;
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.slice(0, -1) + "…", x, curY);
        return curY + lineHeight;
      }
      ctx.fillText(line, x, curY);
      line = chars[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

function drawCoverFitImage(ctx, img, x, y, w, h, isReversed = false) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const scale = Math.max(w / img.width, h / img.height);
  const dw = img.width * scale;
  const dh = img.height * scale;
  if (isReversed) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(Math.PI);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  } else {
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }
  ctx.restore();
}

async function saveReadingImage(snapshot, btnEl) {
  const snap = snapshot || (typeof lastReadingSnapshot !== "undefined" ? lastReadingSnapshot : null);
  const saveBtn = btnEl || document.getElementById("saveImgBtn");
  if (!snap || !saveBtn) return;
  const originalLabel = saveBtn.textContent;
  saveBtn.disabled = true;
  saveBtn.textContent = "正在合成結果圖…";

  try {
    const W = 1080;
    const H = 1860;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 深色星空漸層背景
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#141029");
    bgGrad.addColorStop(0.5, "#0d0a1c");
    bgGrad.addColorStop(1, "#070510");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 柔和星光暈染
    const glow = ctx.createRadialGradient(W / 2, 180, 40, W / 2, 180, 560);
    glow.addColorStop(0, "rgba(216, 180, 103, 0.16)");
    glow.addColorStop(1, "rgba(216, 180, 103, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // 頁首標題
    ctx.textAlign = "center";
    ctx.fillStyle = "#f1f5ff";
    ctx.font = '700 40px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText("✦ 線上星星塔羅牌 ✦", W / 2, 102);

    const shortTitle = snap.subject ? snap.subject.shortTitle : snap.category.split("｜")[0];
    ctx.fillStyle = "#f8f5ee";
    ctx.font = '700 28px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(shortTitle, W / 2, 150);

    ctx.fillStyle = "#aba3c2";
    ctx.font = '400 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`抽牌時間：${snap.timestamp}`, W / 2, 188);

    // 頂部區：左側神諭感應牌 ＋ 右側能量總評（無框純底色）
    const topBoxX = 58;
    const topBoxY = 216;
    const topBoxW = W - 116;
    const topBoxH = 290;
    drawRoundedRectPath(ctx, topBoxX, topBoxY, topBoxW, topBoxH, 18);
    ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
    ctx.fill();

    const isOracleCover = snap.coverCard && snap.coverCard.type === "oracle";
    const coverSrc = isOracleCover
      ? snap.coverCard.src
      : `${CONFIG.IMAGE_DIR}/${String(snap.coverCard.id).padStart(2, "0")}.${CONFIG.IMAGE_EXT}`;
    const coverImg = await loadImageForCanvas(coverSrc);

    const covW = 180;
    const covH = 240;
    const covX = topBoxX + 26;
    const covY = topBoxY + 25;
    drawRoundedRectPath(ctx, covX, covY, covW, covH, 12);
    ctx.save();
    ctx.clip();
    if (coverImg) {
      drawCoverFitImage(ctx, coverImg, covX, covY, covW, covH, false);
    } else {
      ctx.fillStyle = "#1b1633";
      ctx.fillRect(covX, covY, covW, covH);
    }
    ctx.restore();
    drawRoundedRectPath(ctx, covX, covY, covW, covH, 12);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // 右側能量總評摘要
    const infoX = covX + covW + 28;
    const infoMaxW = topBoxX + topBoxW - infoX - 24;
    ctx.textAlign = "left";
    const ins = snap.insight || buildReadingInsight(snap.subject, snap.cards);
    ctx.fillStyle = "#f5e2b0";
    ctx.font = '700 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText(`✦ 能量總評：${ins.badge}（正 ${ins.uprightCount} / 逆 ${ins.revCount}）`, infoX, topBoxY + 56);

    ctx.fillStyle = "#d8b467";
    ctx.font = '600 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    const elLine = ins.elementMeta.map(e => `${e.label.replace("・", "")} ${ins.counts[e.key]}`).join("  ｜  ");
    ctx.fillText(elLine, infoX, topBoxY + 94);

    ctx.fillStyle = "#f0ecf8";
    ctx.font = '400 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    drawWrappedText(ctx, ins.leadText, infoX, topBoxY + 136, infoMaxW, 31, 4);

    // 預載 9 張塔羅牌圖
    const cardImgs = await Promise.all(
      snap.cards.map(item => {
        const pad = String(item.id).padStart(2, "0");
        return loadImageForCanvas(`${CONFIG.IMAGE_DIR}/${pad}.${CONFIG.IMAGE_EXT}`);
      })
    );

    // 繪製三組 9 張牌（每組橫排 3 張）
    const startY = 540;
    const groupGapY = 365;
    const cardW = 190;
    const cardH = 285;
    const cardGapX = 56;
    const rowStartX = (W - (cardW * 3 + cardGapX * 2)) / 2;

    for (let g = 0; g < 3; g++) {
      const gy = startY + g * groupGapY;
      ctx.textAlign = "left";
      ctx.fillStyle = "#f5e2b0";
      ctx.font = '700 22px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
      ctx.fillText(`✦ ${snap.groupLabels[g]}`, rowStartX, gy);

      for (let j = 0; j < 3; j++) {
        const idx = g * 3 + j;
        const item = snap.cards[idx];
        const cardObj = FULL_DECK.find(c => c.id === item.id) || FULL_DECK[0];
        const pad = String(cardObj.id).padStart(2, "0");
        const cx = rowStartX + j * (cardW + cardGapX);
        const cy = gy + 26;

        // 卡片底框
        drawRoundedRectPath(ctx, cx, cy, cardW, cardH, 12);
        ctx.fillStyle = "#fdfbf7";
        ctx.fill();

        const artH = cardH - 42;
        const img = cardImgs[idx];
        ctx.save();
        drawRoundedRectPath(ctx, cx, cy, cardW, cardH, 12);
        ctx.clip();
        if (img) {
          drawCoverFitImage(ctx, img, cx, cy, cardW, artH, !!item.rev);
        } else {
          // 尚無牌圖時繪製精緻星象替代牌面
          const phGrad = ctx.createLinearGradient(cx, cy, cx, cy + artH);
          phGrad.addColorStop(0, "#211a3e");
          phGrad.addColorStop(1, "#120e24");
          ctx.fillStyle = phGrad;
          ctx.fillRect(cx, cy, cardW, artH);
          ctx.textAlign = "center";
          ctx.fillStyle = "#d8b467";
          ctx.font = '700 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
          ctx.fillText(`NO. ${pad}`, cx + cardW / 2, cy + artH / 2 - 24);
          ctx.fillStyle = "#f5e2b0";
          ctx.font = '700 24px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
          ctx.fillText(cardObj.name, cx + cardW / 2, cy + artH / 2 + 12);
          ctx.fillStyle = "#aba3c2";
          ctx.font = '400 13px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
          ctx.fillText(cardObj.en, cx + cardW / 2, cy + artH / 2 + 40);
        }

        // 底部白底牌名列（置中顯示牌名，不顯示正逆位標籤）
        ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
        ctx.fillRect(cx, cy + artH, cardW, 42);
        ctx.restore();

        ctx.textAlign = "left";
        ctx.fillStyle = "#1e293b";
        ctx.font = '700 13px "Cinzel", "Times New Roman", serif';
        ctx.fillText(`${pad} ${cardObj.en.toUpperCase()}`, cx + 10, cy + artH + 26, cardW - 20);

        drawRoundedRectPath(ctx, cx, cy, cardW, cardH, 12);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    // 底部小提醒與版權（無框對話泡泡感）
    const tipBoxY = 1648;
    drawRoundedRectPath(ctx, 58, tipBoxY, W - 116, 112, 16);
    ctx.fillStyle = "rgba(232, 153, 184, 0.12)";
    ctx.fill();

    ctx.textAlign = "left";
    ctx.fillStyle = "#f7d6e4";
    ctx.font = '500 20px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    drawWrappedText(ctx, ins.tipText, 82, tipBoxY + 42, W - 164, 32, 3);

    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(171, 163, 194, 0.8)";
    ctx.font = '400 18px "Noto Sans TC", "Microsoft JhengHei", sans-serif';
    ctx.fillText("線上星星塔羅牌  ｜  專屬抽牌結果紀錄", W / 2, 1806);

    const blob = await canvasToBlob(canvas, "image/png");
    const dateTag = getTodayDateKey();
    const filename = `星星塔羅牌_${shortTitle}_${dateTag}.png`;

    if (isMobileDevice()) {
      openExportPreviewModal(blob, filename);
      saveBtn.textContent = "已產生牌陣圖片！";
      setTimeout(() => { saveBtn.textContent = originalLabel; }, 2500);
    } else {
      const blobUrl = URL.createObjectURL(blob);
      triggerBlobDownload(blobUrl, filename);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);

      saveBtn.textContent = "已儲存牌陣圖片！";
      setTimeout(() => { saveBtn.textContent = originalLabel; }, 2500);
    }
  } catch (err) {
    console.error("合成牌陣圖片失敗：", err);
    if (window.location.protocol === "file:") {
      alert("本機雙擊檔案開啟時瀏覽器會限制圖片匯出，請透過本機伺服器（localhost）或正式網址開啟即可一鍵下載圖片。");
    } else {
      alert("圖片合成失敗，請稍後再試或使用手機截圖保存。");
    }
    saveBtn.textContent = originalLabel;
  } finally {
    saveBtn.disabled = false;
  }
}
