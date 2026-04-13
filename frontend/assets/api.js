const ENDPOINTS = {
  ingestWeather: "/ingest/weather",
  ingestIoT: "/ingest/iot",
  ingestErp: "/ingest/erp",
  ingestStatus: "/ingest/status",

  predictDisruption: "/predict/disruption",
  predictRiskScore: "/predict/risk-score",
  predictHistory: "/predict/history",
  predictConfidence: "/predict/confidence",

  alertsActive: "/alerts/active",
  alertsAcknowledge: "/alerts/acknowledge",
  alertsHistory: "/alerts/history",

  routesOptimize: "/routes/optimize",
  routesAlternatives: "/routes/alternatives",
  routesApply: "/routes/apply",
  routesCostEstimate: "/routes/cost-estimate",

  dashboardMetrics: "/dashboard/metrics",
  dashboardSupplyFlow: "/dashboard/supply-flow",
  suppliersReliability: "/suppliers/reliability",
  dashboardExport: "/dashboard/export",

  authLogin: "/auth/login",
  authRefresh: "/auth/refresh",
  configThresholdsGet: "/config/thresholds",
  configThresholdsPut: "/config/thresholds",
};

const getBaseUrl = () => localStorage.getItem("apiBaseUrl") || "http://localhost:8000";

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: localStorage.getItem("jwtToken")
    ? `Bearer ${localStorage.getItem("jwtToken")}`
    : "",
});

const request = async (path, options = {}) => {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    ...options,
    headers: {
      ...headers(),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with ${response.status}`);
  }

  const isJson = response.headers.get("content-type")?.includes("application/json");
  return isJson ? response.json() : response.text();
};

export const api = {
  endpoints: ENDPOINTS,

  saveBaseUrl(url) {
    localStorage.setItem("apiBaseUrl", url);
  },

  getBaseUrl,

  async login(payload) {
    const data = await request(ENDPOINTS.authLogin, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (data?.access_token) {
      localStorage.setItem("jwtToken", data.access_token);
    }
    return data;
  },

  async refreshToken() {
    return request(ENDPOINTS.authRefresh, { method: "POST" });
  },

  async getThresholds() {
    return request(ENDPOINTS.configThresholdsGet);
  },

  async updateThresholds(payload) {
    return request(ENDPOINTS.configThresholdsPut, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async triggerIngestion(kind, payload = {}) {
    const endpointMap = {
      weather: ENDPOINTS.ingestWeather,
      iot: ENDPOINTS.ingestIoT,
      erp: ENDPOINTS.ingestErp,
    };

    return request(endpointMap[kind], {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getIngestionStatus() {
    return request(ENDPOINTS.ingestStatus);
  },

  async predictDisruption(payload) {
    return request(ENDPOINTS.predictDisruption, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async predictRiskScore(payload) {
    return request(ENDPOINTS.predictRiskScore, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getPredictionHistory() {
    return request(ENDPOINTS.predictHistory);
  },

  async getPredictionConfidence() {
    return request(ENDPOINTS.predictConfidence);
  },

  async getActiveAlerts() {
    return request(ENDPOINTS.alertsActive);
  },

  async acknowledgeAlert(alertId) {
    return request(ENDPOINTS.alertsAcknowledge, {
      method: "POST",
      body: JSON.stringify({ alert_id: alertId }),
    });
  },

  async getAlertHistory() {
    return request(ENDPOINTS.alertsHistory);
  },

  getAlertsWsUrl() {
    return getBaseUrl().replace("http", "ws") + "/ws/alerts";
  },

  async optimizeRoute(payload) {
    return request(ENDPOINTS.routesOptimize, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getRouteAlternatives() {
    return request(ENDPOINTS.routesAlternatives);
  },

  async applyRoute(payload) {
    return request(ENDPOINTS.routesApply, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async getCostEstimate(payload) {
    return request(ENDPOINTS.routesCostEstimate, {
      method: "GET",
      headers: payload ? { "x-route-payload": JSON.stringify(payload) } : {},
    });
  },

  async getDashboardMetrics() {
    return request(ENDPOINTS.dashboardMetrics);
  },

  async getSupplyFlow() {
    return request(ENDPOINTS.dashboardSupplyFlow);
  },

  async getSupplierReliability() {
    return request(ENDPOINTS.suppliersReliability);
  },

  async exportDashboard() {
    return request(ENDPOINTS.dashboardExport);
  },
};
