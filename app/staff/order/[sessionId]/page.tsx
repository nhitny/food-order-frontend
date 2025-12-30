'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orderService, OrderSession, OrderBatch } from '@/services/orders';
import { itemService, Item } from '@/services/items';
import { paymentService } from '@/services/payments';
import toast from 'react-hot-toast';
import { Plus, Minus, X, Check, ArrowLeft, CreditCard } from 'lucide-react';

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function OrderPage() {
      const params = useParams();
      const router = useRouter();
      const sessionId = params.sessionId as string;

      const [session, setSession] = useState<OrderSession | null>(null);
      const [items, setItems] = useState<Item[]>([]);
      const [selectedType, setSelectedType] = useState<string>('ALL');
      const [currentBatch, setCurrentBatch] = useState<OrderBatch | null>(null);
      const [cart, setCart] = useState<{ item: Item; quantity: number; note: string }[]>([]);
      const [loading, setLoading] = useState(true);

      useEffect(() => {
            loadSession();
            loadItems();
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

      const loadItems = async () => {
            try {
                  const data = await itemService.getItems();
                  setItems(data);
            } catch (error) {
                  toast.error('Không thể tải menu');
            }
      };

      const filteredItems = selectedType === 'ALL'
            ? items
            : items.filter(item => item.type === selectedType);

      const addToCart = (item: Item) => {
            const existing = cart.find(c => c.item.id === item.id);
            if (existing) {
                  setCart(cart.map(c =>
                        c.item.id === item.id
                              ? { ...c, quantity: c.quantity + 1 }
                              : c
                  ));
            } else {
                  setCart([...cart, { item, quantity: 1, note: '' }]);
            }
      };

      const updateCartQuantity = (itemId: string, delta: number) => {
            setCart(cart.map(c => {
                  if (c.item.id === itemId) {
                        const newQty = c.quantity + delta;
                        return newQty > 0 ? { ...c, quantity: newQty } : c;
                  }
                  return c;
            }).filter(c => c.quantity > 0));
      };

      const updateCartNote = (itemId: string, note: string) => {
            setCart(cart.map(c =>
                  c.item.id === itemId ? { ...c, note } : c
            ));
      };

      const removeFromCart = (itemId: string) => {
            setCart(cart.filter(c => c.item.id !== itemId));
      };

      const submitOrder = async () => {
            if (cart.length === 0) {
                  toast.error('Chưa có món nào trong giỏ');
                  return;
            }

            try {
                  // Create new batch
                  const batch = await orderService.addBatch(sessionId, MOCK_USER_ID);

                  // Add all items to batch
                  for (const cartItem of cart) {
                        await orderService.addItem(
                              batch.id,
                              cartItem.item.id,
                              cartItem.quantity,
                              cartItem.note
                        );
                  }

                  toast.success('Đã gửi order thành công!');
                  setCart([]);
                  loadSession();
            } catch (error) {
                  toast.error('Không thể gửi order');
            }
      };

      const handleCancelItem = async (orderItemId: string) => {
            try {
                  await orderService.cancelOrderItem(orderItemId);
                  toast.success('Đã huỷ món');
                  loadSession();
            } catch (error) {
                  toast.error('Không thể huỷ món');
            }
      };

      const handleCheckout = () => {
            router.push(`/staff/checkout/${sessionId}`);
      };

      if (loading) {
            return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
      }

      if (!session) {
            return <div className="min-h-screen flex items-center justify-center">Không tìm thấy session</div>;
      }

      const cartTotal = cart.reduce((sum, c) => sum + (c.item.price * c.quantity), 0);

      return (
            <div className="min-h-screen bg-gray-50">
                  {/* Header */}
                  <div className="bg-white shadow-sm p-4">
                        <div className="max-w-7xl mx-auto flex justify-between items-center">
                              <div className="flex items-center gap-4">
                                    <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
                                          <ArrowLeft className="w-6 h-6" />
                                    </button>
                                    <div>
                                          <h1 className="text-2xl font-bold">{session.table_name}</h1>
                                          <p className="text-gray-600">Tổng: {session.total_amount.toLocaleString()}đ</p>
                                    </div>
                              </div>
                              <button
                                    onClick={handleCheckout}
                                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center gap-2"
                              >
                                    <CreditCard className="w-5 h-5" />
                                    Thanh toán
                              </button>
                        </div>
                  </div>

                  <div className="max-w-7xl mx-auto p-6">
                        <div className="grid lg:grid-cols-3 gap-6">
                              {/* Menu */}
                              <div className="lg:col-span-2">
                                    <div className="bg-white rounded-lg shadow p-6">
                                          <h2 className="text-xl font-bold mb-4">Menu</h2>

                                          {/* Filter */}
                                          <div className="flex gap-2 mb-6 overflow-x-auto">
                                                {['ALL', 'FOOD', 'DRINK', 'EXTRA'].map(type => (
                                                      <button
                                                            key={type}
                                                            onClick={() => setSelectedType(type)}
                                                            className={`px-4 py-2 rounded-lg whitespace-nowrap ${selectedType === type
                                                                        ? 'bg-primary-600 text-white'
                                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                                  }`}
                                                      >
                                                            {type === 'ALL' ? 'Tất cả' : type === 'FOOD' ? 'Món ăn' : type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                                      </button>
                                                ))}
                                          </div>

                                          {/* Items Grid */}
                                          <div className="grid md:grid-cols-2 gap-4">
                                                {filteredItems.map(item => (
                                                      <div
                                                            key={item.id}
                                                            onClick={() => addToCart(item)}
                                                            className="border rounded-lg p-4 hover:border-primary-500 cursor-pointer transition-all"
                                                      >
                                                            <h3 className="font-semibold text-lg">{item.name}</h3>
                                                            <p className="text-primary-600 font-bold">{item.price.toLocaleString()}đ</p>
                                                      </div>
                                                ))}
                                          </div>
                                    </div>

                                    {/* Order History */}
                                    <div className="bg-white rounded-lg shadow p-6 mt-6">
                                          <h2 className="text-xl font-bold mb-4">Lịch sử order</h2>
                                          {session.batches.map((batch, idx) => (
                                                <div key={batch.id} className="mb-6">
                                                      <h3 className="font-semibold text-gray-700 mb-2">
                                                            Lần {idx + 1} - {new Date(batch.created_at).toLocaleTimeString('vi-VN')}
                                                      </h3>
                                                      <div className="space-y-2">
                                                            {batch.items.map(orderItem => (
                                                                  <div key={orderItem.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                                                        <div className="flex-1">
                                                                              <p className="font-medium">{orderItem.item_details.name} x{orderItem.quantity}</p>
                                                                              {orderItem.note && <p className="text-sm text-gray-600">Ghi chú: {orderItem.note}</p>}
                                                                              <p className="text-sm text-gray-500">
                                                                                    {orderItem.status === 'ACTIVE' ? '✓ Đang phục vụ' : '✗ Đã huỷ'}
                                                                              </p>
                                                                        </div>
                                                                        <div className="text-right">
                                                                              <p className="font-semibold">{orderItem.subtotal.toLocaleString()}đ</p>
                                                                              {orderItem.status === 'ACTIVE' && (
                                                                                    <button
                                                                                          onClick={() => handleCancelItem(orderItem.id)}
                                                                                          className="text-red-600 text-sm hover:underline"
                                                                                    >
                                                                                          Huỷ
                                                                                    </button>
                                                                              )}
                                                                        </div>
                                                                  </div>
                                                            ))}
                                                      </div>
                                                </div>
                                          ))}
                                    </div>
                              </div>

                              {/* Cart */}
                              <div className="lg:col-span-1">
                                    <div className="bg-white rounded-lg shadow p-6 sticky top-6">
                                          <h2 className="text-xl font-bold mb-4">Giỏ hàng</h2>

                                          {cart.length === 0 ? (
                                                <p className="text-gray-500 text-center py-8">Chưa có món nào</p>
                                          ) : (
                                                <>
                                                      <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                                                            {cart.map(cartItem => (
                                                                  <div key={cartItem.item.id} className="border-b pb-4">
                                                                        <div className="flex justify-between items-start mb-2">
                                                                              <p className="font-medium flex-1">{cartItem.item.name}</p>
                                                                              <button
                                                                                    onClick={() => removeFromCart(cartItem.item.id)}
                                                                                    className="text-red-500 hover:text-red-700"
                                                                              >
                                                                                    <X className="w-5 h-5" />
                                                                              </button>
                                                                        </div>

                                                                        <div className="flex items-center gap-3 mb-2">
                                                                              <button
                                                                                    onClick={() => updateCartQuantity(cartItem.item.id, -1)}
                                                                                    className="p-1 bg-gray-100 rounded hover:bg-gray-200"
                                                                              >
                                                                                    <Minus className="w-4 h-4" />
                                                                              </button>
                                                                              <span className="font-semibold">{cartItem.quantity}</span>
                                                                              <button
                                                                                    onClick={() => updateCartQuantity(cartItem.item.id, 1)}
                                                                                    className="p-1 bg-gray-100 rounded hover:bg-gray-200"
                                                                              >
                                                                                    <Plus className="w-4 h-4" />
                                                                              </button>
                                                                              <span className="ml-auto font-semibold">
                                                                                    {(cartItem.item.price * cartItem.quantity).toLocaleString()}đ
                                                                              </span>
                                                                        </div>

                                                                        <input
                                                                              type="text"
                                                                              placeholder="Ghi chú (không hành, ít cay...)"
                                                                              value={cartItem.note}
                                                                              onChange={(e) => updateCartNote(cartItem.item.id, e.target.value)}
                                                                              className="w-full px-3 py-2 border rounded text-sm"
                                                                        />
                                                                  </div>
                                                            ))}
                                                      </div>

                                                      <div className="border-t pt-4">
                                                            <div className="flex justify-between mb-4">
                                                                  <span className="font-bold text-lg">Tổng:</span>
                                                                  <span className="font-bold text-lg text-primary-600">
                                                                        {cartTotal.toLocaleString()}đ
                                                                  </span>
                                                            </div>
                                                            <button
                                                                  onClick={submitOrder}
                                                                  className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2"
                                                            >
                                                                  <Check className="w-5 h-5" />
                                                                  Gửi order
                                                            </button>
                                                      </div>
                                                </>
                                          )}
                                    </div>
                              </div>
                        </div>
                  </div>
            </div>
      );
}
