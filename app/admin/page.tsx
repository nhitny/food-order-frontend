'use client';

import Link from 'next/link';
import { LayoutGrid, UtensilsCrossed, Users, BarChart3 } from 'lucide-react';

export default function AdminPage() {
      return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 p-6">
                  <div className="max-w-6xl mx-auto">
                        <h1 className="text-4xl font-bold text-gray-800 mb-8 text-center">
                              Quản Lý Hệ Thống
                        </h1>

                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                              {/* Menu Management */}
                              <Link href="/admin/menu">
                                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-orange-100 p-6 rounded-full mb-4">
                                                      <UtensilsCrossed className="w-12 h-12 text-orange-600" />
                                                </div>
                                                <h2 className="text-xl font-bold text-gray-800 mb-2">Menu</h2>
                                                <p className="text-gray-600 text-center text-sm">
                                                      Quản lý món ăn, đồ uống
                                                </p>
                                          </div>
                                    </div>
                              </Link>

                              {/* Table Management */}
                              <Link href="/admin/tables">
                                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-green-100 p-6 rounded-full mb-4">
                                                      <LayoutGrid className="w-12 h-12 text-green-600" />
                                                </div>
                                                <h2 className="text-xl font-bold text-gray-800 mb-2">Bàn</h2>
                                                <p className="text-gray-600 text-center text-sm">
                                                      Quản lý bàn ăn
                                                </p>
                                          </div>
                                    </div>
                              </Link>

                              {/* Staff Management */}
                              <Link href="/admin/staff">
                                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-blue-100 p-6 rounded-full mb-4">
                                                      <Users className="w-12 h-12 text-blue-600" />
                                                </div>
                                                <h2 className="text-xl font-bold text-gray-800 mb-2">Nhân viên</h2>
                                                <p className="text-gray-600 text-center text-sm">
                                                      Quản lý nhân viên
                                                </p>
                                          </div>
                                    </div>
                              </Link>

                              {/* Reports */}
                              <Link href="/admin/reports">
                                    <div className="bg-white rounded-xl shadow-lg p-8 hover:shadow-xl transition-all cursor-pointer transform hover:scale-105">
                                          <div className="flex flex-col items-center">
                                                <div className="bg-purple-100 p-6 rounded-full mb-4">
                                                      <BarChart3 className="w-12 h-12 text-purple-600" />
                                                </div>
                                                <h2 className="text-xl font-bold text-gray-800 mb-2">Báo cáo</h2>
                                                <p className="text-gray-600 text-center text-sm">
                                                      Doanh thu & thống kê
                                                </p>
                                          </div>
                                    </div>
                              </Link>
                        </div>

                        {/* Quick Stats */}
                        <div className="mt-12 bg-white rounded-xl shadow-lg p-8">
                              <h2 className="text-2xl font-bold mb-6">Tổng quan hôm nay</h2>
                              <div className="grid md:grid-cols-3 gap-6">
                                    <div className="text-center">
                                          <p className="text-gray-600 mb-2">Doanh thu</p>
                                          <p className="text-3xl font-bold text-green-600">0đ</p>
                                    </div>
                                    <div className="text-center">
                                          <p className="text-gray-600 mb-2">Đơn hàng</p>
                                          <p className="text-3xl font-bold text-blue-600">0</p>
                                    </div>
                                    <div className="text-center">
                                          <p className="text-gray-600 mb-2">Bàn đang phục vụ</p>
                                          <p className="text-3xl font-bold text-orange-600">0</p>
                                    </div>
                              </div>
                        </div>
                  </div>
            </div>
      );
}
