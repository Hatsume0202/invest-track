import { useState, useEffect, useRef } from 'react';
import type { AssetType, Holding } from '../../types';
import { searchMockAssets, getMockAssetByCode } from '../../data/mockAssets';

export interface HoldingFormData {
  code: string;
  name: string;
  type: AssetType;
  buyPrice: number;
  quantity: number;
  buyDate: string;
}

interface HoldingFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: HoldingFormData) => void;
  initialData?: Holding;
}

const typeOptions: { value: AssetType; label: string }[] = [
  { value: 'stock', label: '股票' },
  { value: 'fund', label: '基金' },
];

function getTodayString(): string {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function HoldingForm({
  isOpen,
  onClose,
  onSubmit,
  initialData,
}: HoldingFormProps) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<AssetType>('stock');
  const [buyPrice, setBuyPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyDate, setBuyDate] = useState(getTodayString());
  const [suggestions, setSuggestions] = useState<
    { code: string; name: string; type: AssetType }[]
  >([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const codeInputRef = useRef<HTMLInputElement>(null);

  // Reset form when opening
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setCode(initialData.code);
        setName(initialData.name);
        setType(initialData.type);
        setBuyPrice(String(initialData.buyPrice));
        setQuantity(String(initialData.quantity));
        setBuyDate(initialData.buyDate);
      } else {
        setCode('');
        setName('');
        setType('stock');
        setBuyPrice('');
        setQuantity('');
        setBuyDate(getTodayString());
      }
      setSuggestions([]);
      setShowSuggestions(false);
      setErrors({});
    }
  }, [isOpen, initialData]);

  // Search suggestions when typing code
  useEffect(() => {
    if (code.trim()) {
      const results = searchMockAssets(code.trim());
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [code]);

  const handleSelectSuggestion = (
    asset: { code: string; name: string; type: AssetType },
  ) => {
    setCode(asset.code);
    setName(asset.name);
    setType(asset.type);
    setShowSuggestions(false);
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setCode(val);
    // Auto-fill name and type if the typed code matches an exact asset
    if (val.trim()) {
      const asset = getMockAssetByCode(val.trim());
      if (asset) {
        setName(asset.name);
        setType(asset.type);
      }
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!code.trim()) newErrors.code = '请输入代码';
    if (!name.trim()) newErrors.name = '请输入名称';
    if (!type) newErrors.type = '请选择类型';
    if (!buyPrice || Number(buyPrice) <= 0) newErrors.buyPrice = '请输入有效的买入价';
    if (!quantity || Number(quantity) <= 0) newErrors.quantity = '请输入有效的数量';
    if (!buyDate) newErrors.buyDate = '请选择买入日期';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      code: code.trim(),
      name: name.trim(),
      type,
      buyPrice: Number(buyPrice),
      quantity: Number(quantity),
      buyDate,
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-md mx-4 p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {initialData ? '编辑持仓' : '添加持仓'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
          {/* Code */}
          <div className="relative">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              代码
            </label>
            <input
              ref={codeInputRef}
              type="text"
              value={code}
              onChange={handleCodeChange}
              onFocus={() =>
                suggestions.length > 0 && setShowSuggestions(true)
              }
              onBlur={() =>
                setTimeout(() => setShowSuggestions(false), 200)
              }
              placeholder="输入代码或名称搜索"
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.code ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.code && (
              <p className="mt-1 text-xs text-red-500">{errors.code}</p>
            )}
            {showSuggestions && (
              <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {suggestions.map((asset) => (
                  <button
                    key={asset.code}
                    type="button"
                    onClick={() => handleSelectSuggestion(asset)}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-blue-50 flex items-center justify-between gap-2"
                  >
                    <span className="font-medium text-gray-800">
                      {asset.code}
                    </span>
                    <span className="text-gray-600">{asset.name}</span>
                    <span className="text-xs text-gray-400 shrink-0">
                      {asset.type === 'stock' ? '股票' : '基金'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="资产名称"
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              类型
            </label>
            <div className="flex gap-4">
              {typeOptions.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="type"
                    value={opt.value}
                    checked={type === opt.value}
                    onChange={() => setType(opt.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{opt.label}</span>
                </label>
              ))}
            </div>
            {errors.type && (
              <p className="mt-1 text-xs text-red-500">{errors.type}</p>
            )}
          </div>

          {/* Buy Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              买入价
            </label>
            <input
              type="number"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              step="0.01"
              min="0"
              placeholder="0.00"
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.buyPrice ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.buyPrice && (
              <p className="mt-1 text-xs text-red-500">{errors.buyPrice}</p>
            )}
          </div>

          {/* Quantity */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              数量
            </label>
            <input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              step="1"
              min="0"
              placeholder="0"
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.quantity ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.quantity && (
              <p className="mt-1 text-xs text-red-500">{errors.quantity}</p>
            )}
          </div>

          {/* Buy Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              买入日期
            </label>
            <input
              type="date"
              value={buyDate}
              onChange={(e) => setBuyDate(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.buyDate ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.buyDate && (
              <p className="mt-1 text-xs text-red-500">{errors.buyDate}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
            >
              确认
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
