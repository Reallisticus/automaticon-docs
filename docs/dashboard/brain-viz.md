# Brain Visualization

The Brain tab is the primary view of the AUTOMATICON dashboard — a real-time 3D neural network that represents every agent as a node, every active connection as a line, and every communication as a particle effect.

Built with **Three.js**, the visualization runs in a WebGL canvas and updates live via WebSocket.

## How It Works

```mermaid
graph TB
    WS["WebSocket<br/>State Updates"] --> Scene["Three.js Scene"]
    Scene --> Nodes["Agent Nodes<br/>(Spheres)"]
    Scene --> Lines["Connection Lines"]
    Scene --> Particles["Communication<br/>Particles"]
    
    Nodes -->|click| ACP["Agent Control Panel"]
    Scene -->|click empty| AAP["Add Agent Panel"]

    style Scene fill:#2563eb,color:#fff
    style Nodes fill:#7c3aed,color:#fff
    style ACP fill:#059669,color:#fff
    style AAP fill:#d97706,color:#fff
```

### Agent Nodes

Each agent is rendered as a **glowing sphere** positioned in 3D space. The visual properties encode agent state:

| Property | Meaning |
|----------|---------|
| **Size** | Relative activity level — more active agents appear larger |
| **Color** | Agent status (see status colors below) |
| **Glow intensity** | Current session activity — brighter when processing |
| **Label** | Agent emoji + name displayed below the sphere |

### Status Colors

| Status | Color | Description |
|--------|-------|-------------|
| **Active** | 🟢 Green | Agent is processing messages or running tools |
| **Idle** | 🔵 Blue | Agent is online but not currently working |
| **Spawning** | 🟡 Yellow | Agent is creating a sub-agent session |
| **Error** | 🔴 Red | Agent encountered an error or is unresponsive |
| **Offline** | ⚫ Gray | Agent is configured but not running |

### Connection Lines

Lines between nodes represent **active connections** — parent-child spawn relationships, active coordination tasks, or direct message exchanges. Line properties:

- **Solid lines** — Persistent relationships (spawn permissions)
- **Animated lines** — Active communication happening right now
- **Line thickness** — Volume of recent interaction

### Communication Particles

When agents exchange messages or complete tasks, **particle effects** flow along the connection lines:

- Particles travel from sender to receiver
- Color matches the sending agent
- Burst effects on task completion
- Visible feedback for sub-agent spawn/complete cycles

## Interaction

### Click an Agent Node

Clicking any agent sphere opens the [Agent Control Panel](/dashboard/agent-panel) — a 480px slide-out with 5 tabs for full agent management.

::: tip Quick Preview
Hover over a node to see a preview card with the agent's name, model, current status, and active session count — without opening the full panel.
:::

### Click Empty Space

Clicking on empty 3D space (not on any agent node) opens the [Add Agent Panel](/dashboard/creating-agents) — a floating form where you can create a new agent on the fly.

### Camera Controls

The 3D scene supports full camera manipulation:

| Control | Action |
|---------|--------|
| **Left-click + drag** | Orbit the camera around the scene |
| **Right-click + drag** | Pan the camera |
| **Scroll wheel** | Zoom in/out |
| **Double-click node** | Center and zoom to that agent |
| **Middle-click + drag** | Alternative pan control |

The camera smoothly animates between positions. When you open an Agent Control Panel, the camera subtly adjusts to keep the selected node visible.

## Real-Time Updates

The Brain visualization subscribes to WebSocket events from the dashboard backend. Updates arrive in real-time for:

- **Agent status changes** — Node color updates immediately
- **New sessions** — Connection lines appear
- **Message exchanges** — Particle effects trigger
- **Agent creation/deletion** — Nodes appear/disappear with animation
- **Cost/token updates** — Reflected in hover cards

No polling is involved — all updates are push-based through the WebSocket connection.

## Layout Algorithm

Agents are positioned using a force-directed layout that:

1. Spaces nodes evenly to avoid overlap
2. Groups agents that frequently interact closer together
3. Places the main coordinator (Claw) near the center
4. Animates smoothly when agents are added or removed

The layout recalculates on agent roster changes but maintains stable positions during normal operation.

## Performance

The visualization is optimized for smooth rendering:

- **WebGL 2.0** rendering via Three.js
- **Instanced geometry** for particles
- **LOD (Level of Detail)** — reduced detail at distance
- **RequestAnimationFrame** loop with delta timing
- Handles 20+ agent nodes at 60fps on modern hardware

::: details GPU Considerations
The Brain visualization requires WebGL support. On machines without dedicated GPUs, the particle effects are automatically reduced to maintain framerate. The dashboard detects capability and adjusts quality settings.
:::

## Next Steps

- [Agent Control Panel](/dashboard/agent-panel) — What happens when you click a node
- [Creating Agents](/dashboard/creating-agents) — Adding agents from the Brain view
- [Dashboard Overview](/dashboard/) — Back to the main dashboard guide
