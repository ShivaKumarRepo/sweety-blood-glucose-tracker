import api from "./api";

export const getReports = async (date) => {
  const response = await api.get("/reports", {
    params: { date },
  });

  return response.data;
};
