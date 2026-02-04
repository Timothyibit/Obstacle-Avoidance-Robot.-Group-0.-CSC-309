# 🚀 Autonomous Obstacle Avoidance Robot (Group 10)

### **CSC309: Artificial Intelligence | University of Abuja**

A high-performance, real-time autonomous navigation simulation utilizing **Stochastic Reactive AI**. This project demonstrates a decoupled system architecture where a Python logic engine manages physics and perception, while a React dashboard provides live telemetry via secure WebSockets.

---

## 🏗️ System Architecture

The project implements a **Decoupled Full-Stack Architecture** to ensure zero-lag decision making:

* **The Brain (Backend):** Built with **FastAPI** (Python). It calculates the robot's perception, collision math, and movement vectors at a frequency of 20Hz.
* **The Body (Frontend):** Built with **React.js**. It provides a hardware-accelerated visualization of the robot's path, sensor beams, and live system logs.
* **The Nerve (Communication):** Uses **Full-Duplex WebSockets (WSS)** for persistent, real-time data streaming between the cloud server and the browser.

---

## 🧠 AI Methodology & Algorithms

### 1. Raycasting Perception

The robot utilizes a **3-Point Raycasting Array** to simulate proximity sensors. It "probes" the environment at the current heading () and  radians. By narrowing the sensor cone, the agent can distinguish between solid walls and narrow traversable gaps.

### 2. Stochastic Evasion (Symmetry Breaking)

To solve the **Limit Cycle Trajectory** problem (where robots get stuck in infinite wall-following loops), we implemented **Strategic Stochasticity**. Upon detecting a collision, the agent executes a turn with a **randomized variance** (between 0.4 and 1.2 radians). This non-deterministic behavior ensures the robot breaks out of geometric traps.

### 3. Responsive Matrix Scaling

To maintain coordinate accuracy on mobile devices, the UI uses **CSS Matrix Transforms**. This allows the 500px logic grid to scale perfectly to any screen size without affecting the underlying AI mathematics.

---

## 🛠️ Technology Stack

| Component | Technology |
| --- | --- |
| **Logic Engine** | Python 3.13 / FastAPI |
| **Interface** | React.js / Lucide-React |
| **Deployment** | Render (Backend) & Vercel (Frontend) |
| **Styling** | Glassmorphism UI (CSS3) |

---

## 🚦 Getting Started

### Prerequisites

* Python 3.8+
* Node.js & npm

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

```

### Frontend Setup

1. Create a `.env` file in the `frontend` directory.
2. Add: `REACT_APP_WS_URL=ws://127.0.0.1:8000/ws`
3. Run:

```bash
cd frontend
npm install
npm start

```

---

## 📈 Results

* **Real-time Telemetry:** Live tracking of cumulative turn angles and  coordinates.
* **Dynamic Obstacles:** Environment reshuffles every 4 seconds to test AI adaptability.
* **Loop Escape:** Successfully breaks out of "corner traps" using randomized evasion parameters.

---

## 👥 Group Ten Members

* Timothy Ibitoye (Lead Developer/Deployment)

---

University of Abuja | Department of Computer Science | 2026

