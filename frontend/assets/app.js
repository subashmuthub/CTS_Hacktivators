import { api } from "./api.js";

const tabs = [
  { id: "dashboard", label: "Dashboard" },
  { id: "ingestion", label: "Data Ingestion" },
  { id: "prediction", label: "Prediction" },
  { id: "alerts", label: "Alerts" },
  { id: "routes", label: "Route Optimization" },
  { id: "config", label: "Auth & Config" },
  { id: "apiMap", label: "API Map" },
];

const state = {
  activeTab: "dashboard",
  ws: null,
};

const viewRoot = document.getElementById("viewRoot");
const navRoot = document.getElementById("tabNav");
const baseUrlInput = document.getElementById("baseUrl");
const saveBaseUrlBtn = document.getElementById("saveBaseUrl");
const metricCardTemplate = document.getElementById("metricCardTemplate");

baseUrlInput.value = api.getBaseUrl();

saveBaseUrlBtn.addEventListener("click", () => {
  api.saveBaseUrl(baseUrlInput.value.trim());
  toast("Base URL updated");
});

function toast(message) {
  const note = document.createElement("p");
  note.className = "footer-note";
  note.textContent = message;
  viewRoot.prepend(note);
  setTimeout(() => note.remove(), 2500);
}

function safeStringify(data) {
  return JSON.stringify(data, null, 2);
}

function setErrorOutput(output, error) {
  output.textContent = `Request failed: ${error.message}`;
}

function createPanel(title, subtitle = "") {
  const panel = document.createElement("article");
  panel.className = "panel card";
  panel.innerHTML = `<h2>${title}</h2>${subtitle ? `<p class="small">${subtitle}</p>` : ""}`;
  return panel;
}

function renderNav() {
  navRoot.innerHTML = "";

  tabs.forEach((tab) => {
    const btn = document.createElement("button");
    btn.textContent = tab.label;
    btn.className = state.activeTab === tab.id ? "active" : "";
    btn.addEventListener("click", () => {
      state.activeTab = tab.id;
      renderNav();
      renderView();
    });
    navRoot.appendChild(btn);
  });
}

function renderDashboard() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const metricsGrid = document.createElement("div");
  metricsGrid.className = "grid cols-2";

  const metricsLoading = document.createElement("p");
  metricsLoading.className = "small";
  metricsLoading.textContent = "Loading metrics from backend...";
  metricsGrid.appendChild(metricsLoading);

  const alertsPanel = createPanel("Recent Alerts", "Live incidents pushed via WebSocket");
  const list = document.createElement("div");
  list.className = "alert-list";
  list.innerHTML = '<p class="small">Loading alerts from backend...</p>';

  alertsPanel.appendChild(list);

  const routePanel = createPanel("Top Alternative Routes", "ETA + cost + risk comparison");
  const routeList = document.createElement("div");
  routeList.className = "route-list";
  routeList.innerHTML = '<p class="small">Loading alternatives from backend...</p>';

  routePanel.appendChild(routeList);

  void (async () => {
    try {
      const metrics = await api.getDashboardMetrics();
      metricsGrid.innerHTML = "";

      const metricItems = [
        {
          label: "Disruptions Predicted",
          value: String(metrics.disruptions_predicted ?? "-"),
          trend: "live backend data",
        },
        {
          label: "Active High-Risk Lanes",
          value: String(metrics.active_high_risk_lanes ?? "-"),
          trend: "live backend data",
        },
        {
          label: "On-Time Delivery",
          value: `${metrics.on_time_delivery ?? "-"}%`,
          trend: "live backend data",
        },
        {
          label: "Estimated Cost Saved",
          value: `Rs. ${metrics.estimated_cost_saved ?? "-"}`,
          trend: "live backend data",
        },
      ];

      metricItems.forEach((item) => {
        const node = metricCardTemplate.content.firstElementChild.cloneNode(true);
        node.querySelector(".metric-label").textContent = item.label;
        node.querySelector(".metric-value").textContent = item.value;
        node.querySelector(".metric-trend").textContent = item.trend;
        metricsGrid.appendChild(node);
      });
    } catch (error) {
      metricsGrid.innerHTML = `<p class="small">Request failed: ${error.message}</p>`;
    }

    try {
      const alerts = await api.getActiveAlerts();
      list.innerHTML = "";

      alerts.forEach((a) => {
        const severity = String(a.severity || "LOW").toLowerCase();
        const item = document.createElement("div");
        item.className = "alert";
        item.innerHTML = `<div class="actions"><span class="badge ${severity}">${a.severity}</span><span class="small">${a.id} • ${a.time}</span></div><p>${a.message}</p>`;
        list.appendChild(item);
      });
    } catch (error) {
      list.innerHTML = `<p class="small">Request failed: ${error.message}</p>`;
    }

    try {
      const routes = await api.getRouteAlternatives();
      routeList.innerHTML = "";

      routes.forEach((r) => {
        const item = document.createElement("div");
        item.className = "route";
        item.innerHTML = `<h4>${r.path}</h4><p class="small">ETA: ${r.eta} | Cost: ${r.cost} | Risk: ${r.risk}</p>`;
        routeList.appendChild(item);
      });
    } catch (error) {
      routeList.innerHTML = `<p class="small">Request failed: ${error.message}</p>`;
    }
  })();

  wrapper.append(metricsGrid, alertsPanel, routePanel);
  return wrapper;
}

function renderIngestion() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const panel = createPanel("Data Ingestion", "Weather, IoT, ERP sources");
  panel.innerHTML += `
    <div class="actions">
      <button class="btn-soft" data-kind="weather">Run Weather Ingestion</button>
      <button class="btn-soft" data-kind="iot">Run IoT Ingestion</button>
      <button class="btn-soft" data-kind="erp">Run ERP Ingestion</button>
      <button class="btn" id="checkIngestionStatus">GET /ingest/status</button>
    </div>
    <pre class="output" id="ingestionOutput">Trigger an action...</pre>
  `;

  const output = panel.querySelector("#ingestionOutput");
  panel.querySelectorAll("[data-kind]").forEach((btn) => {
    btn.addEventListener("click", async (event) => {
      const kind = event.target.getAttribute("data-kind");
      output.textContent = "Loading...";
      try {
        const result = await api.triggerIngestion(kind, { source: "frontend" });
        output.textContent = safeStringify(result);
      } catch (error) {
        setErrorOutput(output, error);
      }
    });
  });

  panel.querySelector("#checkIngestionStatus").addEventListener("click", async () => {
    output.textContent = "Loading...";
    try {
      output.textContent = safeStringify(await api.getIngestionStatus());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  wrapper.appendChild(panel);
  return wrapper;
}

function renderPrediction() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const panel = createPanel("Prediction Engine", "LSTM + XGBoost confidence insights");
  panel.innerHTML += `
    <div class="form-grid cols-2">
      <input id="laneId" placeholder="Lane ID (e.g. IN-CHE-BLR)" value="IN-CHE-BLR" />
      <input id="horizon" placeholder="Forecast horizon (hours)" value="48" />
    </div>
    <div class="actions">
      <button class="btn" id="runDisruption">POST /predict/disruption</button>
      <button class="btn-soft" id="runRiskScore">POST /predict/risk-score</button>
      <button class="btn-soft" id="getHistory">GET /predict/history</button>
      <button class="btn-soft" id="getConfidence">GET /predict/confidence</button>
    </div>
    <pre class="output" id="predictionOutput">Awaiting request...</pre>
  `;

  const output = panel.querySelector("#predictionOutput");

  const getPayload = () => ({
    lane_id: panel.querySelector("#laneId").value,
    horizon_hours: Number(panel.querySelector("#horizon").value),
  });

  panel.querySelector("#runDisruption").addEventListener("click", async () => {
    output.textContent = "Running disruption prediction...";
    try {
      output.textContent = safeStringify(await api.predictDisruption(getPayload()));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#runRiskScore").addEventListener("click", async () => {
    output.textContent = "Running risk score...";
    try {
      output.textContent = safeStringify(await api.predictRiskScore(getPayload()));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#getHistory").addEventListener("click", async () => {
    output.textContent = "Fetching history...";
    try {
      output.textContent = safeStringify(await api.getPredictionHistory());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#getConfidence").addEventListener("click", async () => {
    output.textContent = "Fetching confidence...";
    try {
      output.textContent = safeStringify(await api.getPredictionConfidence());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  wrapper.appendChild(panel);
  return wrapper;
}

function renderAlerts() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const panel = createPanel("Real-time Alerts", "WebSocket + active/ack/history APIs");
  panel.innerHTML += `
    <div class="actions">
      <button class="btn" id="connectWs">Connect WS /ws/alerts</button>
      <button class="btn-soft" id="loadActive">GET /alerts/active</button>
      <button class="btn-soft" id="loadHistory">GET /alerts/history</button>
    </div>
    <div class="form-grid cols-2">
      <input id="ackId" placeholder="Alert ID to acknowledge" value="AL-901" />
      <button class="btn-soft" id="ackAlert">POST /alerts/acknowledge</button>
    </div>
    <pre class="output" id="alertsOutput">Waiting for alert stream...</pre>
  `;

  const output = panel.querySelector("#alertsOutput");

  panel.querySelector("#connectWs").addEventListener("click", () => {
    const wsUrl = api.getAlertsWsUrl();

    if (state.ws) {
      state.ws.close();
    }

    try {
      state.ws = new WebSocket(wsUrl);
      state.ws.onopen = () => {
        output.textContent = `Connected: ${wsUrl}`;
      };
      state.ws.onmessage = (event) => {
        output.textContent = `${output.textContent}\n${event.data}`;
      };
      state.ws.onerror = () => {
        output.textContent += "\nWebSocket error.";
      };
      state.ws.onclose = () => {
        output.textContent += "\nWebSocket closed.";
      };
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#loadActive").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.getActiveAlerts());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#loadHistory").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.getAlertHistory());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#ackAlert").addEventListener("click", async () => {
    const id = panel.querySelector("#ackId").value;
    try {
      output.textContent = safeStringify(await api.acknowledgeAlert(id));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  wrapper.appendChild(panel);
  return wrapper;
}

function renderRoutes() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const panel = createPanel("Route Optimization", "Alternative routes with ETA, cost, risk");
  panel.innerHTML += `
    <div class="form-grid cols-2">
      <input id="origin" value="Chennai" placeholder="Origin" />
      <input id="destination" value="Bengaluru" placeholder="Destination" />
    </div>
    <div class="actions">
      <button class="btn" id="optimizeRoute">POST /routes/optimize</button>
      <button class="btn-soft" id="routeAlternatives">GET /routes/alternatives</button>
      <button class="btn-soft" id="routeCost">GET /routes/cost-estimate</button>
      <button class="btn-soft" id="routeApply">POST /routes/apply</button>
    </div>
    <pre class="output" id="routesOutput">No route computed yet...</pre>
  `;

  const output = panel.querySelector("#routesOutput");

  const payload = () => ({
    origin: panel.querySelector("#origin").value,
    destination: panel.querySelector("#destination").value,
  });

  panel.querySelector("#optimizeRoute").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.optimizeRoute(payload()));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#routeAlternatives").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.getRouteAlternatives());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#routeCost").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.getCostEstimate(payload()));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#routeApply").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.applyRoute({ selected_path: 1, ...payload() }));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  wrapper.appendChild(panel);
  return wrapper;
}

function renderConfig() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const panel = createPanel("Auth & Risk Threshold Config", "JWT login + dynamic severity thresholds");
  panel.innerHTML += `
    <div class="form-grid cols-2">
      <input id="user" placeholder="Username" value="manager@hacktivators.ai" />
      <input id="password" type="password" placeholder="Password" value="demo123" />
    </div>
    <div class="actions">
      <button class="btn" id="login">POST /auth/login</button>
      <button class="btn-soft" id="refresh">POST /auth/refresh</button>
      <button class="btn-soft" id="getThresholds">GET /config/thresholds</button>
    </div>
    <div class="form-grid cols-2">
      <input id="low" type="number" value="40" min="0" max="100" placeholder="Low" />
      <input id="medium" type="number" value="70" min="0" max="100" placeholder="Medium" />
    </div>
    <div class="actions">
      <button class="btn-soft" id="updateThresholds">PUT /config/thresholds</button>
    </div>
    <pre class="output" id="configOutput">Ready...</pre>
  `;

  const output = panel.querySelector("#configOutput");

  panel.querySelector("#login").addEventListener("click", async () => {
    const payload = {
      username: panel.querySelector("#user").value,
      password: panel.querySelector("#password").value,
    };

    try {
      output.textContent = safeStringify(await api.login(payload));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#refresh").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.refreshToken());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#getThresholds").addEventListener("click", async () => {
    try {
      output.textContent = safeStringify(await api.getThresholds());
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  panel.querySelector("#updateThresholds").addEventListener("click", async () => {
    const data = {
      low: Number(panel.querySelector("#low").value),
      medium: Number(panel.querySelector("#medium").value),
    };

    try {
      output.textContent = safeStringify(await api.updateThresholds(data));
    } catch (error) {
      setErrorOutput(output, error);
    }
  });

  wrapper.appendChild(panel);
  return wrapper;
}

function renderApiMap() {
  const wrapper = document.createElement("section");
  wrapper.className = "view";

  const groups = [
    {
      title: "Data Ingestion",
      endpoints: ["POST /ingest/weather", "POST /ingest/iot", "POST /ingest/erp", "GET /ingest/status"],
    },
    {
      title: "Prediction",
      endpoints: ["POST /predict/disruption", "POST /predict/risk-score", "GET /predict/history", "GET /predict/confidence"],
    },
    {
      title: "Alerts",
      endpoints: ["GET /alerts/active", "POST /alerts/acknowledge", "WS /ws/alerts", "GET /alerts/history"],
    },
    {
      title: "Route Optimization",
      endpoints: ["POST /routes/optimize", "GET /routes/alternatives", "POST /routes/apply", "GET /routes/cost-estimate"],
    },
    {
      title: "Dashboard & Analytics",
      endpoints: ["GET /dashboard/metrics", "GET /dashboard/supply-flow", "GET /suppliers/reliability", "GET /dashboard/export"],
    },
    {
      title: "Auth & Config",
      endpoints: ["POST /auth/login", "POST /auth/refresh", "GET /config/thresholds", "PUT /config/thresholds"],
    },
  ];

  const grid = document.createElement("div");
  grid.className = "grid cols-2";

  groups.forEach((group) => {
    const panel = createPanel(group.title);
    const list = document.createElement("div");
    list.className = "endpoint-list";

    group.endpoints.forEach((ep) => {
      const item = document.createElement("div");
      item.className = "endpoint";
      item.textContent = ep;
      list.appendChild(item);
    });

    panel.appendChild(list);
    grid.appendChild(panel);
  });

  wrapper.appendChild(grid);
  return wrapper;
}

function renderView() {
  viewRoot.innerHTML = "";

  const map = {
    dashboard: renderDashboard,
    ingestion: renderIngestion,
    prediction: renderPrediction,
    alerts: renderAlerts,
    routes: renderRoutes,
    config: renderConfig,
    apiMap: renderApiMap,
  };

  viewRoot.appendChild(map[state.activeTab]());
}

renderNav();
renderView();
