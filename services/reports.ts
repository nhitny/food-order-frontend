import api from './api';

export const reportService = {
      // Get revenue by date
      getRevenueByDate: async (startDate: string, endDate: string) => {
            const response = await api.get('/reports/revenue/by-date/', {
                  params: { start_date: startDate, end_date: endDate },
            });
            return response.data;
      },

      // Get revenue by item
      getRevenueByItem: async (
            startDate: string,
            endDate: string,
            type?: string
      ) => {
            const response = await api.get('/reports/revenue/by-item/', {
                  params: { start_date: startDate, end_date: endDate, type },
            });
            return response.data;
      },
};
