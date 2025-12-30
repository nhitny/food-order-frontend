'use client';

import { useEffect, useState } from 'react';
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
      }, []);

      const loadTables = async () => {
            try {
                  const data = await tableService.getTables();
                  setTables(data);
            } catch (error) {
                  toast.error('Không thể tải danh sách bàn');
            } finally {
                  setLoading(false);
            }
      };

      const handleTableClick = async (table: Table) => {
            if (selectedTables.length > 0) {
                  // In merge mode
                  if (selectedTables.includes(table.id)) {
                        setSelectedTables(selectedTables.filter((id) => id !== table.id));
                  } else {
                        setSelectedTables([...selectedTables, table.id]);
                  }
                  return;
            }

            // Normal mode - open session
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
            <div className="min-h-screen bg-gray-50 p-6">
                  <div className="max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="flex justify-between items-center mb-8">
                              <h1 className="text-3xl font-bold text-gray-800">Quản Lý Bàn</h1>
                              <div className="flex gap-4">
                                    {selectedTables.length > 0 && (
                                          <>
                                                <button
                                                      onClick={handleMergeTables}
                                                      className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 flex items-center gap-2"
                                                >
                                                      <Users className="w-5 h-5" />
                                                      Gộp {selectedTables.length} bàn
                                                </button>
                                                <button
                                                      onClick={() => setSelectedTables([])}
                                                      className="bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400"
                                                >
                                                      Huỷ
                                                </button>
                                          </>
                                    )}
                                    {selectedTables.length === 0 && (
                                          <>
                                                <button
                                                      onClick={() => setSelectedTables([])}
                                                      className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                                                >
                                                      Chế độ gộp bàn
                                                </button>
                                                <button
                                                      onClick={handleCreateTable}
                                                      className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center gap-2"
                                                >
                                                      <Plus className="w-5 h-5" />
                                                      Tạo bàn mới
                                                </button>
                                          </>
                                    )}
                              </div>
                        </div>

                        {/* Tables Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                              {tables.map((table) => (
                                    <div
                                          key={table.id}
                                          onClick={() => handleTableClick(table)}
                                          className={`
                relative p-6 rounded-xl cursor-pointer transition-all transform hover:scale-105
                ${table.status === 'EMPTY'
                                                      ? 'bg-green-100 border-2 border-green-300'
                                                      : 'bg-red-100 border-2 border-red-300'
                                                }
                ${selectedTables.includes(table.id)
                                                      ? 'ring-4 ring-blue-500'
                                                      : ''
                                                }
              `}
                                    >
                                          <div className="text-center">
                                                <h3 className="text-xl font-bold text-gray-800 mb-2">
                                                      {table.name}
                                                </h3>
                                                <span
                                                      className={`
                  inline-block px-3 py-1 rounded-full text-sm font-medium
                  ${table.status === 'EMPTY'
                                                                  ? 'bg-green-500 text-white'
                                                                  : 'bg-red-500 text-white'
                                                            }
                `}
                                                >
                                                      {table.status === 'EMPTY' ? 'Trống' : 'Có khách'}
                                                </span>
                                          </div>
                                    </div>
                              ))}
                        </div>
                  </div>
            </div>
      );
}
