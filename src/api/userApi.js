import api from "./client";

export const userApi = {
    login: (email, password) => api.post("/auth/login?useCookies=true", {
        email: email,
        password: password
    }),

    register: (email, password) => api.post("/auth/register", {
        email: email,
        password: password
    }),

    me: () => api.get("/user/me"),

    uploadInfo: (user) => api.put("/user/upload-info", user)
}