import api from "./api";

export const getReadings = async () => {
  const response = await api.get("/readings");
  return response.data;
};

export const createReading = async (data) => {
  const response = await api.post("/readings", data);
  return response.data;
};

export const updateReading = async (id, data) => {
  const response = await api.put(`/readings/${id}`, data);
  return response.data;
};

export const deleteReading = async (id) => {
  const response = await api.delete(`/readings/${id}`);
  return response.data;
};

export const exportReadingsExcel = async () => {
  const response = await api.get("/readings/export/excel", {
    responseType: "blob",
  });

  return response;
};
