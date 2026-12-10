# NetPlus Internet Speed Tester

A lightweight, responsive internet speed test that runs in your browser. It measures your connection to Cloudflare's network and displays download speed, upload speed, ping, and an approximate network location.

NetPlus is designed to make a quick connection check easy to understand. Open the page, start a test, and watch the gauge respond as download data arrives. The layout keeps the main results visible together, so you can compare download and upload rates with the connection's response time. A compact set of quality indicators gives a simple reading of how the measured download speed may feel during common activities. These indicators are broad guidance, not a promise that every game, video, or call will perform the same way.

The test runs directly in your browser and sends its measurement requests to Cloudflare's public speed-test service. It first makes three small requests to estimate ping, then downloads two sample payloads and uploads two more. The download and upload rates are calculated from the amount of data transferred and the time taken. The test uses approximately 9 MB in total, so it is short while still transferring enough data to provide a useful estimate on many connections. Very fast or highly variable connections may produce results that differ from a longer test.

Ping here means the round-trip time for a small browser request to the test service. It is not an ICMP ping and does not measure every part of the path to other services. The speed readings describe the route between this browser and the Cloudflare edge that handles the requests. Your internet provider, Wi-Fi signal, router, device load, browser activity, network congestion, and routing decisions can all affect the result. Running the test again at another time or from another device may therefore show different numbers.

The speed gauge animates while measurements are in progress and updates during the download phase. A finished result stays on screen until you start another test. The page also offers a light theme and a mobile navigation drawer, and its layout adapts to smaller screens. The location card reports an approximate city or region based on the public IP address Cloudflare sees, alongside the code for the Cloudflare data center handling the request. This location is network-derived, not GPS-based, and routing may select a data center outside the nearest city.

For a useful comparison over time, test from the same device and location, pause large downloads, and repeat under similar Wi-Fi conditions. A single run can fluctuate with ordinary network traffic; several runs can give a better sense of your usual range. If results are consistently lower than expected, comparing wired and wireless connections can help you identify whether local Wi-Fi conditions contribute to the difference.

NetPlus is a static front end: it does not require an account, collect GPS coordinates, or save a test history to an application server. Requests go from your browser to Cloudflare, which receives the network information needed to serve and measure those requests. Your browser must be online, allow JavaScript, and be able to reach Cloudflare's measurement service for a test to complete. If a request fails or times out, the page reports an error so you can check your connection and try again.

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

