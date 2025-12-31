'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orderService, OrderSession, OrderBatch } from '@/services/orders';
import { itemService, Item } from '@/services/items';
import toast from 'react-hot-toast';
import { Plus, Minus, X, ArrowLeft, CreditCard, ShoppingCart, Search } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function OrderPage() {
      const params = useParams();
      const router = useRouter();
      const sessionId = params.sessionId as string;

      const [session, setSession] = useState<OrderSession | null>(null);
      const [items, setItems] = useState<Item[]>([]);
      const [selectedType, setSelectedType] = useState<string>('FOOD');
      const [cart, setCart] = useState<{ item: Item; quantity: number; note: string }[]>([]);
      const [loading, setLoading] = useState(true);
      const [showCart, setShowCart] = useState(false);
      const [foodNotes, setFoodNotes] = useState<{ [key: string]: string }>({});
      const [searchQuery, setSearchQuery] = useState('');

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

      // Filter and sort items
      const filteredItems = items
            .filter(item => {
                  // If searching, ignore tabs and search in all items
                  if (searchQuery.trim() !== '') {
                        return item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
                  }

                  // If not searching, filter by type
                  return selectedType === 'ALL' || item.type === selectedType;
            })
            .sort((a, b) => {
                  // Sort: items in cart first
                  const aInCart = cart.some(c => c.item.id === a.id);
                  const bInCart = cart.some(c => c.item.id === b.id);

                  if (aInCart && !bInCart) return -1;
                  if (!aInCart && bInCart) return 1;
                  return 0;
            });

      // Add item to cart
      const addToCart = (item: Item, quantity: number, note: string = '') => {
            const existingIndex = cart.findIndex(c => c.item.id === item.id && c.note === note);

            if (existingIndex > -1) {
                  const newCart = [...cart];
                  newCart[existingIndex].quantity += quantity;
                  setCart(newCart);
            } else {
                  setCart([...cart, { item, quantity, note }]);
            }

            // Clear note after adding
            if (item.type === 'FOOD') {
                  setFoodNotes({ ...foodNotes, [item.id]: '' });
            }
      };

      // Update quantity for items (both in menu and cart)
      const updateQuantity = (item: Item, delta: number, note: string = '') => {
            const existingIndex = cart.findIndex(c => c.item.id === item.id && c.note === note);

            if (existingIndex > -1) {
                  const newCart = [...cart];
                  const newQty = newCart[existingIndex].quantity + delta;

                  if (newQty <= 0) {
                        newCart.splice(existingIndex, 1);
                  } else {
                        newCart[existingIndex].quantity = newQty;
                  }
                  setCart(newCart);
            } else if (delta > 0) {
                  addToCart(item, delta);
            }
      };

      // Get quantity of item in cart (for drinks/extras)
      const getItemQuantity = (item: Item): number => {
            const cartItem = cart.find(c => c.item.id === item.id && c.note === '');
            return cartItem ? cartItem.quantity : 0;
      };

      // Get TOTAL quantity of item in cart (for display badge)
      const getTotalItemQuantity = (item: Item): number => {
            return cart
                  .filter(c => c.item.id === item.id)
                  .reduce((sum, c) => sum + c.quantity, 0);
      };

      // Remove item from cart
      const removeFromCart = (index: number) => {
            const newCart = [...cart];
            newCart.splice(index, 1);
            setCart(newCart);
      };

      // Submit order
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
                  setShowCart(false);

                  // Return to staff page (table list)
                  router.refresh();
                  router.push('/staff');
            } catch (error) {
                  toast.error('Không thể gửi order');
            }
      };

      // Cancel order item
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
      const cartCount = cart.reduce((sum, c) => sum + c.quantity, 0);

      return (
            <div className="min-h-screen bg-gray-50 pb-24">
                  {/* Header */}
                  <div className="bg-white shadow-sm p-3 md:p-4 sticky top-0 z-10">
                        <div className="max-w-7xl mx-auto flex justify-between items-center">
                              <div className="flex items-center gap-2 md:gap-4">
                                    <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 rounded-lg">
                                          <ArrowLeft className="w-5 h-5 md:w-6 md:h-6" />
                                    </button>
                                    <div>
                                          <h1 className="text-lg md:text-2xl font-bold">{session.table_name}</h1>
                                          <p className="text-xs md:text-sm text-gray-600">Tổng: {formatCurrency(session.total_amount)}</p>
                                    </div>
                              </div>

                        </div>
                  </div>

                  <div className="max-w-7xl mx-auto p-3 md:p-6">
                        {/* Menu */}
                        <div className="bg-white rounded-lg shadow p-4 md:p-6 mb-6">
                              <h2 className="text-lg md:text-xl font-bold mb-3 md:mb-4">Menu</h2>

                              {/* Filter */}
                              <div className="flex gap-2 mb-4 md:mb-6 overflow-x-auto pb-2">
                                    {['ALL', 'FOOD', 'DRINK', 'EXTRA'].map(type => (
                                          <button
                                                key={type}
                                                onClick={() => setSelectedType(type)}
                                                className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg whitespace-nowrap text-sm md:text-base ${selectedType === type
                                                      ? 'bg-primary-600 text-white'
                                                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                      }`}
                                          >
                                                {type === 'ALL' ? 'Tất cả' : type === 'FOOD' ? 'Món ăn' : type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                          </button>
                                    ))}
                              </div>

                              {/* Search */}
                              <div className="relative mb-4">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                          <Search className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input
                                          type="text"
                                          placeholder="Tìm món ăn..."
                                          value={searchQuery}
                                          onChange={(e) => setSearchQuery(e.target.value)}
                                          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                                    />
                              </div>

                              {/* Items List */}
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
                                    {filteredItems.map((item: Item) => {
                                          const quantityInCart = getTotalItemQuantity(item);
                                          const isInCart = quantityInCart > 0;

                                          return (
                                                <div
                                                      key={item.id}
                                                      className={`border rounded-lg p-3 md:p-4 transition-all ${isInCart
                                                            ? 'border-2 border-orange-500 bg-orange-50 shadow-md'
                                                            : 'hover:border-primary-500'
                                                            }`}
                                                >
                                                      <div className="flex justify-between items-start mb-2">
                                                            <div className="flex-1">
                                                                  <div className="flex items-center gap-2">
                                                                        <h3 className="font-semibold text-sm md:text-base">{item.name}</h3>
                                                                        {isInCart && (
                                                                              <span className="bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
                                                                                    x{quantityInCart}
                                                                              </span>
                                                                        )}
                                                                  </div>
                                                                  <p className="text-primary-600 font-bold text-sm md:text-base">{formatCurrency(item.price)}</p>
                                                            </div>

                                                            {item.type === 'FOOD' ? (
                                                                  <button
                                                                        onClick={() => addToCart(item, 1, foodNotes[item.id] || '')}
                                                                        className="bg-primary-600 text-white px-3 md:px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-1 text-sm md:text-base"
                                                                  >
                                                                        <Plus className="w-3 h-3 md:w-4 md:h-4" />
                                                                        Thêm
                                                                  </button>
                                                            ) : (
                                                                  <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1.5">
                                                                        <button
                                                                              onClick={() => updateQuantity(item, -1)}
                                                                              className="p-1.5 bg-white rounded hover:bg-gray-200"
                                                                              disabled={getItemQuantity(item) === 0}
                                                                        >
                                                                              <Minus className="w-3 h-3 md:w-4 md:h-4" />
                                                                        </button>
                                                                        <span className="font-bold text-base md:text-lg w-8 text-center">{getItemQuantity(item)}</span>
                                                                        <button
                                                                              onClick={() => updateQuantity(item, 1)}
                                                                              className="p-1.5 bg-white rounded hover:bg-gray-200"
                                                                        >
                                                                              <Plus className="w-3 h-3 md:w-4 md:h-4" />
                                                                        </button>
                                                                  </div>
                                                            )}
                                                      </div>

                                                      {/* Note input for food items */}
                                                      {item.type === 'FOOD' && (
                                                            <input
                                                                  type="text"
                                                                  value={foodNotes[item.id] || ''}
                                                                  onChange={(e) => setFoodNotes({ ...foodNotes, [item.id]: e.target.value })}
                                                                  placeholder="Ghi chú (không hành, ít cay...)"
                                                                  className="w-full px-3 py-2 border rounded-lg text-xs md:text-sm mt-2"
                                                            />
                                                      )}
                                                </div>
                                          );
                                    })}
                              </div>
                        </div>

                        {/* Order History */}
                        <div className="bg-white rounded-lg shadow p-4 md:p-6">
                              <h2 className="text-lg md:text-xl font-bold mb-4">Lịch sử order</h2>
                              {session.batches.map((batch, idx) => (
                                    <div key={batch.id} className="mb-6">
                                          <h3 className="font-semibold text-gray-700 mb-2 text-sm md:text-base">
                                                Lần {idx + 1} - {new Date(batch.created_at).toLocaleTimeString('vi-VN')}
                                          </h3>
                                          <div className="space-y-2">
                                                {batch.items.map(orderItem => (
                                                      <div key={orderItem.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                                                            <div className="flex-1">
                                                                  <p className="font-medium text-sm md:text-base">{orderItem.item_details.name} x{orderItem.quantity}</p>
                                                                  {orderItem.note && <p className="text-xs md:text-sm text-gray-600">Ghi chú: {orderItem.note}</p>}
                                                                  <p className="text-xs md:text-sm text-gray-500">
                                                                        {orderItem.status === 'ACTIVE' ? '✓ Đang phục vụ' : '✗ Đã huỷ'}
                                                                  </p>
                                                            </div>
                                                            <div className="text-right">
                                                                  <p className="font-semibold text-sm md:text-base">{formatCurrency(orderItem.subtotal)}</p>
                                                                  {orderItem.status === 'ACTIVE' && (
                                                                        <button
                                                                              onClick={() => handleCancelItem(orderItem.id)}
                                                                              className="text-red-600 text-xs md:text-sm hover:underline"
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

                  {/* Floating Cart Button */}
                  {cartCount > 0 && (
                        <button
                              onClick={() => setShowCart(true)}
                              className="fixed bottom-6 right-6 bg-primary-600 text-white p-4 md:p-5 rounded-full shadow-2xl hover:bg-primary-700 z-20 transition-transform hover:scale-110"
                        >
                              <ShoppingCart className="w-6 h-6 md:w-7 md:h-7" />
                              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 md:w-7 md:h-7 flex items-center justify-center">
                                    {cartCount}
                              </span>
                        </button>
                  )}

                  {/* Cart Drawer */}
                  {showCart && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
                              <div className="bg-white w-full sm:max-w-md h-full flex flex-col">
                                    <div className="p-4 md:p-6 border-b flex justify-between items-center">
                                          <div>
                                                <h2 className="text-xl md:text-2xl font-bold">Giỏ hàng</h2>
                                                <p className="text-sm md:text-base text-gray-600">{cartCount} món</p>
                                          </div>
                                          <button onClick={() => setShowCart(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                                <X className="w-5 h-5 md:w-6 md:h-6" />
                                          </button>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-4 md:p-6">
                                          {cart.length === 0 ? (
                                                <div className="text-center text-gray-500 py-12">
                                                      <ShoppingCart className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                                      <p>Giỏ hàng trống</p>
                                                </div>
                                          ) : (
                                                <div className="space-y-4">
                                                      {cart.map((cartItem, index) => (
                                                            <div key={index} className="border rounded-lg p-4">
                                                                  <div className="flex justify-between items-start mb-2">
                                                                        <div className="flex-1">
                                                                              <p className="font-semibold">{cartItem.item.name}</p>
                                                                              {cartItem.note && (
                                                                                    <p className="text-sm text-orange-600 mt-1">
                                                                                          Ghi chú: {cartItem.note}
                                                                                    </p>
                                                                              )}
                                                                        </div>
                                                                        <button
                                                                              onClick={() => removeFromCart(index)}
                                                                              className="text-red-500 hover:text-red-700"
                                                                        >
                                                                              <X className="w-5 h-5" />
                                                                        </button>
                                                                  </div>
                                                                  <div className="flex justify-between items-center mt-3">
                                                                        <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-1">
                                                                              <button
                                                                                    onClick={() => updateQuantity(cartItem.item, -1, cartItem.note)}
                                                                                    className="p-2 bg-white rounded shadow-sm hover:bg-gray-200 text-gray-700"
                                                                              >
                                                                                    <Minus className="w-4 h-4" />
                                                                              </button>
                                                                              <span className="font-bold text-lg min-w-[20px] text-center">{cartItem.quantity}</span>
                                                                              <button
                                                                                    onClick={() => updateQuantity(cartItem.item, 1, cartItem.note)}
                                                                                    className="p-2 bg-white rounded shadow-sm hover:bg-gray-200 text-gray-700"
                                                                              >
                                                                                    <Plus className="w-4 h-4" />
                                                                              </button>
                                                                        </div>
                                                                        <span className="font-bold text-primary-600 text-lg">
                                                                              {formatCurrency(cartItem.item.price * cartItem.quantity)}
                                                                        </span>
                                                                  </div>
                                                            </div>
                                                      ))}
                                                </div>
                                          )}
                                    </div>

                                    <div className="p-4 md:p-6 border-t bg-gray-50">
                                          <div className="flex justify-between mb-3 md:mb-4 text-lg md:text-xl font-bold">
                                                <span>Tổng:</span>
                                                <span className="text-primary-600">{formatCurrency(cartTotal)}</span>
                                          </div>
                                          <button
                                                onClick={submitOrder}
                                                disabled={cart.length === 0}
                                                className="w-full bg-green-600 text-white py-3 md:py-4 rounded-lg hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-base md:text-lg font-semibold"
                                          >
                                                Xác nhận gửi order
                                          </button>
                                    </div>
                              </div>
                        </div>
                  )}
            </div>
      );
}
