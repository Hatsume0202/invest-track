import type { MockAsset } from '../types';

export const MOCK_ASSETS: MockAsset[] = [
  { code: '600519', name: '贵州茅台', type: 'stock', basePrice: 1680 },
  { code: '00700', name: '腾讯控股', type: 'stock', basePrice: 380 },
  { code: '300750', name: '宁德时代', type: 'stock', basePrice: 210 },
  { code: '600036', name: '招商银行', type: 'stock', basePrice: 35 },
  { code: '000333', name: '美的集团', type: 'stock', basePrice: 62 },
  { code: '000858', name: '五粮液', type: 'stock', basePrice: 145 },
  { code: '601012', name: '隆基绿能', type: 'stock', basePrice: 18 },
  { code: '603259', name: '药明康德', type: 'stock', basePrice: 45 },
  { code: '002594', name: '比亚迪', type: 'stock', basePrice: 280 },
  { code: '601857', name: '中国石油', type: 'stock', basePrice: 10 },
  { code: '688981', name: '中芯国际', type: 'stock', basePrice: 58 },
  { code: '601899', name: '紫金矿业', type: 'stock', basePrice: 17 },
  { code: '600309', name: '万华化学', type: 'stock', basePrice: 85 },
  { code: '000651', name: '格力电器', type: 'stock', basePrice: 40 },
  { code: '002415', name: '海康威视', type: 'stock', basePrice: 35 },
  { code: '600887', name: '伊利股份', type: 'stock', basePrice: 28 },
  { code: '600030', name: '中信证券', type: 'stock', basePrice: 22 },
  { code: '600276', name: '恒瑞医药', type: 'stock', basePrice: 42 },
  { code: '601318', name: '中国平安', type: 'stock', basePrice: 45 },
  { code: '601398', name: '工商银行', type: 'stock', basePrice: 6 },
];

export function getMockAssetByCode(code: string): MockAsset | undefined {
  return MOCK_ASSETS.find((a) => a.code === code);
}

export function searchMockAssets(query: string): MockAsset[] {
  const q = query.toLowerCase();
  return MOCK_ASSETS.filter(
    (a) =>
      a.code.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q),
  );
}
