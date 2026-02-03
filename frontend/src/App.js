import React, { useEffect, useState, useRef } from 'react';
import { Play, Square, RefreshCcw, Cpu, Target, Terminal as TerminalIcon } from 'lucide-react';
import './App.css';

function App() {
  const [data, setData] = useState({ x: 250, y: 250, angle: 0, obstacles: [], sensor_range: 95, cumulative_angle: 0, is_running: false });
  const [isRunning, setIsRunning] = useState(false);
  const [trail, setTrail] = useState([]);
  const [logs, setLogs] = useState([]);
  const [isColliding, setIsColliding] = useState(false);
  
  const socket = useRef(null);
  const prevAngleRef = useRef(0);
  const lastLogTimeRef = useRef(0);
  const logContainerRef = useRef(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  useEffect(() => {
    // Dynamic URL for Cloud Hosting
    const wsUrl = process.env.REACT_APP_WS_URL || "ws://127.0.0.1:8000/ws";
    socket.current = new WebSocket(wsUrl);

    socket.current.onmessage = (event) => {
      const newState = JSON.parse(event.data);
      setData(newState);
      if (newState.is_running) {
        setTrail(prev => [{x: newState.x, y: newState.y, id: Math.random()}, ...prev].slice(0, 30));
        const now = Date.now();
        if (Math.abs(newState.angle - prevAngleRef.current) > 0.1 && now - lastLogTimeRef.current > 2000) {
          setIsColliding(true);
          addLog("AI_CORE: Collision likely, executing evasion");
          lastLogTimeRef.current = now;
          setTimeout(() => setIsColliding(false), 200);
        }
      }
      prevAngleRef.current = newState.angle;
    };

    socket.current.onopen = () => addLog("SYSTEM: Telemetry link established");
    socket.current.onerror = () => addLog("CRITICAL: Connection failed");

    return () => { if (socket.current) socket.current.close(); };
  }, []);

  const addLog = (msg) => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    setLogs(prev => [...prev, `[${time}] ${msg}`]);
  };

  const sendAction = (action) => {
    if (socket.current?.readyState === WebSocket.OPEN) {
      socket.current.send(JSON.stringify({ action }));
      if(action !== "reset") {
        setIsRunning(action === "start");
        addLog(action === "start" ? "AI_CMD: Sequence Start" : "AI_CMD: System Halted");
      } else {
        setTrail([]);
        setLogs([]);
        addLog("AI_CMD: Full Reset Sequence");
      }
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.floatingLayer}>
        <img src="/uniabuja.png" alt="faint-bg" style={styles.bgLogoFaint} />
        {[...Array(10)].map((_, i) => (
          <Cpu key={i} size={100} className="float-anim" style={{...styles.floatingIcon, left: `${i * 10}%`, animationDelay: `${i * 1.5}s`}} />
        ))}
      </div>

      <div style={styles.content}>
        <header style={styles.header}>
          <img src="/uniabuja.png" alt="UniAbuja" style={styles.uniLogo} />
          <div style={styles.headerText}>
            <h1 style={styles.mainTitle}>Obstacle Avoidance Robot</h1>
            <p style={styles.subTitle}>CSC309: ARTIFICIAL INTELLIGENCE GROUP PROJECT</p>
            <div style={styles.groupBadge}>GROUP TEN</div>
          </div>
        </header>

        <div className="dashboard-layout">
          <div className="arena-wrapper">
            <div style={{
              ...styles.arena, 
              borderColor: isColliding ? '#ef4444' : '#334155',
              boxShadow: isColliding ? '0 0 50px rgba(239, 68, 68, 0.4)' : '0 10px 40px rgba(0,0,0,0.6)'
            }}>
              {trail.map((p, i) => (
                <div key={p.id} style={{...styles.trailPoint, left: p.x, top: p.y, opacity: (30 - i) / 30}} />
              ))}
              {data.obstacles.map((obs) => (
                <img key={obs.id} src={`/obstacle${obs.id}.svg`} alt="obs" style={{ ...styles.obstacle, left: obs.x - obs.r, top: obs.y - obs.r, width: obs.r * 2, height: obs.r * 2 }} />
              ))}
              <div style={{ ...styles.robot, left: data.x, top: data.y, transform: `translate(-50%, -50%) rotate(${data.angle}rad)` }}>
                <div style={{...styles.beam, width: data.sensor_range}} />
                <img src="/car.svg" alt="car" style={styles.carImg} />
              </div>
            </div>
          </div>

          <aside className="sidebar-aside">
            <div style={styles.glassCard}>
              <div style={styles.btnGroup}>
                {!isRunning ? 
                  <button onClick={() => sendAction('start')} style={styles.startBtn}><Play size={18} fill="white"/> RUN AI</button> :
                  <button onClick={() => sendAction('stop')} style={styles.stopBtn}><Square size={18} fill="white"/> STOP AI</button>
                }
                <button onClick={() => sendAction('reset')} style={styles.resetBtn}><RefreshCcw size={18}/> RESET</button>
              </div>
            </div>

            <div style={{...styles.glassCard, marginTop: '20px'}}>
              <h4 style={styles.cardTitle}><Target size={16}/> LIVE METRICS</h4>
              <div style={styles.statRow}><span>Complexity:</span> <b>{Math.round(data.cumulative_angle)}°</b></div>
              <div style={styles.statRow}><span>Radar:</span> <b>{(data.sensor_range / 10).toFixed(1)}m</b></div>
              <div style={styles.statRow}><span>X,Y Pos:</span> <b>{Math.round(data.x)},{Math.round(data.y)}</b></div>
            </div>

            <div style={{...styles.glassCard, marginTop: '20px', padding: '15px'}}>
              <h4 style={styles.cardTitle}><TerminalIcon size={16}/> AI SYSTEM LOGS</h4>
              <div ref={logContainerRef} style={styles.logContainer}>
                {logs.map((log, i) => <div key={i} style={styles.logEntry}>{log}</div>)}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#020617', color: '#f1f5f9', minHeight: '100vh', overflowX: 'hidden', position: 'relative' },
  floatingLayer: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'none' },
  bgLogoFaint: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '60%', opacity: 0.04 },
  floatingIcon: { position: 'absolute', top: '-120px', opacity: 0.05 },
  content: { position: 'relative', zIndex: 1, padding: '20px' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '20px', flexWrap: 'wrap' },
  uniLogo: { height: '80px', width: 'auto' },
  headerText: { textAlign: 'center' },
  mainTitle: { margin: 0, fontSize: '1.8rem', fontWeight: '900', textTransform: 'uppercase' },
  subTitle: { margin: '2px 0', color: '#94a3b8', fontSize: '12px' },
  groupBadge: { backgroundColor: '#4cd137', color: '#020617', padding: '3px 12px', borderRadius: '4px', fontSize: '12px', fontWeight: '900', display: 'table', margin: '5px auto 0 auto' },
  arena: { width: '500px', height: '500px', backgroundColor: 'rgba(30, 41, 59, 0.4)', backdropFilter: 'blur(15px)', WebkitBackdropFilter: 'blur(15px)', position: 'relative', border: '3px solid #334155', borderRadius: '30px', overflow: 'hidden' },
  trailPoint: { position: 'absolute', width: '8px', height: '8px', backgroundColor: '#4cd137', borderRadius: '50%', transform: 'translate(-50%, -50%)', zIndex: 1 },
  robot: { position: 'absolute', transition: '0.03s linear', zIndex: 10, display: 'flex', alignItems: 'center' },
  beam: { position: 'absolute', left: '25px', height: '3px', background: 'linear-gradient(90deg, #4cd137, transparent)', boxShadow: '0 0 15px #4cd137', top: '50%', transform: 'translateY(-50%)' },
  carImg: { width: '55px', height: 'auto', filter: 'brightness(0) invert(1)' },
  obstacle: { position: 'absolute', transition: 'all 1s ease-in-out', filter: 'brightness(0) invert(1)', zIndex: 5 },
  glassCard: { backgroundColor: 'rgba(255, 255, 255, 0.04)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', padding: '20px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.5)' },
  btnGroup: { display: 'flex', flexDirection: 'column', gap: '15px' },
  startBtn: { backgroundColor: '#22c55e', color: 'white', border: 'none', padding: '15px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
  stopBtn: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '15px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
  resetBtn: { backgroundColor: 'transparent', color: '#94a3b8', border: '1px solid #334155', padding: '15px', borderRadius: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' },
  cardTitle: { margin: '0 0 15px 0', color: '#4cd137', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 'bold' },
  statRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px', color: '#cbd5e1' },
  logContainer: { height: '100px', overflowY: 'auto', fontSize: '11px', fontFamily: 'monospace', color: '#94a3b8', paddingRight: '5px' },
  logEntry: { marginBottom: '6px', borderLeft: '2px solid #4cd137', paddingLeft: '10px' }
};

export default App;