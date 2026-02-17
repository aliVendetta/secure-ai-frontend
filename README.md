# 🎥 SecureEye Frontend – WebRTC Camera Viewer

This is the frontend client for **SecureEye AI Surveillance System**.

It connects to the FastAPI backend using WebRTC and streams RTSP cameras in real-time, while receiving AI detection results over a WebRTC DataChannel.

---

# 🚀 Features

- ✅ Real-time camera streaming via WebRTC
- ✅ Multiple camera support
- ✅ Automatic connection handling
- ✅ AI detection overlays
- ✅ Detection data via DataChannel
- ✅ Works with Replit deployment
- ✅ Secure API key support

---

# 🏗 How It Works

Frontend Flow:

1. Fetch camera list from backend
2. User selects camera
3. Browser creates WebRTC SDP offer
4. Offer sent to backend `/api/webrtc/{camera_id}`
5. Backend returns SDP answer
6. WebRTC connection established
7. Video stream plays
8. Detection data received via DataChannel

---

# 🔌 Backend Requirement

Backend must be running:

```
uvicorn main:app --host 0.0.0.0 --port 8000
```

And publicly accessible (if frontend is on Replit).

Example backend URL:

```
https://your-backend-domain.com
```

---

# ⚙ Configuration

Inside your frontend JavaScript, update:

```javascript
const API_BASE_URL = "https://your-backend-domain.com";
const API_KEY = "your_generated_api_key";
```

Replace with your actual backend URL and API key.

---

# 🧠 WebRTC Connection Code Example

```javascript
async function connectCamera(cameraId) {
    const pc = new RTCPeerConnection();

    const video = document.getElementById("video");
    pc.ontrack = (event) => {
        video.srcObject = event.streams[0];
    };

    const channel = pc.createDataChannel("detections");

    channel.onmessage = (event) => {
        const detections = JSON.parse(event.data);
        console.log("Detections:", detections);
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);

    const response = await fetch(`${API_BASE_URL}/api/webrtc/${cameraId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "x-api-key": API_KEY
        },
        body: JSON.stringify({
            sdp: pc.localDescription.sdp,
            type: pc.localDescription.type
        })
    });

    const answer = await response.json();
    await pc.setRemoteDescription(answer);
}
```

---

# 📦 Project Structure

```
frontend/
│
├── index.html
├── script.js
├── style.css
└── README.md
```

---

# 🖥 index.html Example

```html
<!DOCTYPE html>
<html>
<head>
    <title>SecureEye Viewer</title>
</head>
<body>
    <h1>SecureEye Camera Viewer</h1>
    <video id="video" autoplay playsinline controls></video>

    <script src="script.js"></script>
</body>
</html>
```

---

# 🌍 Deploying on Replit

1. Create new Replit project
2. Choose HTML/CSS/JS template
3. Upload:
   - index.html
   - script.js
   - style.css
4. Set backend URL inside script.js
5. Click Run

Replit will give you a public URL.

---

# 🔐 HTTPS Requirement

WebRTC requires HTTPS.

If backend is not HTTPS:
- Browser will block camera stream
- Use:
  - Nginx + SSL
  - Cloudflare
  - Railway / Render / VPS with SSL

---

# 🧪 Troubleshooting

## WebRTC connects but no video

Check:
- Backend running
- Correct API key
- ICE state in browser console
- Backend logs

## CORS errors

Ensure backend has:

```python
allow_origins=["*"]
```

or specific frontend URL.

---

# 📡 DataChannel Detections

Backend sends detection objects like:

```json
[
  {
    "label": "person",
    "confidence": 0.87,
    "bbox": [120, 80, 300, 400]
  }
]
```

You can draw bounding boxes using Canvas overlay.

---

# 🚀 Production Setup

Recommended:

- Backend on VPS (Ubuntu)
- Frontend on:
  - Replit
  - Vercel
  - Netlify
- HTTPS enabled
- TURN server for NAT traversal

---

# 🔮 Future Improvements

- Camera grid view
- Alert notifications
- Real-time bounding box overlay
- Login system
- Role-based access
- Mobile responsive UI

---

# 🎯 Summary

This frontend:

- Connects to SecureEye backend
- Streams RTSP camera in real-time
- Displays AI detection results
- Supports multi-viewer architecture
- Designed for Replit deployment

