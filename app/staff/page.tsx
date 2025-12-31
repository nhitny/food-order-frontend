'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { tableService, Table } from '@/services/tables';
import { orderService } from '@/services/orders';
import toast from 'react-hot-toast';
import { Plus, Users } from 'lucide-react';

// Mock user ID - in production, get from auth
const MOCK_USER_ID = '00000000-0000-0000-0000-000000000001';

export default function StaffPage() {
      const router = useRouter();
      const [tables, setTables] = useState<Table[]>([]);
      const [loading, setLoading] = useState(true);
      const [selectedTables, setSelectedTables] = useState<string[]>([]);

      useEffect(() => {
            loadTables();

            // Auto refresh every 5 seconds
            const interval = setInterval(() => {
                  loadTables(true);
            }, 5000);

            // Refresh on window focus (e.g. returning from another tab or back navigation)
            const onFocus = () => loadTables(true);
            window.addEventListener('focus', onFocus);

            return () => {
                  clearInterval(interval);
                  window.removeEventListener('focus', onFocus);
            };
      }, []);

      const loadTables = async (isBackground = false) => {
            try {
                  const data = await tableService.getTables();
                  // Sort tables by number
                  const sortedData = data.sort((a, b) => {
                        const numA = parseInt(a.name.replace(/\D/g, '')) || 0;
                        const numB = parseInt(b.name.replace(/\D/g, '')) || 0;
                        return numA - numB;
                  });
                  setTables(sortedData);
            } catch (error) {
                  if (!isBackground) {
                        toast.error('Không thể tải danh sách bàn');
                  }
            } finally {
                  setLoading(false);
            }
      };

      const handleTableClick = async (table: Table) => {
            // If in merge mode, select table
            if (selectedTables.length > 0) {
                  if (selectedTables.includes(table.id)) {
                        setSelectedTables(selectedTables.filter(id => id !== table.id));
                  } else {
                        setSelectedTables([...selectedTables, table.id]);
                  }
                  return;
            }

            // If table has orders (OCCUPIED or PARTIAL), go to table detail
            if (table.status === 'OCCUPIED' || table.status === 'PARTIAL') {
                  router.push(`/staff/table/${table.id}`);
                  return;
            }

            // If table is empty, open new session
            try {
                  const session = await orderService.openSession(table.id, MOCK_USER_ID);
                  router.push(`/staff/order/${session.id}`);
            } catch (error) {
                  toast.error('Không thể mở bàn');
            }
      };

      const handleMergeTables = async () => {
            if (selectedTables.length < 2) {
                  toast.error('Chọn ít nhất 2 bàn để gộp');
                  return;
            }

            try {
                  const result = await tableService.mergeTables(selectedTables);
                  toast.success(result.message);
                  setSelectedTables([]);
                  loadTables();
            } catch (error) {
                  toast.error('Không thể gộp bàn');
            }
      };

      const handleCreateTable = async () => {
            const tableName = prompt('Tên bàn mới:');
            if (!tableName) return;

            try {
                  await tableService.createTable({ name: tableName });
                  toast.success('Tạo bàn thành công');
                  loadTables();
            } catch (error) {
                  toast.error('Không thể tạo bàn');
            }
      };

      if (loading) {
            return (
                  <div className="min-h-screen flex items-center justify-center">
                        <div className="text-xl">Đang tải...</div>
                  </div>
            );
      }

      return (
            <div className="min-h-screen bg-gray-50 p-3 md:p-6">
                  <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="mb-4 md:mb-8">
                              <h1 className="text-xl md:text-3xl font-bold text-gray-800">Quản Lý Bàn</h1>
                              <p className="text-sm md:text-base text-gray-600 mt-1 md:mt-2">Chọn bàn để bắt đầu order hoặc quản lý</p>
                        </div>

                        {/* Tables Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-6 mb-20 md:mb-8">
                              {tables.map((table: Table) => (
                                    <div
                                          key={table.id}
                                          onClick={() => handleTableClick(table)}
                                          className={`
                relative p-4 md:p-6 rounded-xl cursor-pointer transition-all transform hover:scale-105 shadow-sm
                ${table.status === 'EMPTY'
                                                      ? 'bg-green-50 border-2 border-green-200'
                                                      : table.status === 'PARTIAL'
                                                            ? 'bg-orange-50 border-2 border-orange-200'
                                                            : 'bg-red-50 border-2 border-red-200'
                                                }
                ${selectedTables.includes(table.id)
                                                      ? 'ring-4 ring-blue-500'
                                                      : ''
                                                }
              `}
                                    >
                                          <div className="text-center">
                                                <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-2">
                                                      {table.name}
                                                </h3>
                                                <span
                                                      className={`
                  inline-block px-2 py-1 md:px-3 rounded-full text-xs md:text-sm font-medium
                  ${table.status === 'EMPTY'
                                                                  ? 'bg-green-500 text-white'
                                                                  : table.status === 'PARTIAL'
                                                                        ? 'bg-orange-500 text-white'
                                                                        : 'bg-red-500 text-white'
                                                            }
                `}
                                                >
                                                      {table.status === 'EMPTY' ? 'Trống' : table.status === 'PARTIAL' ? 'Thanh toán 1 phần' : 'Đã gọi món'}
                                                </span>
                                          </div>
                                    </div>
                              ))}
                        </div>

                        {/* Action Buttons - Fixed bottom on mobile, normal on desktop */}
                        <div className="fixed bottom-0 left-0 right-0 p-3 bg-white border-t md:relative md:border-0 md:bg-transparent md:p-0 flex justify-center gap-2 md:gap-4 z-20">
                              {selectedTables.length > 0 ? (
                                    <>
                                          <button
                                                onClick={handleMergeTables}
                                                className="flex-1 md:flex-none bg-primary-600 text-white px-4 md:px-8 py-3 md:py-4 rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2 text-sm md:text-lg font-semibold shadow-lg"
                                          >
                                                <Users className="w-5 h-5 md:w-6 md:h-6" />
                                                Gộp {selectedTables.length} bàn
                                          </button>
                                          <button
                                                onClick={() => setSelectedTables([])}
                                                className="flex-1 md:flex-none bg-gray-300 text-gray-700 px-4 md:px-8 py-3 md:py-4 rounded-lg hover:bg-gray-400 text-sm md:text-lg font-semibold"
                                          >
                                                Huỷ
                                          </button>
                                    </>
                              ) : (
                                    <>
                                          <button
                                                onClick={() => setSelectedTables(['start-merge'])}
                                                className="flex-1 md:flex-none bg-blue-600 text-white px-4 md:px-8 py-3 md:py-4 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 text-sm md:text-lg font-semibold shadow-lg"
                                          >
                                                <Users className="w-5 h-5 md:w-6 md:h-6" />
                                                Chế độ gộp
                                          </button>
                                          <button
                                                onClick={handleCreateTable}
                                                className="flex-1 md:flex-none bg-green-600 text-white px-4 md:px-8 py-3 md:py-4 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 text-sm md:text-lg font-semibold shadow-lg"
                                          >
                                                <Plus className="w-5 h-5 md:w-6 md:h-6" />
                                                Tạo bàn
                                          </button>
                                    </>
                              )}
                        </div>
                  </div>
            </div>
      );
}
