// API Configuration - Works for both direct connection and network access
// The browser will use whatever host it's accessing from
export const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost/api'
  : `http://${window.location.hostname}/api`;

export const API_ENDPOINTS = {
  LIVE_OUTPUT: `${API_BASE_URL}/liveoutput.php`,
  FOOT_TRAFFIC: `${API_BASE_URL}/foot-traffic.php`,
  TOTAL_ENERGY: `${API_BASE_URL}/total-energy.php`,
  WEEKLY_ENERGY: `${API_BASE_URL}/weekly-energy.php`,
  POWER_FLOW: `${API_BASE_URL}/power-flow.php`,
  PORTS_STATUS: `${API_BASE_URL}/ports-status.php`,
  HISTORY: `${API_BASE_URL}/history.php`,
};
