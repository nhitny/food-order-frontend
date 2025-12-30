'use client';

import Link from 'next/link';
import { Users, UserCog } from 'lucide-react';

export default function Home() {
      return (
            <main className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center p-4">
                  <div className="max-w-4xl w-full">
                        <div className="text-center mb-12">
                              <h1 className="text-5xl font-bold text-primary-800 mb-4">
                                    Hệ Thống Order Món Ăn
                              </h1>
                              <p className="text-xl text-primary-600">
                                    Chọn vai trò để tiếp tục
                              </p>
                        </div>

                        <div className="grid md:grid-cols-2 gap-8">
                              {/* Staff Card */}
                              <Link href="/staff">
                                    <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-primary-100 p-6 rounded-full mb-6">
                                                      <Users className="w-16 h-16 text-primary-600" />
                                                </div>
                                                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                                                      Nhân Viên
                                                </h2>
                                                <p className="text-gray-600 text-center mb-6">
                                                      Quản lý bàn, order món, thanh toán
                                                </p>
                                                <ul className="text-left text-gray-600 space-y-2">
                                                      <li>✓ Mở bàn & order món</li>
                                                      <li>✓ Chỉnh sửa / huỷ món</li>
                                                      <li>✓ Gộp bàn</li>
                                                      <li>✓ Thanh toán linh hoạt</li>
                                                </ul>
                                          </div>
                                    </div>
                              </Link>

                              {/* Admin Card */}
                              <Link href="/admin">
                                    <div className="bg-white rounded-2xl shadow-xl p-8 hover:shadow-2xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-primary-100 p-6 rounded-full mb-6">
                                                      <UserCog className="w-16 h-16 text-primary-600" />
                                                </div>
                                                <h2 className="text-3xl font-bold text-gray-800 mb-4">
                                                      Quản Lý
                                                </h2>
                                                <p className="text-gray-600 text-center mb-6">
                                                      Quản lý menu, nhân viên, báo cáo
                                                </p>
                                                <ul className="text-left text-gray-600 space-y-2">
                                                      <li>✓ Quản lý menu</li>
                                                      <li>✓ Quản lý bàn</li>
                                                      <li>✓ Quản lý nhân viên</li>
                                                      <li>✓ Báo cáo doanh thu</li>
                                                </ul>
                                          </div>
                                    </div>
                              </Link>
                        </div>
                  </div>
            </main>
      );
}
