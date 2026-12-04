// The ONLY place import.meta.env is read.
export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || "/api",
  MODE: import.meta.env.MODE,
}
