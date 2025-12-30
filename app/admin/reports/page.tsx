'use client';

import { useEffect, useState } from 'react';
import { reportService } from '@/services/reports';
import toast from 'react-hot-toast';
import { Calendar } from 'lucide-react';

export default function ReportsPage() {
      const [startDate, setStartDate] = useState('');
      const [endDate, setEndDate] = useState('');
      const [revenueData, setRevenueData] = useState<any>(null);
      const [itemData, setItemData] = useState<any>(null);
      const [loading, setLoading] = useState(false);

      useEffect(() => {
            // Set default dates (last 7 days)
            const end = new Date();
            const start = new Date();
            start.setDate(start.getDate() - 7);

            setEndDate(end.toISOString().split('T')[0]);
            setStartDate(start.toISOString().split('T')[0]);
      }, []);

      const loadReports = async () => {
            if (!startDate || !endDate) return;

            setLoading(true);
            try {
                  const [revenue, items] = await Promise.all([
                        reportService.getRevenueByDate(startDate, endDate),
                        reportService.getRevenueByItem(startDate, endDate),
                  ]);

                  setRevenueData(revenue);
                  setItemData(items);
            } catch (error) {
                  toast.error('Không thể tải báo cáo');
            } finally {
                  setLoading(false);
            }
      };

      useEffect(() => {
            if (startDate && endDate) {
                  loadReports();
            }
      }, [startDate, endDate]);

      return (
            <div className="min-h-screen bg-gray-50 p-6">
                  <div className="max-w-7xl mx-auto">
                        <h1 className="text-3xl font-bold mb-8">Báo Cáo Doanh Thu</h1>

                        {/* Date Range Selector */}
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                              <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                          <Calendar className="w-5 h-5 text-gray-500" />
                                          <label className="font-medium">Từ ngày:</label>
                                          <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) => setStartDate(e.target.value)}
                                                className="px-4 py-2 border rounded-lg"
                                          />
                                    </div>
                                    <div className="flex items-center gap-2">
                                          <label className="font-medium">Đến ngày:</label>
                                          <input
                                                type="date"
                                                value={endDate}
                                                onChange={(e) => setEndDate(e.target.value)}
                                                className="px-4 py-2 border rounded-lg"
                                          />
                                    </div>
                              </div>
                        </div>

                        {loading ? (
                              <div className="text-center py-12">Đang tải...</div>
                        ) : (
                              <>
                                    {/* Revenue Summary */}
                                    {revenueData && (
                                          <div className="grid md:grid-cols-3 gap-6 mb-6">
                                                <div className="bg-white rounded-lg shadow p-6">
                                                      <p className="text-gray-600 mb-2">Tổng doanh thu</p>
                                                      <p className="text-3xl font-bold text-green-600">
                                                            {parseFloat(revenueData.total_revenue).toLocaleString()}đ
                                                      </p>
                                                </div>
                                                <div className="bg-white rounded-lg shadow p-6">
                                                      <p className="text-gray-600 mb-2">Số đơn hàng</p>
                                                      <p className="text-3xl font-bold text-blue-600">
                                                            {revenueData.total_orders}
                                                      </p>
                                                </div>
                                                <div className="bg-white rounded-lg shadow p-6">
                                                      <p className="text-gray-600 mb-2">Trung bình/đơn</p>
                                                      <p className="text-3xl font-bold text-purple-600">
                                                            {revenueData.total_orders > 0
                                                                  ? (parseFloat(revenueData.total_revenue) / revenueData.total_orders).toLocaleString()
                                                                  : 0}đ
                                                      </p>
                                                </div>
                                          </div>
                                    )}

                                    {/* Payment Method Breakdown */}
                                    {revenueData && (
                                          <div className="bg-white rounded-lg shadow p-6 mb-6">
                                                <h2 className="text-xl font-bold mb-4">Theo phương thức thanh toán</h2>
                                                <div className="grid md:grid-cols-2 gap-4">
                                                      <div className="p-4 bg-green-50 rounded-lg">
                                                            <p className="text-gray-600 mb-1">Tiền mặt</p>
                                                            <p className="text-2xl font-bold text-green-600">
                                                                  {(revenueData.payment_method_breakdown?.CASH || 0).toLocaleString()}đ
                                                            </p>
                                                      </div>
                                                      <div className="p-4 bg-blue-50 rounded-lg">
                                                            <p className="text-gray-600 mb-1">Chuyển khoản</p>
                                                            <p className="text-2xl font-bold text-blue-600">
                                                                  {(revenueData.payment_method_breakdown?.TRANSFER || 0).toLocaleString()}đ
                                                            </p>
                                                      </div>
                                                </div>
                                          </div>
                                    )}

                                    {/* Item Type Breakdown */}
                                    {itemData && (
                                          <div className="bg-white rounded-lg shadow p-6 mb-6">
                                                <h2 className="text-xl font-bold mb-4">Theo loại món</h2>
                                                <div className="grid md:grid-cols-3 gap-4">
                                                      {Object.entries(itemData.type_breakdown || {}).map(([type, data]: [string, any]) => (
                                                            <div key={type} className="p-4 bg-gray-50 rounded-lg">
                                                                  <p className="text-gray-600 mb-1">
                                                                        {type === 'FOOD' ? 'Món ăn' : type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                                                  </p>
                                                                  <p className="text-2xl font-bold text-primary-600">
                                                                        {data.revenue.toLocaleString()}đ
                                                                  </p>
                                                                  <p className="text-sm text-gray-500">Số lượng: {data.quantity}</p>
                                                            </div>
                                                      ))}
                                                </div>
                                          </div>
                                    )}

                                    {/* Top Items */}
                                    {itemData && itemData.items && itemData.items.length > 0 && (
                                          <div className="bg-white rounded-lg shadow p-6">
                                                <h2 className="text-xl font-bold mb-4">Món bán chạy</h2>
                                                <div className="overflow-x-auto">
                                                      <table className="w-full">
                                                            <thead className="bg-gray-50">
                                                                  <tr>
                                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Món</th>
                                                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loại</th>
                                                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Số lượng</th>
                                                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Doanh thu</th>
                                                                  </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-gray-200">
                                                                  {itemData.items.slice(0, 10).map((item: any, idx: number) => (
                                                                        <tr key={idx} className="hover:bg-gray-50">
                                                                              <td className="px-6 py-4 whitespace-nowrap font-medium">{item.item_name}</td>
                                                                              <td className="px-6 py-4 whitespace-nowrap">
                                                                                    <span className={`px-2 py-1 rounded-full text-xs ${item.item_type === 'FOOD' ? 'bg-orange-100 text-orange-800' :
                                                                                                item.item_type === 'DRINK' ? 'bg-blue-100 text-blue-800' :
                                                                                                      'bg-gray-100 text-gray-800'
                                                                                          }`}>
                                                                                          {item.item_type === 'FOOD' ? 'Món ăn' : item.item_type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                                                                    </span>
                                                                              </td>
                                                                              <td className="px-6 py-4 whitespace-nowrap text-right font-semibold">
                                                                                    {item.quantity_sold}
                                                                              </td>
                                                                              <td className="px-6 py-4 whitespace-nowrap text-right font-semibold text-green-600">
                                                                                    {item.total_revenue.toLocaleString()}đ
                                                                              </td>
                                                                        </tr>
                                                                  ))}
                                                            </tbody>
                                                      </table>
                                                </div>
                                          </div>
                                    )}
                              </>
                        )}
                  </div>
            </div>
      );
}
