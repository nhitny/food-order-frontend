import api from './api';

export const paymentService = {
      // Total checkout
      checkoutTotal: async (
            sessionId: string | null,
            groupId: string | null,
            paymentMethod: 'CASH' | 'TRANSFER',
            paidBy: string,
            note: string = ''
      ) => {
            const response = await api.post('/payments/checkout_total/', {
                  session_id: sessionId,
                  group_id: groupId,
                  payment_method: paymentMethod,
                  paid_by: paidBy,
                  note,
            });
            return response.data;
      },

      // Partial checkout
      checkoutPartial: async (
            sessionId: string | null,
            groupId: string | null,
            amount: number,
            paymentMethod: 'CASH' | 'TRANSFER',
            paidBy: string,
            note: string = ''
      ) => {
            const response = await api.post('/payments/checkout_partial/', {
                  session_id: sessionId,
                  group_id: groupId,
                  amount,
                  payment_method: paymentMethod,
                  paid_by: paidBy,
                  note,
            });
            return response.data;
      },
};
