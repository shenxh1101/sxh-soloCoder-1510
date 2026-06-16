import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Users, ChevronRight } from 'lucide-react';
import { useChildrenStore } from '../store/childrenStore';
import { Child } from '../types';

export function Children() {
  const children = useChildrenStore((state) => state.children);
  const guardians = useChildrenStore((state) => state.guardians);
  const deleteChild = useChildrenStore((state) => state.deleteChild);
  const addChild = useChildrenStore((state) => state.addChild);
  const updateChild = useChildrenStore((state) => state.updateChild);
  const isCodeAvailable = useChildrenStore((state) => state.isCodeAvailable);

  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    age: 3,
    gender: '男' as '男' | '女',
    avatar: '😊',
    healthNotes: '',
    allergies: '',
    medicationInfo: '',
    emergencyNotes: '',
  });
  const [codeError, setCodeError] = useState('');

  const avatarOptions = ['😊', '🥰', '😎', '🤗', '😋', '🥳', '👶', '🧒', '👧', '🐻', '🐰', '🐱', '🐶', '🦊', '🐼'];

  const filteredChildren = children.filter(
    (c) =>
      c.name.includes(searchQuery) ||
      c.code.includes(searchQuery)
  );

  const getGuardianCount = (childId: string) => {
    return guardians.filter((g) => g.childId === childId).length;
  };

  const openAddModal = () => {
    setEditingChild(null);
    setFormData({
      name: '',
      code: '',
      age: 3,
      gender: '男',
      avatar: '😊',
      healthNotes: '',
      allergies: '',
      medicationInfo: '',
      emergencyNotes: '',
    });
    setCodeError('');
    setShowModal(true);
  };

  const openEditModal = (child: Child) => {
    setEditingChild(child);
    setFormData({
      name: child.name,
      code: child.code,
      age: child.age,
      gender: child.gender,
      avatar: child.avatar,
      healthNotes: child.healthNotes || '',
      allergies: child.allergies || '',
      medicationInfo: child.medicationInfo || '',
      emergencyNotes: child.emergencyNotes || '',
    });
    setCodeError('');
    setShowModal(true);
  };

  const handleCodeChange = (value: string) => {
    setFormData({ ...formData, code: value });
    if (!value.trim()) {
      setCodeError('');
      return;
    }
    const available = editingChild
      ? isCodeAvailable(value, editingChild.id)
      : isCodeAvailable(value);
    if (!available) {
      setCodeError('该编号已被占用，请使用其他编号');
    } else {
      setCodeError('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) return;
    if (codeError) return;

    let success: boolean;
    if (editingChild) {
      success = updateChild(editingChild.id, formData);
    } else {
      success = addChild(formData);
    }
    
    if (success) {
      setShowModal(false);
    } else {
      setCodeError('该编号已被占用，请使用其他编号');
    }
  };

  const handleDelete = (child: Child) => {
    if (confirm(`确定要删除 ${child.name} 吗？相关的接送人信息也会被删除。`)) {
      deleteChild(child.id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-warm-900">孩子管理</h1>
          <p className="text-warm-500 mt-1">共 {children.length} 位小朋友</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-soft hover:shadow-soft-hover"
        >
          <Plus className="w-5 h-5" />
          添加孩子
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-warm-400" />
          <input
            type="text"
            placeholder="搜索姓名或编号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-white border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
          />
        </div>
      </div>

      {filteredChildren.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-card border border-warm-100">
          <div className="text-5xl mb-4">👶</div>
          <p className="text-warm-500 mb-4">
            {searchQuery ? '没有找到匹配的孩子' : '还没有添加孩子'}
          </p>
          {!searchQuery && (
            <button
              onClick={openAddModal}
              className="px-6 py-2 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
            >
              添加第一个孩子
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filteredChildren.map((child, index) => (
            <div
              key={child.id}
              className="bg-white rounded-2xl p-5 shadow-card border border-warm-100 hover:shadow-soft-hover transition-all duration-300 group animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center text-3xl">
                    {child.avatar}
                  </div>
                  <div>
                    <h3 className="font-semibold text-warm-900 text-lg">{child.name}</h3>
                    <p className="text-sm text-warm-500">编号: {child.code}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEditModal(child)}
                    className="p-2 text-warm-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(child)}
                    className="p-2 text-warm-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-warm-100 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-warm-500">
                  <Users className="w-4 h-4" />
                  <span>{getGuardianCount(child.id)} 位接送人</span>
                </div>
                <span className="px-2.5 py-1 bg-warm-100 text-warm-600 rounded-lg text-sm">
                  {child.gender} · {child.age}岁
                </span>
              </div>

              <Link
                to={`/children/${child.id}`}
                className="mt-4 w-full flex items-center justify-center gap-1 py-2.5 bg-warm-50 text-warm-600 rounded-xl font-medium hover:bg-primary-50 hover:text-primary-600 transition-colors group"
              >
                管理接送人
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl animate-slide-up">
            <h2 className="text-xl font-bold text-warm-900 mb-6">
              {editingChild ? '编辑孩子信息' : '添加孩子'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  选择头像
                </label>
                <div className="flex flex-wrap gap-2">
                  {avatarOptions.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setFormData({ ...formData, avatar: emoji })}
                      className={`w-10 h-10 text-xl rounded-xl transition-all ${
                        formData.avatar === emoji
                          ? 'bg-primary-100 ring-2 ring-primary-400 scale-110'
                          : 'bg-warm-100 hover:bg-warm-200'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  姓名 *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="请输入孩子姓名"
                  className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-warm-700 mb-2">
                  编号 *
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder="请输入孩子编号（家长查询用）"
                  className={`w-full px-4 py-2.5 border rounded-xl focus:outline-none focus:ring-2 transition-all ${
                    codeError
                      ? 'border-red-300 focus:ring-red-300 focus:border-red-400 bg-red-50'
                      : 'border-warm-200 focus:ring-primary-300 focus:border-primary-400'
                  }`}
                  required
                />
                {codeError && (
                  <p className="text-red-500 text-sm mt-1.5 flex items-center gap-1">
                    <span>⚠️</span>
                    {codeError}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-warm-700 mb-2">
                    年龄
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-warm-700 mb-2">
                    性别
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as '男' | '女' })}
                    className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all"
                  >
                    <option value="男">男</option>
                    <option value="女">女</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-warm-100">
                <h3 className="text-sm font-semibold text-warm-700 mb-4 flex items-center gap-2">
                  <span>🏥</span>
                  健康信息
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-warm-700 mb-2">
                      健康状况
                    </label>
                    <textarea
                      value={formData.healthNotes}
                      onChange={(e) => setFormData({ ...formData, healthNotes: e.target.value })}
                      placeholder="例如：先天性心脏病、哮喘等"
                      rows={2}
                      className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all resize-none text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-warm-700 mb-2">
                      过敏源
                    </label>
                    <input
                      type="text"
                      value={formData.allergies}
                      onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                      placeholder="例如：花生、牛奶、鸡蛋等"
                      className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-warm-700 mb-2">
                      常用药物
                    </label>
                    <input
                      type="text"
                      value={formData.medicationInfo}
                      onChange={(e) => setFormData({ ...formData, medicationInfo: e.target.value })}
                      placeholder="例如：退烧药、雾化药等"
                      className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-warm-700 mb-2">
                      紧急注意事项
                    </label>
                    <textarea
                      value={formData.emergencyNotes}
                      onChange={(e) => setFormData({ ...formData, emergencyNotes: e.target.value })}
                      placeholder="例如：晕倒时如何处理、不能做什么运动等"
                      rows={2}
                      className="w-full px-4 py-2.5 border border-warm-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-400 transition-all resize-none text-sm"
                    />
                  </div>
                </div>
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
                  {editingChild ? '保存' : '添加'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
