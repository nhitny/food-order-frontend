import api from './api';

export interface Item {
      id: string;
      name: string;
      type: 'FOOD' | 'DRINK' | 'EXTRA';
      price: number;
      is_active: boolean;
}

export const itemService = {
      // Get all items
      getItems: async (type?: string): Promise<Item[]> => {
            const params = type ? { type } : {};
            const response = await api.get('/items/', { params });
            return response.data;
      },

      // Create item
      createItem: async (data: Omit<Item, 'id' | 'is_active'>): Promise<Item> => {
            const response = await api.post('/items/', data);
            return response.data;
      },

      // Update item
      updateItem: async (id: string, data: Partial<Item>): Promise<Item> => {
            const response = await api.patch(`/items/${id}/`, data);
            return response.data;
      },
};
