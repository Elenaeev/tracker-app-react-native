import api from './client'

export const foodsApi = {
    getAll: () => api.get("/food"),

    getById: (id) => api.get(`/food/${id}`),

    create: (food) => api.post("/food", food),

    update: (id, food) => api.put(`/food/${id}`, food),

    delete: (id) => api.delete(`/food/${id}`),

    uploadImage: (formdata, foodId) => api.post( `/food/${foodId}/image`, formdata),

    scanNutrition: (data) => api.post("/nutrition/scan", data),

    getByBarcode: (barcode) => api.get(`/food/barcode/${barcode}`)
}