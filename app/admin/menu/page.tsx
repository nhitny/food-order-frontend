'use client';

import { useEffect, useState } from 'react';
import { itemService, Item } from '@/services/items';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export default function MenuPage() {
      const [items, setItems] = useState<Item[]>([]);
      const [selectedType, setSelectedType] = useState<string>('ALL');
      const [showModal, setShowModal] = useState(false);
      const [editingItem, setEditingItem] = useState<Item | null>(null);
      const [formData, setFormData] = useState({
            name: '',
            type: 'FOOD' as 'FOOD' | 'DRINK' | 'EXTRA',
            price: '',
      });

      useEffect(() => {
            loadItems();
      }, []);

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

      const handleSubmit = async (e: React.FormEvent) => {
            e.preventDefault();

            try {
                  if (editingItem) {
                        await itemService.updateItem(editingItem.id, {
                              ...formData,
                              price: parseFloat(formData.price),
                        });
                        toast.success('Cập nhật món thành công');
                  } else {
                        await itemService.createItem({
                              ...formData,
                              price: parseFloat(formData.price),
                        });
                        toast.success('Thêm món thành công');
                  }

                  setShowModal(false);
                  setEditingItem(null);
                  setFormData({ name: '', type: 'FOOD', price: '' });
                  loadItems();
            } catch (error) {
                  toast.error('Thao tác thất bại');
            }
      };

      const handleEdit = (item: Item) => {
            setEditingItem(item);
            setFormData({
                  name: item.name,
                  type: item.type,
                  price: item.price.toString(),
            });
            setShowModal(true);
      };

      const handleDelete = async (item: Item) => {
            if (!confirm(`Xoá món "${item.name}"?`)) return;

            try {
                  await itemService.updateItem(item.id, { is_active: false });
                  toast.success('Đã xoá món');
                  loadItems();
            } catch (error) {
                  toast.error('Không thể xoá món');
            }
      };

      return (
            <div className="min-h-screen bg-gray-50 p-6">
                  <div className="max-w-6xl mx-auto">
                        <div className="flex justify-between items-center mb-8">
                              <h1 className="text-3xl font-bold">Quản Lý Menu</h1>
                              <button
                                    onClick={() => {
                                          setEditingItem(null);
                                          setFormData({ name: '', type: 'FOOD', price: '' });
                                          setShowModal(true);
                                    }}
                                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center gap-2"
                              >
                                    <Plus className="w-5 h-5" />
                                    Thêm món mới
                              </button>
                        </div>

                        {/* Filter */}
                        <div className="flex gap-2 mb-6">
                              {['ALL', 'FOOD', 'DRINK', 'EXTRA'].map(type => (
                                    <button
                                          key={type}
                                          onClick={() => setSelectedType(type)}
                                          className={`px-4 py-2 rounded-lg ${selectedType === type
                                                      ? 'bg-primary-600 text-white'
                                                      : 'bg-white text-gray-700 hover:bg-gray-100'
                                                }`}
                                    >
                                          {type === 'ALL' ? 'Tất cả' : type === 'FOOD' ? 'Món ăn' : type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                    </button>
                              ))}
                        </div>

                        {/* Items Table */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                              <table className="w-full">
                                    <thead className="bg-gray-50">
                                          <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên món</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loại</th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Giá</th>
                                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Thao tác</th>
                                          </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                          {filteredItems.map(item => (
                                                <tr key={item.id} className="hover:bg-gray-50">
                                                      <td className="px-6 py-4 whitespace-nowrap font-medium">{item.name}</td>
                                                      <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`px-2 py-1 rounded-full text-xs ${item.type === 'FOOD' ? 'bg-orange-100 text-orange-800' :
                                                                        item.type === 'DRINK' ? 'bg-blue-100 text-blue-800' :
                                                                              'bg-gray-100 text-gray-800'
                                                                  }`}>
                                                                  {item.type === 'FOOD' ? 'Món ăn' : item.type === 'DRINK' ? 'Đồ uống' : 'Khác'}
                                                            </span>
                                                      </td>
                                                      <td className="px-6 py-4 whitespace-nowrap font-semibold text-primary-600">
                                                            {item.price.toLocaleString()}đ
                                                      </td>
                                                      <td className="px-6 py-4 whitespace-nowrap text-right">
                                                            <button
                                                                  onClick={() => handleEdit(item)}
                                                                  className="text-blue-600 hover:text-blue-800 mr-4"
                                                            >
                                                                  <Edit2 className="w-5 h-5 inline" />
                                                            </button>
                                                            <button
                                                                  onClick={() => handleDelete(item)}
                                                                  className="text-red-600 hover:text-red-800"
                                                            >
                                                                  <Trash2 className="w-5 h-5 inline" />
                                                            </button>
                                                      </td>
                                                </tr>
                                          ))}
                                    </tbody>
                              </table>
                        </div>

                        {/* Modal */}
                        {showModal && (
                              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                                          <h2 className="text-2xl font-bold mb-6">
                                                {editingItem ? 'Sửa món' : 'Thêm món mới'}
                                          </h2>
                                          <form onSubmit={handleSubmit}>
                                                <div className="mb-4">
                                                      <label className="block text-sm font-medium mb-2">Tên món</label>
                                                      <input
                                                            type="text"
                                                            value={formData.name}
                                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                            className="w-full px-4 py-2 border rounded-lg"
                                                            required
                                                      />
                                                </div>
                                                <div className="mb-4">
                                                      <label className="block text-sm font-medium mb-2">Loại</label>
                                                      <select
                                                            value={formData.type}
                                                            onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                                            className="w-full px-4 py-2 border rounded-lg"
                                                      >
                                                            <option value="FOOD">Món ăn</option>
                                                            <option value="DRINK">Đồ uống</option>
                                                            <option value="EXTRA">Khác</option>
                                                      </select>
                                                </div>
                                                <div className="mb-6">
                                                      <label className="block text-sm font-medium mb-2">Giá (đ)</label>
                                                      <input
                                                            type="number"
                                                            value={formData.price}
                                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                            className="w-full px-4 py-2 border rounded-lg"
                                                            required
                                                      />
                                                </div>
                                                <div className="flex gap-4">
                                                      <button
                                                            type="submit"
                                                            className="flex-1 bg-primary-600 text-white py-2 rounded-lg hover:bg-primary-700"
                                                      >
                                                            {editingItem ? 'Cập nhật' : 'Thêm'}
                                                      </button>
                                                      <button
                                                            type="button"
                                                            onClick={() => setShowModal(false)}
                                                            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                                                      >
                                                            Huỷ
                                                      </button>
                                                </div>
                                          </form>
                                    </div>
                              </div>
                        )}
                  </div>
            </div>
      );
}
