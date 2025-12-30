'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orderService, OrderSession } from '@/services/orders';
import { paymentService } from '@/services/payments';
import toast from 'react-hot-toast';
import { ArrowLeft, CreditCard, Banknote } from 'lucide-react';

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function CheckoutPage() {
      const params = useParams();
      const router = useRouter();
      const sessionId = params.sessionId as string;

      const [session, setSession] = useState<OrderSession | null>(null);
      const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
      const [partialAmount, setPartialAmount] = useState<string>('');
      const [isPartial, setIsPartial] = useState(false);
      const [loading, setLoading] = useState(true);

      useEffect(() => {
            loadSession();
      }, [sessionId]);

      const loadSession = async () => {
            try {
                  const data = await orderService.getSession(sessionId);
                  setSession(data);
            } catch (error) {
                  toast.error('Không thể tải thông tin session');
            } finally {
                  setLoading(false);
            }
      };

      const handleCheckoutTotal = async () => {
            if (!session) return;

            try {
                  const result = await paymentService.checkoutTotal(
                        sessionId,
                        null,
                        paymentMethod,
                        MOCK_USER_ID
                  );
                  toast.success(result.message);
                  router.push('/staff');
            } catch (error) {
                  toast.error('Thanh toán thất bại');
            }
      };

      const handleCheckoutPartial = async () => {
            if (!session || !partialAmount) {
                  toast.error('Vui lòng nhập số tiền');
                  return;
            }

            const amount = parseFloat(partialAmount);
            if (amount <= 0 || amount > session.total_amount) {
                  toast.error('Số tiền không hợp lệ');
                  return;
            }

            try {
                  const result = await paymentService.checkoutPartial(
                        sessionId,
                        null,
                        amount,
                        paymentMethod,
                        MOCK_USER_ID
                  );
                  toast.success(result.message);

                  if (result.remaining === 0) {
                        router.push('/staff');
                  } else {
                        loadSession();
                        setPartialAmount('');
                  }
            } catch (error) {
                  toast.error('Thanh toán thất bại');
            }
      };

      if (loading) {
            return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
      }

      if (!session) {
            return <div className="min-h-screen flex items-center justify-center">Không tìm thấy session</div>;
      }

      return (
            <div className="min-h-screen bg-gray-50">
                  {/* Header */}
                  <div className="bg-white shadow-sm p-4">
                        <div className="max-w-4xl mx-auto flex items-center gap-4">
                              <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
                                    <ArrowLeft className="w-6 h-6" />
                              </button>
                              <h1 className="text-2xl font-bold">Thanh toán - {session.table_name}</h1>
                        </div>
                  </div>

                  <div className="max-w-4xl mx-auto p-6">
                        {/* Order Summary */}
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                              <h2 className="text-xl font-bold mb-4">Chi tiết đơn hàng</h2>

                              {session.batches.map((batch, idx) => (
                                    <div key={batch.id} className="mb-4">
                                          <h3 className="font-semibold text-gray-700 mb-2">
                                                Lần {idx + 1} - {new Date(batch.created_at).toLocaleTimeString('vi-VN')}
                                          </h3>
                                          {batch.items.filter(item => item.status === 'ACTIVE').map(orderItem => (
                                                <div key={orderItem.id} className="flex justify-between py-2 border-b">
                                                      <div>
                                                            <p className="font-medium">{orderItem.item_details.name} x{orderItem.quantity}</p>
                                                            {orderItem.note && <p className="text-sm text-gray-600">Ghi chú: {orderItem.note}</p>}
                                                      </div>
                                                      <p className="font-semibold">{orderItem.subtotal.toLocaleString()}đ</p>
                                                </div>
                                          ))}
                                    </div>
                              ))}

                              <div className="border-t-2 pt-4 mt-4">
                                    <div className="flex justify-between text-2xl font-bold">
                                          <span>Tổng cộng:</span>
                                          <span className="text-primary-600">{session.total_amount.toLocaleString()}đ</span>
                                    </div>
                              </div>
                        </div>

                        {/* Payment Method */}
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                              <h2 className="text-xl font-bold mb-4">Phương thức thanh toán</h2>
                              <div className="grid grid-cols-2 gap-4">
                                    <button
                                          onClick={() => setPaymentMethod('CASH')}
                                          className={`p-6 rounded-lg border-2 transition-all ${paymentMethod === 'CASH'
                                                      ? 'border-primary-600 bg-primary-50'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                    >
                                          <Banknote className="w-12 h-12 mx-auto mb-2 text-primary-600" />
                                          <p className="font-semibold text-center">Tiền mặt</p>
                                    </button>
                                    <button
                                          onClick={() => setPaymentMethod('TRANSFER')}
                                          className={`p-6 rounded-lg border-2 transition-all ${paymentMethod === 'TRANSFER'
                                                      ? 'border-primary-600 bg-primary-50'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                    >
                                          <CreditCard className="w-12 h-12 mx-auto mb-2 text-primary-600" />
                                          <p className="font-semibold text-center">Chuyển khoản</p>
                                    </button>
                              </div>
                        </div>

                        {/* Payment Type */}
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                              <h2 className="text-xl font-bold mb-4">Loại thanh toán</h2>
                              <div className="space-y-4">
                                    <button
                                          onClick={() => setIsPartial(false)}
                                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${!isPartial
                                                      ? 'border-primary-600 bg-primary-50'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                    >
                                          <p className="font-semibold">Thanh toán toàn bộ</p>
                                          <p className="text-sm text-gray-600">Thanh toán {session.total_amount.toLocaleString()}đ và đóng bàn</p>
                                    </button>
                                    <button
                                          onClick={() => setIsPartial(true)}
                                          className={`w-full p-4 rounded-lg border-2 text-left transition-all ${isPartial
                                                      ? 'border-primary-600 bg-primary-50'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                }`}
                                    >
                                          <p className="font-semibold">Thanh toán một phần</p>
                                          <p className="text-sm text-gray-600">Thanh toán một phần, giữ bàn mở</p>
                                    </button>
                              </div>
                        </div>

                        {/* Partial Amount Input */}
                        {isPartial && (
                              <div className="bg-white rounded-lg shadow p-6 mb-6">
                                    <label className="block text-sm font-medium mb-2">Số tiền thanh toán</label>
                                    <input
                                          type="number"
                                          value={partialAmount}
                                          onChange={(e) => setPartialAmount(e.target.value)}
                                          placeholder="Nhập số tiền"
                                          className="w-full px-4 py-3 border rounded-lg text-lg"
                                    />
                                    <p className="text-sm text-gray-600 mt-2">
                                          Tối đa: {session.total_amount.toLocaleString()}đ
                                    </p>
                              </div>
                        )}

                        {/* Submit Button */}
                        <button
                              onClick={isPartial ? handleCheckoutPartial : handleCheckoutTotal}
                              className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 text-xl font-semibold flex items-center justify-center gap-2"
                        >
                              <CreditCard className="w-6 h-6" />
                              {isPartial ? 'Thanh toán một phần' : 'Thanh toán toàn bộ'}
                        </button>
                  </div>
            </div>
      );
}
