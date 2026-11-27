import api from "./client";

export const FoodEntriesApi = {
    getByDate: (date) => api.get("/foodrecord", { params: {date : date}}),

    postEntry: (entry) => api.post("/foodrecord", entry)
}