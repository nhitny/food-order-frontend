'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orderService, OrderSession } from '@/services/orders';
import toast from 'react-hot-toast';
import { ArrowLeft, Plus, CreditCard, CheckCircle } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';

export default function TableDetailPage() {
    const params = useParams();
    const router = useRouter();
    const tableId = params.tableId as string;

    const [session, setSession] = useState<OrderSession | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadSession();
    }, [tableId]);

    const loadSession = async () => {
        try {
            // Use openSession to get the active session even if we don't know the ID used
            // This backend endpoint checks for existing OPEN session first
            const activeSession = await orderService.openSession(tableId, '00000000-0000-0000-0000-000000000001');

            if (activeSession) {
                // Fetch full details (with batches)
                const sessionDetail = await orderService.getSession(activeSession.id);
                setSession(sessionDetail);
            }
        } catch (error) {
            console.error(error);
            toast.error('Không thể tải thông tin bàn');
            setSession(null);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMore = () => {
        if (session) {
            router.push(`/staff/order/${session.id}`);
        }
    };

    const handleCheckout = () => {
        if (session) {
            router.push(`/staff/checkout/${session.id}`);
        }
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center">Đang tải...</div>;
    }

    if (!session) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-white">
                <div className="text-center">
                    <h2 className="text-xl font-bold mb-2">Không tìm thấy đơn hàng</h2>
                    <p className="text-gray-600 mb-6">Bàn này đang hiển thị là "Có khách" nhưng không tìm thấy đơn hàng nào đang mở.</p>

                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={() => router.back()}
                            className="px-6 py-3 bg-gray-200 rounded-lg hover:bg-gray-300 font-medium"
                        >
                            Quay lại
                        </button>

                        <button
                            onClick={async () => {
                                try {
                                    const newSession = await orderService.openSession(tableId, '00000000-0000-0000-0000-000000000001');
                                    router.push(`/staff/order/${newSession.id}`);
                                } catch (e) {
                                    toast.error('Không thể tạo đơn mới');
                                }
                            }}
                            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
                        >
                            Tạo đơn mới
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white shadow-sm p-3 md:p-4 sticky top-0 z-10">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <div className="flex items-center gap-2 md:gap-4">
                        <button onClick={() => { router.refresh(); router.push('/staff'); }} className="p-2 hover:bg-gray-100 rounded-lg">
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
                {/* Order History */}
                <div className="bg-white rounded-lg shadow p-4 md:p-6 mb-6">
                    <h2 className="text-lg md:text-xl font-bold mb-4">Các món đã order</h2>
                    {session.batches.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Chưa có món nào được gọi.</p>
                    ) : (
                        session.batches.map((batch, idx) => (
                            <div key={batch.id} className="mb-6 last:mb-0 border-b last:border-0 pb-4 last:pb-0">
                                <h3 className="font-semibold text-gray-700 mb-2 text-sm md:text-base">
                                    Lần {idx + 1} - {new Date(batch.created_at).toLocaleTimeString('vi-VN')}
                                </h3>
                                <div className="space-y-2">
                                    {batch.items.map(orderItem => (
                                        <div key={orderItem.id} className={`flex justify-between items-center p-3 rounded ${orderItem.is_paid ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}`}>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    {orderItem.is_paid && <CheckCircle className="w-5 h-5 text-green-500" />}
                                                    <p className={`font-medium text-sm md:text-base ${orderItem.is_paid ? 'text-green-900' : ''}`}>
                                                        {orderItem.item_details.name} <span className="font-bold">x{orderItem.quantity}</span>
                                                    </p>
                                                </div>
                                                {orderItem.note && <p className="text-xs md:text-sm text-gray-600 mt-1">Ghi chú: {orderItem.note}</p>}
                                                <p className="text-xs md:text-sm text-gray-500 mt-1">
                                                    {orderItem.status === 'ACTIVE'
                                                        ? (orderItem.is_paid ? <span className="text-green-600 font-medium">Đã thanh toán</span> : '✓ Đang phục vụ')
                                                        : '✗ Đã huỷ'
                                                    }
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-semibold text-sm md:text-base">{formatCurrency(orderItem.subtotal)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 md:gap-4">
                    <button
                        onClick={handleAddMore}
                        className="bg-primary-600 text-white py-3 md:py-4 rounded-lg hover:bg-primary-700 flex items-center justify-center gap-2 text-sm md:text-base font-semibold"
                    >
                        <Plus className="w-4 h-4 md:w-5 md:h-5" />
                        Thêm món
                    </button>
                    <button
                        onClick={handleCheckout}
                        className="bg-green-600 text-white py-3 md:py-4 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2 text-sm md:text-base font-semibold"
                    >
                        <CreditCard className="w-4 h-4 md:w-5 md:h-5" />
                        Thanh toán
                    </button>
                </div>
            </div>
        </div>
    );
}
