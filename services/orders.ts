import api from './api';

export interface OrderItem {
      id: string;
      item: string;
      item_details: {
            id: string;
            name: string;
            type: string;
            price: number;
      };
      quantity: number;
      price_at_time: number;
      note: string;
      status: 'ACTIVE' | 'CANCELLED' | 'REPLACED' | 'REFUNDED';
      subtotal: number;
      is_paid: boolean;
}

export interface OrderBatch {
      id: string;
      session: string;
      created_by: string;
      created_at: string;
      items: OrderItem[];
}

export interface OrderSession {
      id: string;
      table: string;
      table_name: string;
      group: string | null;
      opened_by: string;
      status: 'OPEN' | 'PAID';
      opened_at: string;
      closed_at: string | null;
      batches: OrderBatch[];
      total_amount: number;
      remaining_amount: number;
      paid_amount: number;
}

export const orderService = {
      // Open new session
      openSession: async (tableId: string, userId: string): Promise<OrderSession> => {
            const response = await api.post('/sessions/sessions/open/', {
                  table_id: tableId,
                  user_id: userId,
            });
            return response.data;
      },

      // Get all sessions
      getSessions: async (): Promise<OrderSession[]> => {
            const response = await api.get('/sessions/sessions/');
            return response.data;
      },

      // Get session details
      getSession: async (sessionId: string): Promise<OrderSession> => {
            const response = await api.get(`/sessions/sessions/${sessionId}/`, {
                  params: { _t: Date.now() }
            });
            return response.data;
      },

      // Add batch to session
      addBatch: async (sessionId: string, userId: string): Promise<OrderBatch> => {
            const response = await api.post(`/sessions/sessions/${sessionId}/add_batch/`, {
                  user_id: userId,
            });
            return response.data;
      },

      // Add item to batch
      addItem: async (
            batchId: string,
            itemId: string,
            quantity: number,
            note: string = ''
      ) => {
            const response = await api.post(`/sessions/batches/${batchId}/add_item/`, {
                  item_id: itemId,
                  quantity,
                  note,
            });
            return response.data;
      },

      // Update order item
      updateOrderItem: async (
            orderItemId: string,
            data: { quantity?: number; note?: string; status?: string }
      ) => {
            const response = await api.patch(`/sessions/items/${orderItemId}/`, data);
            return response.data;
      },

      // Cancel order item
      cancelOrderItem: async (orderItemId: string) => {
            const response = await api.post(`/sessions/items/${orderItemId}/cancel/`);
            return response.data;
      },

      // Replace order item
      replaceOrderItem: async (
            orderItemId: string,
            newItemId: string,
            quantity: number,
            note: string = ''
      ) => {
            const response = await api.post(`/sessions/items/${orderItemId}/replace/`, {
                  new_item_id: newItemId,
                  quantity,
                  note,
            });
            return response.data;
      },
};
