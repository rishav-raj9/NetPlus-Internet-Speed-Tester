"use strict";

const $ = (selector) => document.querySelector(selector);
const themeToggle = $("#themeToggle");
const menuToggle = $("#menuToggle");
const mobileDrawer = $("#mobileDrawer");
const drawerOverlay = $("#drawerOverlay");
const dashboard = $(".dashboard");
const startButton = $(".start-btn");
const status = $("#testStatus");
const endpoint = "https://speed.cloudflare.com";
const formatter = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20_000);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeout);
  }
}

function setTheme() {
  document.body.classList.toggle("light-mode");
  themeToggle?.setAttribute("aria-pressed", String(document.body.classList.contains("light-mode")));
}

themeToggle?.addEventListener("click", setTheme);
mobileDrawer?.querySelectorAll("button")[1]?.addEventListener("click", setTheme);

async function showLocation() {
  const userLocation = $("#userLocation");
  const edgeLocation = $("#edgeLocation");
  try {
    const response = await fetchWithTimeout(`${endpoint}/meta`, { cache: "no-store", mode: "cors" });
    if (!response.ok) throw new Error(`Location lookup failed (${response.status}).`);
    const metadata = await response.json();
    const countryName = metadata.country
      ? new Intl.DisplayNames([navigator.language], { type: "region" }).of(metadata.country)
      : "";
    const place = [metadata.city, metadata.region, countryName].filter(Boolean).join(", ");
    if (userLocation) userLocation.textContent = place || "Location unavailable";
    if (edgeLocation && metadata.colo) edgeLocation.textContent = `Cloudflare edge (${metadata.colo})`;
  } catch {
    if (userLocation) userLocation.textContent = "Location unavailable";
    if (edgeLocation) edgeLocation.textContent = "Cloudflare edge";
  }
}

showLocation();

function openDrawer() {
  if (!mobileDrawer || !drawerOverlay || !menuToggle) return;
  mobileDrawer.classList.add("active");
  drawerOverlay.classList.add("active");
  menuToggle.textContent = "\u00d7";
  menuToggle.setAttribute("aria-label", "Close navigation menu");
  menuToggle.setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
}

function closeDrawer() {
  if (!mobileDrawer || !drawerOverlay || !menuToggle) return;
  mobileDrawer.classList.remove("active");
  drawerOverlay.classList.remove("active");
  menuToggle.textContent = "\u2630";
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  menuToggle.setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

menuToggle?.addEventListener("click", () => {
  mobileDrawer?.classList.contains("active") ? closeDrawer() : openDrawer();
});
drawerOverlay?.addEventListener("click", closeDrawer);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDrawer();
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 700) closeDrawer();
});

function setQuality(speed) {
  const stars = speed >= 100 ? 5 : speed >= 50 ? 4 : speed >= 20 ? 3 : speed >= 5 ? 2 : 1;
  const fullStar = String.fromCharCode(9733);
  const emptyStar = String.fromCharCode(9734);
  document.querySelectorAll(".quality-item span:last-child").forEach((rating) => {
    rating.textContent = fullStar.repeat(stars) + emptyStar.repeat(5 - stars);
  });
}

function setGauge(speed) {
  const number = $(".speed-number");
  const arc = $(".gauge svg circle:last-of-type");
  if (number) number.textContent = formatter.format(speed);
  if (arc) arc.style.strokeDashoffset = String(520 * (1 - Math.min(speed / 500, 1)));
}

async function measureLatency() {
  const results = [];
  for (let i = 0; i < 3; i += 1) {
    const started = performance.now();
    const response = await fetchWithTimeout(`${endpoint}/__down?bytes=0&cache=${Date.now()}-${i}`, {
      cache: "no-store",
      mode: "cors",
    });
    if (!response.ok) throw new Error(`Latency request failed (${response.status}).`);
    await response.arrayBuffer();
    results.push(performance.now() - started);
  }
  return results.reduce((sum, value) => sum + value, 0) / results.length;
}

async function measureTransfer(direction, sizes, onProgress = () => {}) {
  let totalBytes = 0;
  let totalSeconds = 0;

  for (const size of sizes) {
    const started = performance.now();
    let response;
    if (direction === "download") {
      response = await fetchWithTimeout(`${endpoint}/__down?bytes=${size}&cache=${Date.now()}`, {
        cache: "no-store",
        mode: "cors",
      });
      if (!response.ok) throw new Error(`Download request failed (${response.status}).`);

      if (response.body?.getReader) {
        const reader = response.body.getReader();
        let loaded = 0;
        let lastUpdate = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          loaded += value.byteLength;
          const now = performance.now();
          if (now - lastUpdate >= 100) {
            onProgress((loaded * 8) / ((now - started) / 1000) / 1_000_000);
            lastUpdate = now;
          }
        }
        totalBytes += loaded;
        onProgress((loaded * 8) / ((performance.now() - started) / 1000) / 1_000_000);
      } else {
        const body = await response.arrayBuffer();
        totalBytes += body.byteLength;
      }
    } else {
      const body = new Uint8Array(size);
      response = await fetchWithTimeout(`${endpoint}/__up?bytes=${size}`, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body,
        cache: "no-store",
        mode: "cors",
      });
      if (!response.ok) throw new Error(`Upload request failed (${response.status}).`);
      await response.arrayBuffer();
      totalBytes += size;
    }
    totalSeconds += (performance.now() - started) / 1000;
  }

  if (totalSeconds <= 0 || totalBytes <= 0) throw new Error("No data was transferred.");
  return (totalBytes * 8) / totalSeconds / 1_000_000;
}

function showLatency(selector, milliseconds) {
  const element = $(selector);
  if (element) element.textContent = `${formatter.format(milliseconds)} ms`;
}

startButton?.addEventListener("click", async () => {
  if (startButton.disabled) return;

  startButton.disabled = true;
  startButton.textContent = "TESTING...";
  dashboard?.classList.add("is-testing");
  if (status) status.textContent = "Measuring latency...";
  ["#downloadValue", "#uploadValue", "#pingValue", "#downloadLatencyValue", "#uploadLatencyValue"].forEach((selector) => {
    const element = $(selector);
    if (element) element.textContent = "--";
  });
  const speedNumber = $(".speed-number");
  if (speedNumber) speedNumber.textContent = "...";

  try {
    const ping = await measureLatency();
    showLatency("#pingValue", ping);

    if (status) status.textContent = "Measuring download speed...";
    const download = await measureTransfer("download", [1_000_000, 5_000_000], setGauge);
    const downloadValue = $("#downloadValue");
    if (downloadValue) downloadValue.textContent = formatter.format(download);
    setGauge(download);
    setQuality(download);

    if (status) status.textContent = "Measuring upload speed...";
    const upload = await measureTransfer("upload", [1_000_000, 2_000_000]);
    const uploadValue = $("#uploadValue");
    if (uploadValue) uploadValue.textContent = formatter.format(upload);
    if (status) status.textContent = "Test complete. Download and upload were measured from this browser to Cloudflare's nearest edge. Loaded latency is not measured.";
  } catch (error) {
    if (status) status.textContent = `The speed test failed: ${error.message} Check your connection and try again.`;
    if (speedNumber) speedNumber.textContent = "Error";
  } finally {
    dashboard?.classList.remove("is-testing");
    startButton.disabled = false;
    startButton.textContent = "RUN SPEED TEST AGAIN";
  }
});
