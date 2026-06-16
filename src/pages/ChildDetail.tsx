import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Plus, Edit2, Trash2, Phone, User } from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { Guardian } from '../types';

export function ChildDetail() {
  const { id } = useParams<{ id: string }>();
  const getChildById = useChildrenStore((state) => state.getChildById);
  const getGuardiansByChildId = useChildrenStore((state) => state.getGuardiansByChildId);
  const addGuardian = useChildrenStore((state) => state.addGuardian);
  const updateGuardian = useChildrenStore((state) => state.updateGuardian);
  const deleteGuardian = useChildrenStore((state) => state.deleteGuardian);

  const child = getChildById(id || '');
  const guardians = id ? getGuardiansByChildId(id) : [];

  const [showModal, setShowModal] = useState(false);
  const [editingGuardian, setEditingGuardian] = useState<Guardian | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    relation: '爸爸',
    phone: '',
  });

  const relationOptions = ['爸爸', '妈妈', '爷爷', '奶奶', '外公', '外婆', '其他'];

  if (!child) {
    return (
      <div className="text-center py-12">
        <p className="text-warm-500">孩子不存在</p>
        <Link to="/children" className="text-primary-600 hover:underline mt-2 inline-block">
          返回孩子列表
        </Link>
      </div>
    );
  }

  const openAddModal = () => {
    setEditingGuardian(null);
    setFormData({ name: '', relation: '爸爸', phone: '' });
    setShowModal(true);
  };

  const openEditModal = (guardian: Guardian) => {
    setEditingGuardian(guardian);
    setFormData({
      name: guardian.name,
      relation: guardian.relation,
      phone: guardian.phone,
    });
    setShowModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingGuardian) {
      updateGuardian(editingGuardian.id, formData);
    } else if (id) {
      addGuardian({ ...formData, childId: id });
    }
    setShowModal(false);
  };

  const handleDelete = (guardian: Guardian) => {
    if (confirm(`确定要删除接送人 ${guardian.name} 吗？`)) {
      deleteGuardian(guardian.id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-4">
        <Link
          to="/children"
          className="p-2 text-warm-500 hover:text-warm-700 hover:bg-warm-100 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-warm-900">{child.name}</h1>
          <p className="text-warm-500">编号: {child.code} · {child.gender} · {child.age}岁</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card border border-warm-100 overflow-hidden">
        <div className="p-5 border-b border-warm-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-100 rounded-2xl flex items-center justify-center text-2xl">
              {child.avatar}
            </div>
            <div>
              <h2 className="text-lg font-semibold text-warm-900">接送人管理</h2>
              <p className="text-sm text-warm-500">共 {guardians.length} 位接送人</p>
            </div>
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            添加接送人
          </button>
        </div>

        {guardians.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">👨‍👩‍👧</div>
            <p className="text-warm-500 mb-4">还没有添加接送人</p>
            <button
              onClick={openAddModal}
              className="px-5 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors text-sm"
            >
              添加第一位接送人
            </button>
          </div>
        ) : (
          <div className="divide-y divide-warm-50">
            {guardians.map((guardian, index) => (
              <div
                key={guardian.id}
                className="flex items-center justify-between p-4 hover:bg-warm-50/50 transition-colors animate-slide-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-mint-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-mint-600" />
                  </div>
                  <div>
                    <p className="font-medium text-warm-900">{guardian.name}</p>
                    <p className="text-sm text-warm-500">{guardian.relation}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-warm-600">
                    <Phone className="w-4 h-4" />
                    <span>{guardian.phone || '未填写电话'}</span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(guardian)}
                      className="p-2 text-warm-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(guardian)}
                      className="p-2 text-warm-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up">
            <h2 className="text-xl font-bold text-warm-900 mb-6">
              {editingGuardian ? '编辑接送人' : '添加接送人'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  姓名 *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入接送人姓名"
                  className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  与孩子关系
                </label>
                <div className="flex flex-wrap gap-2">
                  {relationOptions.map((relation) => (
                    <button
                      key={relation}
                      type="button"
                      onClick={() => setFormData({ ...formData, relation })}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        formData.relation === relation
                          ? 'bg-primary-100 text-primary-700 ring-2 ring-primary-300'
                          : 'bg-warm-100 text-warm-600 hover:bg-warm-200'
                      }`}
                    >
                      {relation}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  联系电话
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="请输入联系电话"
                  className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 bg-warm-100 text-warm-700 rounded-xl font-medium hover:bg-warm-200 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                >
                  {editingGuardian ? '保存' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
