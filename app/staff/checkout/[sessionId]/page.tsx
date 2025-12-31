'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orderService, OrderSession, OrderItem } from '@/services/orders';
import { paymentService } from '@/services/payments';
import toast from 'react-hot-toast';
import { ArrowLeft, CreditCard, CheckCircle, Circle, Plus, Minus, Receipt } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function CheckoutPage() {
      const params = useParams();
      const router = useRouter();
      const sessionId = params.sessionId as string;

      const [session, setSession] = useState<OrderSession | null>(null);
      const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
      const [loading, setLoading] = useState(true);

      // Mode: 'FULL' or 'SPLIT' (Split bill by items)
      const [mode, setMode] = useState<'FULL' | 'SPLIT'>('FULL');

      // For SPLIT mode
      const [selectedQuantities, setSelectedQuantities] = useState<{ [itemId: string]: number }>({});
      const [allItems, setAllItems] = useState<OrderItem[]>([]);

      useEffect(() => {
            loadSession();
      }, [sessionId]);

      const loadSession = async () => {
            try {
                  const data = await orderService.getSession(sessionId);
                  setSession(data);

                  // Flatten all items from batches for easier handling
                  const items: OrderItem[] = [];
                  data.batches.forEach(batch => {
                        // Only include ACTIVE items
                        batch.items.forEach(item => {
                              if (item.status === 'ACTIVE') {
                                    items.push(item);
                              }
                        });
                  });
                  setAllItems(items);
            } catch (error) {
                  toast.error('Không thể tải thông tin session');
            } finally {
                  setLoading(false);
            }
      };

      const toggleItemSelection = (item: OrderItem) => {
            if (selectedQuantities[item.id]) {
                  // Deselect
                  const newSelected = { ...selectedQuantities };
                  delete newSelected[item.id];
                  setSelectedQuantities(newSelected);
            } else {
                  // Select max quantity
                  setSelectedQuantities({
                        ...selectedQuantities,
                        [item.id]: item.quantity
                  });
            }
      };

      const updateItemQuantity = (itemId: string, newQty: number, maxQty: number) => {
            if (newQty <= 0) {
                  // Remove selection
                  const newSelected = { ...selectedQuantities };
                  delete newSelected[itemId];
                  setSelectedQuantities(newSelected);
            } else if (newQty > maxQty) {
                  return; // Cannot exceed max
            } else {
                  setSelectedQuantities({
                        ...selectedQuantities,
                        [itemId]: newQty
                  });
            }
      };

      const getSelectedTotal = () => {
            let total = 0;
            const items = allItems.filter(item => selectedQuantities[item.id]);
            items.forEach(item => {
                  total += (selectedQuantities[item.id] || 0) * item.price_at_time;
            });
            return total;
      };

      const handleCheckout = async () => {
            if (!session) return;

            try {
                  let result;

                  if (mode === 'FULL') {
                        result = await paymentService.checkoutTotal(
                              sessionId,
                              null,
                              paymentMethod,
                              MOCK_USER_ID
                        );
                  } else {
                        // Split Bill
                        const itemsToPay = Object.entries(selectedQuantities).map(([id, quantity]) => ({
                              id,
                              quantity
                        }));

                        if (itemsToPay.length === 0) {
                              toast.error('Vui lòng chọn món để thanh toán');
                              return;
                        }

                        result = await paymentService.checkoutItems(
                              sessionId,
                              itemsToPay,
                              paymentMethod,
                              MOCK_USER_ID
                        );
                  }

                  toast.success(result.message);

                  router.refresh();
                  router.push('/staff');
            } catch (error) {
                  console.error(error);
                  toast.error('Thanh toán thất bại');
            }
      };

      const getUnpaidItems = () => {
            return allItems.filter(item => !item.is_paid);
      };

      const getPaidItems = () => {
            return allItems.filter(item => item.is_paid);
      };

      if (loading) {
            return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
      }

      if (!session) {
            return <div className="min-h-screen flex items-center justify-center">Không tìm thấy session</div>;
      }

      const unpaidItems = getUnpaidItems();
      const paidItems = getPaidItems();
      // Total logic: if FULL mode, use remaining amount directly from session
      const finalTotal = mode === 'FULL' ? session.remaining_amount : getSelectedTotal();

      return (
            <div className="min-h-screen bg-gray-50 pb-24">
                  {/* Header */}
                  <div className="bg-white shadow-sm p-4 sticky top-0 z-10">
                        <div className="max-w-3xl mx-auto flex justify-between items-center">
                              <div className="flex items-center gap-4">
                                    <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
                                          <ArrowLeft className="w-6 h-6" />
                                    </button>
                                    <div>
                                          <h1 className="text-xl font-bold">Thanh Toán - {session.table_name}</h1>
                                          <div className="flex gap-4 text-xs md:text-sm text-gray-500">
                                                <span>Tổng đơn: {formatCurrency(session.total_amount)}</span>
                                                {session.paid_amount > 0 && (
                                                      <span className="text-green-600 font-medium">
                                                            Đã trả: {formatCurrency(session.paid_amount)}
                                                      </span>
                                                )}
                                          </div>
                                    </div>
                              </div>
                              <div className="text-right hidden sm:block">
                                    <p className="text-sm text-gray-500">Còn lại</p>
                                    <p className="text-xl font-bold text-primary-600">{formatCurrency(session.remaining_amount)}</p>
                              </div>
                        </div>
                  </div>

                  <div className="max-w-3xl mx-auto p-4 md:p-6">
                        {/* Summary Card for Mobile */}


                        {/* Payment Mode Selection */}
                        <div className="grid grid-cols-2 gap-3 mb-6">
                              <button
                                    onClick={() => { setMode('FULL'); setSelectedQuantities({}); }}
                                    className={`relative p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${mode === 'FULL'
                                          ? 'border-red-500 bg-red-50 text-red-700 ring-1 ring-red-500 shadow-sm'
                                          : 'border-gray-200 bg-white text-gray-600 hover:border-red-200 hover:bg-red-50/50'
                                          }`}
                              >
                                    <Receipt className="w-6 h-6" />
                                    <span className="font-bold">Thanh toán hết</span>
                                    {mode === 'FULL' && <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full"></div>}
                              </button>

                              <button
                                    onClick={() => setMode('SPLIT')}
                                    className={`relative p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-2 ${mode === 'SPLIT'
                                          ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500 shadow-sm'
                                          : 'border-gray-200 bg-white text-gray-600 hover:border-blue-200 hover:bg-blue-50/50'
                                          }`}
                              >
                                    <div className="flex -space-x-2">
                                          <div className="w-6 h-6 rounded-full bg-current opacity-60"></div>
                                          <div className="w-6 h-6 rounded-full bg-current border-2 border-white"></div>
                                    </div>
                                    <span className="font-bold text-center">Chia bill / Chọn món</span>
                                    {mode === 'SPLIT' && <div className="absolute top-2 right-2 w-3 h-3 bg-blue-500 rounded-full"></div>}
                              </button>
                        </div>

                        {/* Items List */}
                        <div className="bg-white rounded-lg shadow p-4 mb-6">
                              <h2 className="font-bold text-lg mb-4">
                                    {mode === 'SPLIT' ? 'Chọn món để thanh toán' : 'Chi tiết đơn hàng (Chưa thanh toán)'}
                              </h2>

                              {unpaidItems.length === 0 ? (
                                    <div className="text-center py-8 text-green-600 bg-green-50 rounded-lg">
                                          <CheckCircle className="w-12 h-12 mx-auto mb-2" />
                                          <p className="font-bold">Đã thanh toán hết!</p>
                                    </div>
                              ) : (
                                    <>
                                          <div className="space-y-3">
                                                {unpaidItems.map(item => {
                                                      const isSelected = !!selectedQuantities[item.id];
                                                      const currentQty = selectedQuantities[item.id] || 0;
                                                      // In Full mode, everything is conceptually "selected" visually or just listed

                                                      return (
                                                            <div
                                                                  key={item.id}
                                                                  className={`flex items-center p-3 border rounded-lg transition-all ${mode === 'SPLIT' ? 'cursor-pointer hover:border-primary-500' : ''
                                                                        } ${mode === 'SPLIT' && isSelected
                                                                              ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500'
                                                                              : ''
                                                                        }`}
                                                                  onClick={(e) => {
                                                                        if (mode !== 'SPLIT') return;
                                                                        if ((e.target as HTMLElement).closest('.qty-control')) return;
                                                                        toggleItemSelection(item);
                                                                  }}
                                                            >
                                                                  {/* Checkbox only for Split Mode */}
                                                                  {mode === 'SPLIT' && (
                                                                        <div className={`mr-4 ${isSelected ? 'text-primary-600' : 'text-gray-300'}`}>
                                                                              {isSelected ? (
                                                                                    <CheckCircle className="w-6 h-6 fill-current" />
                                                                              ) : (
                                                                                    <Circle className="w-6 h-6" />
                                                                              )}
                                                                        </div>
                                                                  )}

                                                                  <div className="flex-1">
                                                                        <div className="flex justify-between items-center mb-1">
                                                                              <div className="flex gap-2">
                                                                                    <span className="font-semibold">{item.item_details.name}</span>
                                                                                    {mode === 'FULL' && item.quantity > 1 && (
                                                                                          <span className="text-gray-500 text-sm font-normal">x{item.quantity}</span>
                                                                                    )}
                                                                              </div>
                                                                              <span className="font-bold">
                                                                                    {formatCurrency(item.price_at_time * (mode === 'SPLIT' && isSelected ? currentQty : item.quantity))}
                                                                              </span>
                                                                        </div>

                                                                        <div className="flex justify-between items-center">
                                                                              <div className="text-sm text-gray-500 flex gap-2 items-center">
                                                                                    {/* Quantity Control for Split Mode */}
                                                                                    {mode === 'SPLIT' && isSelected && item.quantity > 1 ? (
                                                                                          <div className="flex items-center gap-2 bg-white rounded-lg border border-primary-200 px-1 py-0.5 qty-control" onClick={e => e.stopPropagation()}>
                                                                                                <button className="p-1 hover:bg-gray-100 rounded text-primary-700" onClick={() => updateItemQuantity(item.id, currentQty - 1, item.quantity)}><Minus className="w-4 h-4" /></button>
                                                                                                <span className="font-bold text-primary-700 w-4 text-center">{currentQty}</span>
                                                                                                <button className="p-1 hover:bg-gray-100 rounded text-primary-700 disabled:opacity-30" onClick={() => updateItemQuantity(item.id, currentQty + 1, item.quantity)} disabled={currentQty >= item.quantity}><Plus className="w-4 h-4" /></button>
                                                                                                <span className="text-xs text-gray-400 ml-1">/ {item.quantity}</span>
                                                                                          </div>
                                                                                    ) : (
                                                                                          mode === 'SPLIT' && <span>SL: {item.quantity}</span>
                                                                                    )}

                                                                                    {item.note && <span className="italic">• {item.note}</span>}
                                                                              </div>
                                                                        </div>
                                                                  </div>
                                                            </div>
                                                      );
                                                })}
                                          </div>

                                          {/* Summary Row for Remaining Amount */}
                                          <div className="mt-4 pt-4 border-t flex justify-between items-center text-lg">
                                                <span className="font-bold text-gray-700">Tổng cần trả:</span>
                                                <span className="font-bold text-red-600">{formatCurrency(session.remaining_amount)}</span>
                                          </div>
                                    </>
                              )}

                              {/* PAID ITEMS SECTION - Always visible if there are paid items */}
                              {paidItems.length > 0 && (
                                    <div className="mt-8 pt-6 border-t border-dashed">
                                          <div className="flex items-center gap-2 font-semibold text-gray-500 mb-4">
                                                <Receipt className="w-4 h-4" />
                                                <h3>Đã thanh toán ({paidItems.length})</h3>
                                                <span className="ml-auto text-green-600 font-bold">{formatCurrency(session.paid_amount)}</span>
                                          </div>

                                          <div className="space-y-2 opacity-75 bg-gray-50 p-3 rounded-lg">
                                                {paidItems.map(item => (
                                                      <div key={item.id} className="flex justify-between text-sm text-gray-600">
                                                            <div className="flex items-center gap-2">
                                                                  <CheckCircle className="w-3 h-3 text-green-500" />
                                                                  <span>{item.item_details.name} (x{item.quantity})</span>
                                                            </div>
                                                            <span>{formatCurrency(item.price_at_time * item.quantity)}</span>
                                                      </div>
                                                ))}
                                          </div>
                                    </div>
                              )}
                        </div>

                        {/* Payment Method - Only show if there is unpaid amount */}
                        {unpaidItems.length > 0 && (
                              <div className="bg-white rounded-lg shadow p-4 mb-24">
                                    <h2 className="font-bold text-lg mb-4">Phương thức thanh toán</h2>
                                    <div className="flex gap-4">
                                          <button
                                                onClick={() => setPaymentMethod('CASH')}
                                                className={`flex-1 py-3 px-4 rounded-lg border-2 flex flex-col items-center gap-2 ${paymentMethod === 'CASH'
                                                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                      }`}
                                          >
                                                <div className="font-semibold">Tiền mặt</div>
                                          </button>
                                          <button
                                                onClick={() => setPaymentMethod('TRANSFER')}
                                                className={`flex-1 py-3 px-4 rounded-lg border-2 flex flex-col items-center gap-2 ${paymentMethod === 'TRANSFER'
                                                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                                                      : 'border-gray-200 hover:border-gray-300'
                                                      }`}
                                          >
                                                <div className="font-semibold">Chuyển khoản</div>
                                          </button>
                                    </div>
                              </div>
                        )}
                  </div>

                  {/* Bottom Action Bar */}
                  {unpaidItems.length > 0 && (
                        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                              <div className="max-w-3xl mx-auto flex justify-between items-center gap-4">
                                    <div className="flex flex-col">
                                          <p className="text-gray-600 text-xs">Tổng thanh toán</p>
                                          <p className="text-xl md:text-2xl font-bold text-red-600 whitespace-nowrap leading-tight">{formatCurrency(finalTotal)}</p>
                                    </div>
                                    <button
                                          onClick={handleCheckout}
                                          disabled={mode === 'SPLIT' && Object.keys(selectedQuantities).length === 0}
                                          className={`px-8 py-3 rounded-xl font-bold text-white flex items-center gap-2 ${mode === 'SPLIT' && Object.keys(selectedQuantities).length === 0
                                                ? 'bg-gray-400 cursor-not-allowed'
                                                : 'bg-green-600 hover:bg-green-700 shadow-lg shadow-green-200'
                                                }`}
                                    >
                                          <CreditCard className="w-5 h-5" />
                                          <span>{mode === 'FULL' ? 'Thanh toán hết' : `Thanh toán (${Object.keys(selectedQuantities).length})`}</span>
                                    </button>
                              </div>
                        </div>
                  )}
            </div>
      );
}
