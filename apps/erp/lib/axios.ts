import axios from "axios";

const baseURL = (
  process.env.API_INTERNAL_URL ?? "http://localhost:4000/api"
).replace(/\/$/, "");

export const api = axios.create({
  baseURL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});
