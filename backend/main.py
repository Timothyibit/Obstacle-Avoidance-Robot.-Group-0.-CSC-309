import os
import asyncio
import math
import random
import time
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# Allow all origins for the demo; in production, you'd list your Vercel URL
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class VirtualRobot:
    def __init__(self):
        self.width, self.height = 500, 500
        self.obstacles = []
        self.min_gap = 110
        self.x, self.y = 250, 250
        for i in range(1, 5):
            self.obstacles.append({"id": i, "x": 0, "y": 0, "r": 35})
            self.find_valid_spot(i - 1)
        self.last_refresh = time.time()
        self.target_obstacle_index = 0 
        self.reset()

    def find_valid_spot(self, index):
        max_attempts = 100
        for _ in range(max_attempts):
            new_x = random.randint(100, 400)
            new_y = random.randint(100, 400)
            is_valid = True
            if math.sqrt((new_x - self.x)**2 + (new_y - self.y)**2) < 150:
                is_valid = False
            if is_valid:
                for i, obs in enumerate(self.obstacles):
                    if i == index: continue
                    if math.sqrt((new_x - obs["x"])**2 + (new_y - obs["y"])**2) < self.min_gap:
                        is_valid = False
                        break
            if is_valid:
                self.obstacles[index]["x"], self.obstacles[index]["y"] = new_x, new_y
                break

    def refresh_one_obstacle(self):
        self.find_valid_spot(self.target_obstacle_index)
        self.target_obstacle_index = (self.target_obstacle_index + 1) % len(self.obstacles)
        self.last_refresh = time.time()

    def reset(self):
        self.x, self.y = 250, 250
        self.angle = random.uniform(0, 2 * math.pi)
        self.speed = 4.5
        self.is_running = False
        self.cumulative_angle = 0
        self.sensor_range = 95 

    def calculate_step(self):
        if not self.is_running: return
        if time.time() - self.last_refresh > 4: self.refresh_one_obstacle()
        
        will_collide = False
        for check_angle in [self.angle, self.angle - 0.15, self.angle + 0.15]:
            probe_x = self.x + math.cos(check_angle) * self.sensor_range
            probe_y = self.y + math.sin(check_angle) * self.sensor_range
            if probe_x < 20 or probe_x > 480 or probe_y < 20 or probe_y > 480:
                will_collide = True
                break
            for obs in self.obstacles:
                if math.sqrt((probe_x - obs["x"])**2 + (probe_y - obs["y"])**2) < (obs["r"] + 15):
                    will_collide = True
                    break

        if will_collide:
            turn = random.uniform(0.4, 1.2)
            self.angle += turn
            self.cumulative_angle += abs(math.degrees(turn))
        else:
            if random.random() < 0.03:
                self.angle += random.uniform(-0.1, 0.1)
            self.x += math.cos(self.angle) * self.speed
            self.y += math.sin(self.angle) * self.speed

    def get_state(self):
        return {"x": self.x, "y": self.y, "angle": self.angle, "obstacles": self.obstacles, 
                "sensor_range": self.sensor_range, "cumulative_angle": self.cumulative_angle, "is_running": self.is_running}

robot = VirtualRobot()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            try:
                data = await asyncio.wait_for(websocket.receive_json(), timeout=0.01)
                if data.get("action") == "start": robot.is_running = True
                if data.get("action") == "stop": robot.is_running = False
                if data.get("action") == "reset": robot.reset()
            except asyncio.TimeoutError: pass
            robot.calculate_step()
            await websocket.send_json(robot.get_state())
            await asyncio.sleep(0.05) 
    except WebSocketDisconnect: pass

if __name__ == "__main__":
    import uvicorn
    # Important for hosting: reads PORT from environment variable
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)