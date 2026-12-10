# NetPlus Internet Speed Tester

A lightweight, responsive internet speed test that runs in your browser. It measures your connection to Cloudflare's network and displays download speed, upload speed, ping, and an approximate network location.

## Features

- Live download and upload measurements in Mbps
- Ping measurement in milliseconds
- Animated speed gauge while a test is running
- Approximate location based on your network IP, plus the Cloudflare edge location handling the test
- Responsive layout with dark and light themes
- No account or installation required

## Run locally

The project uses plain HTML, CSS, and JavaScript. From the project folder, start a local web server:

```powershell
py -m http.server 8000
```

Open [http://localhost:8000/Untitled-2.html](http://localhost:8000/Untitled-2.html) in your browser. Keep the server running while using the page. You can stop it with **Ctrl+C** in the terminal.

## Run a speed test

Select **START SPEED TEST**. The page measures ping, downloads about 6 MB, and uploads about 3 MB. The speed gauge updates during the download, and the final results remain visible until you run the test again. An internet connection is required.

Measurements run from your browser to Cloudflare's speed-test network. Results can vary with your Wi-Fi, device, browser, network conditions, and route to Cloudflare. They are estimates for that connection and route, not a guarantee of the speed to every website. Loaded latency is not measured.

## Location and privacy

The displayed city or region is an approximate location inferred from your public IP address. The test location is the Cloudflare edge data center that handled the request. Location lookup and speed measurements are sent directly from your browser to Cloudflare; the page does not ask for GPS access.

## Project files

| File | Purpose |
| --- | --- |
| `Untitled-2.html` | Page structure and displayed results |
| `Untitled-3.css` | Layout, responsive styles, themes, and animation |
| `Untitled-4.js` | Theme and menu controls, location lookup, and speed measurements |

## Requirements

- A modern browser with JavaScript enabled
- An internet connection to reach Cloudflare's measurement service

