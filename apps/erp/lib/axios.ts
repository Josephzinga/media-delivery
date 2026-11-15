import "dotenv/config";
import axios from "axios";

const API_INTERNAL_URL = (
  process.env.API_INTERNAL_URL ?? "http://localhost:4000/api"
).replace(/\/$/, "");

export const api = axios.create({
  baseURL: API_INTERNAL_URL,
  timeout: 5000,
  withCredentials: true,
});
