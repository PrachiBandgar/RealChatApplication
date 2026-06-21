import axios from "axios";

const API = axios.create({
  baseURL: "http://192.168.0.107:5000/api",
  timeout: 10000,
});

API.interceptors.request.use((request) => {
  console.log("REQUEST:", request.baseURL + request.url);
  return request;
});

export default API;