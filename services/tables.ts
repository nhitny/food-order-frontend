import api from './api';

export interface Table {
      id: string;
      name: string;
      status: 'EMPTY' | 'OCCUPIED' | 'PARTIAL';
      is_active: boolean;
      created_at: string;
}

export const tableService = {
      // Get all tables
      getTables: async (): Promise<Table[]> => {
            const response = await api.get('/tables/', {
                  params: { _t: Date.now() }
            });
            return response.data;
      },

      // Create new table
      createTable: async (data: { name: string }): Promise<Table> => {
            const response = await api.post('/tables/', data);
            return response.data;
      },

      // Update table
      updateTable: async (id: string, data: Partial<Table>): Promise<Table> => {
            const response = await api.patch(`/tables/${id}/`, data);
            return response.data;
      },

      // Merge tables
      mergeTables: async (tableIds: string[]) => {
            const response = await api.post('/tables/merge/', { table_ids: tableIds });
            return response.data;
      },
};
