import axios from 'axios';
import { API_BASE, getAuthHeaders } from '../baseApi.js';

const ROOT = API_BASE || '/api';

export default {
  async run(params) {
    const url = `${ROOT}/crm/reports/montecarlo`;
    const { data } = await axios.post(url, params, { headers: { 'Content-Type': 'application/json', ...getAuthHeaders() } });
    return data;
  }
};
