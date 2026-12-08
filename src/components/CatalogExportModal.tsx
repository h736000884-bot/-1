import { useEffect, useMemo, useRef, useState } from 'react';
import writeXlsxFile, { type Row } from 'write-excel-file/browser';
import * as XLSX from 'xlsx';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Loader2,
  Search,
  ShoppingCart,
  Smartphone,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { Product } from '../types';
import { formatPriceNumber } from '../utils/formatPrice';
import {
  mapSpreadsheetRowToTawfeerRow,
  parseTawfeerCatalogRows,
  TawfeerRawRow,
} from '../utils/parseCatalog';
import { matchesProductSearch } from '../utils/searchProducts';
import { isNativeApkRuntime } from '../utils/yemenOffersDirect';

export type ExportScope =
  | 'all'
  | 'suliman'
  | 'hyper'
  | 'mall'
  | 'mathaq'
  | 'tawfeer'
  | 'qeu'
  | 'taibah'
  | 'smsm'
  | 'yemenfiy'
  | 'yemenoffers'
  | 'mandrain'
  | 'azab'
  | 'filtered';

interface CatalogExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  allProducts: Product[];
  filteredProducts: Product[];
  initialScope?: ExportScope;
  onImportTawfeerProducts?: (items: Product[]) => number;
  onOpenQeuConnect?: () => void;
  onOpenTawfeerConnect?: () => void;
  onOpenSulimanConnect?: () => void;
  onOpenTaibahConnect?: () => void;
  onOpenYemenMarkets?: (
    focusStore?: 'smsm' | 'yemenfiy' | 'yemenoffers' | 'mandrain' | 'azab'
  ) => void;
}

const TABLE_PAGE_SIZE = 40;

function escapeCsvCell(value: string): string {
  const str = value.replace(/\r?\n/g, ' ').trim();
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeTsvCell(value: string): string {
  return value.replace(/[\r\n\t]+/g, ' ').trim();
}

function isSafeHttpUrl(url?: string): url is string {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

export function CatalogExportModal({
  isOpen,
  onClose,
  allProducts,
  filteredProducts,
  initialScope,
  onImportTawfeerProducts,
  onOpenQeuConnect,
  onOpenTawfeerConnect,
  onOpenSulimanConnect,
  onOpenTaibahConnect,
  onOpenYemenMarkets,
}: CatalogExportModalProps) {
  const [scope, setScope] = useState<ExportScope>(initialScope ?? 'all');
  const [onlyWithImage, setOnlyWithImage] = useState(false);
  const [onlyWithDescription, setOnlyWithDescription] = useState(false);
  const [localSearch, setLocalSearch] = useState('');
  const [page, setPage] = useState(1);
  const [copiedAction, setCopiedAction] = useState<string | null>(null);
  const [isGeneratingXlsx, setIsGeneratingXlsx] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen && initialScope) {
      setScope(initialScope);
    }
  }, [isOpen, initialScope]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    setPage(1);
  }, [scope, onlyWithImage, onlyWithDescription, localSearch]);

  const moduleCounts = useMemo(() => {
    const counts = {
      suliman: 0,
      hyper: 0,
      mall: 0,
      mathaq: 0,
      tawfeer: 0,
      qeu: 0,
      taibah: 0,
      smsm: 0,
      yemenfiy: 0,
      yemenoffers: 0,
      mandrain: 0,
      azab: 0,
    };
    for (const p of allProducts) {
      if (p.sourceSite === 'tawfeer' || p.moduleKey === 'tawfeer') {
        counts.tawfeer += 1;
      } else if (p.sourceSite === 'qeu' || p.moduleKey === 'qeu') {
        counts.qeu += 1;
      } else if (p.sourceSite === 'taibah' || p.moduleKey === 'taibah') {
        counts.taibah += 1;
      } else if (p.sourceSite === 'smsm' || p.moduleKey === 'smsm') {
        counts.smsm += 1;
      } else if (p.sourceSite === 'yemenfiy' || p.moduleKey === 'yemenfiy') {
        counts.yemenfiy += 1;
      } else if (p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers') {
        counts.yemenoffers += 1;
      } else if (p.sourceSite === 'mandrain' || p.moduleKey === 'mandrain') {
        counts.mandrain += 1;
      } else if (p.sourceSite === 'azab' || p.moduleKey === 'azab') {
        counts.azab += 1;
      } else {
        counts.suliman += 1;
        if (p.moduleKey === 'hyper') counts.hyper += 1;
        else if (p.moduleKey === 'mall') counts.mall += 1;
        else if (p.moduleKey === 'mathaq') counts.mathaq += 1;
      }
    }
    return counts;
  }, [allProducts]);

  const exportItems = useMemo(() => {
    let base: Product[];
    if (scope === 'filtered') {
      base = filteredProducts;
    } else if (scope === 'all') {
      base = allProducts;
    } else if (scope === 'suliman') {
      base = allProducts.filter(
        (p) =>
          p.sourceSite !== 'tawfeer' &&
          p.moduleKey !== 'tawfeer' &&
          p.sourceSite !== 'qeu' &&
          p.moduleKey !== 'qeu' &&
          p.sourceSite !== 'taibah' &&
          p.moduleKey !== 'taibah' &&
          p.sourceSite !== 'smsm' &&
          p.moduleKey !== 'smsm' &&
          p.sourceSite !== 'yemenfiy' &&
          p.moduleKey !== 'yemenfiy' &&
          p.sourceSite !== 'yemenoffers' &&
          p.moduleKey !== 'yemenoffers' &&
          p.sourceSite !== 'mandrain' &&
          p.moduleKey !== 'mandrain' &&
          p.sourceSite !== 'azab' &&
          p.moduleKey !== 'azab'
      );
    } else if (scope === 'tawfeer') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'tawfeer' || p.moduleKey === 'tawfeer'
      );
    } else if (scope === 'qeu') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'qeu' || p.moduleKey === 'qeu'
      );
    } else if (scope === 'taibah') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'taibah' || p.moduleKey === 'taibah'
      );
    } else if (scope === 'smsm') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'smsm' || p.moduleKey === 'smsm'
      );
    } else if (scope === 'yemenfiy') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'yemenfiy' || p.moduleKey === 'yemenfiy'
      );
    } else if (scope === 'yemenoffers') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers'
      );
    } else if (scope === 'mandrain') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'mandrain' || p.moduleKey === 'mandrain'
      );
    } else if (scope === 'azab') {
      base = allProducts.filter(
        (p) => p.sourceSite === 'azab' || p.moduleKey === 'azab'
      );
    } else {
      base = allProducts.filter((p) => p.moduleKey === scope);
    }

    return base.filter((item) => {
      if (onlyWithImage && !item.image) return false;
      if (onlyWithDescription && !item.description.trim()) return false;
      if (localSearch.trim() !== '' && !matchesProductSearch(item, localSearch)) {
        return false;
      }
      return true;
    });
  }, [
    allProducts,
    filteredProducts,
    localSearch,
    onlyWithDescription,
    onlyWithImage,
    scope,
  ]);

  const totalPages = Math.max(1, Math.ceil(exportItems.length / TABLE_PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * TABLE_PAGE_SIZE;
    return exportItems.slice(start, start + TABLE_PAGE_SIZE);
  }, [currentPage, exportItems]);

  if (!isOpen) return null;

  const markCopied = (key: string) => {
    setCopiedAction(key);
    window.setTimeout(() => {
      setCopiedAction((prev) => (prev === key ? null : prev));
    }, 2200);
  };

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(key);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      markCopied(key);
    }
  };

  const saveOrShareExportBlob = async (
    blob: Blob,
    fileName: string,
    actionKey: string,
    fallbackText?: string
  ) => {
    if (isNativeApkRuntime()) {
      try {
        const file = new File([blob], fileName, {
          type: blob.type || 'application/octet-stream',
        });
        const nav = navigator as Navigator & {
          canShare?: (data: ShareData) => boolean;
          share?: (data: ShareData) => Promise<void>;
        };
        if (typeof nav.share === 'function') {
          if (!nav.canShare || nav.canShare({ files: [file] })) {
            await nav.share({ files: [file], title: fileName });
            markCopied(actionKey);
            return;
          }
        }
      } catch {
        // Fallback below
      }

      if (fallbackText) {
        await copyText(fallbackText, actionKey);
        setImportStatus(
          `تم نسخ محتوى ${fileName} إلى الحافظة لسهولة اللصق أو المشاركة داخل التطبيق.`
        );
        return;
      }

      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.onerror = () => reject(new Error('FileReader error'));
          reader.readAsDataURL(blob);
        });
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = fileName;
        a.click();
        markCopied(actionKey);
        return;
      } catch {
        // Ignore
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    markCopied(actionKey);
  };

  const handleImportCatalogFiles = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !onImportTawfeerProducts) return;

    try {
      const collectedRows: TawfeerRawRow[] = [];
      for (const file of Array.from(files)) {
        const lowerName = file.name.toLowerCase();
        if (lowerName.endsWith('.json')) {
          const text = await file.text();
          const parsedJson = JSON.parse(text) as unknown;

          const pushJsonList = (list: unknown[], catHint?: string) => {
            for (const item of list) {
              if (!item || typeof item !== 'object') continue;
              const rec = item as Record<string, unknown>;
              const hasNativeKey =
                typeof rec.title === 'string' || typeof rec.name === 'string';
              if (hasNativeKey) {
                collectedRows.push({
                  ...(rec as TawfeerRawRow),
                  categoryName:
                    (rec.categoryName as string | undefined) ??
                    (rec.category as string | undefined) ??
                    catHint,
                });
              } else {
                const mapped = mapSpreadsheetRowToTawfeerRow(rec, catHint);
                if (mapped.title) collectedRows.push(mapped);
              }
            }
          };

          if (Array.isArray(parsedJson)) {
            pushJsonList(parsedJson);
          } else if (parsedJson && typeof parsedJson === 'object') {
            const obj = parsedJson as Record<string, unknown>;
            if (Array.isArray(obj.products)) {
              pushJsonList(obj.products);
            } else if (Array.isArray(obj.data)) {
              pushJsonList(obj.data);
            } else if (Array.isArray(obj.items)) {
              pushJsonList(obj.items);
            } else {
              for (const [key, val] of Object.entries(obj)) {
                if (Array.isArray(val)) {
                  pushJsonList(val, key);
                }
              }
            }
          }
        } else {
          const buffer = await file.arrayBuffer();
          const workbook = XLSX.read(buffer, { type: 'array' });
          for (const sheetName of workbook.SheetNames) {
            const sheet = workbook.Sheets[sheetName];
            if (!sheet) continue;
            const records = XLSX.utils.sheet_to_json<Record<string, unknown>>(
              sheet,
              { defval: '' }
            );
            for (const rec of records) {
              const mapped = mapSpreadsheetRowToTawfeerRow(rec, sheetName);
              if (mapped.title) {
                collectedRows.push(mapped);
              }
            }
          }
        }
      }

      const parsedProducts = parseTawfeerCatalogRows(
        collectedRows,
        allProducts.length + 100,
        { allowZeroPrice: true }
      );
      const addedCount = onImportTawfeerProducts(parsedProducts);
      setScope('tawfeer');
      setOnlyWithImage(false);
      setOnlyWithDescription(false);
      setLocalSearch('');
      setImportStatus(
        addedCount > 0
          ? `تم استيراد ${formatPriceNumber(addedCount)} صنف جديد من ملف Excel بنجاح إلى توفير هايبر.`
          : parsedProducts.length > 0
          ? `تمت قراءة ${formatPriceNumber(parsedProducts.length)} صنف من الملف، وجميعها موجودة مسبقاً.`
          : 'لم يتم العثور على صفوف أصناف صالحة داخل الملف. تأكد من وجود عمود اسم الصنف/المنتج.'
      );
    } catch {
      setImportStatus(
        'تعذر قراءة الملف. تأكد من اختيار ملف Excel (.xlsx / .xls) أو CSV أو JSON صالح.'
      );
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadExcelXlsx = async () => {
    if (exportItems.length === 0 || isGeneratingXlsx) return;
    setIsGeneratingXlsx(true);
    try {
      const headerRow: Row = [
        {
          value: 'الصنف',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'right',
        },
        {
          value: 'الوصف',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'right',
        },
        {
          value: 'السعر (ر.ي)',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'center',
        },
        {
          value: 'الباركود',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'center',
        },
        {
          value: 'رابط الصورة',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'left',
        },
        {
          value: 'رابط المنتج',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'left',
        },
        {
          value: 'القسم',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'right',
        },
        {
          value: 'المتجر',
          type: String,
          fontWeight: 'bold',
          backgroundColor: '#1455AC',
          textColor: '#FFFFFF',
          align: 'right',
        },
      ];

      const dataRows: Row[] = exportItems.map((p) => [
        { value: p.name, type: String, align: 'right', wrap: true },
        { value: p.description, type: String, align: 'right', wrap: true },
        { value: p.price, type: Number, align: 'center', format: '#,##0' },
        { value: p.barcode ?? '', type: String, align: 'center' },
        { value: p.image ?? '', type: String, align: 'left' },
        { value: p.sourceUrl ?? '', type: String, align: 'left' },
        {
          value: `${p.moduleName ? `${p.moduleName} - ` : ''}${p.categoryLabel}`,
          type: String,
          align: 'right',
        },
        { value: p.storeName ?? '', type: String, align: 'right' },
      ]);

      const sheetName =
        scope === 'tawfeer'
          ? 'أصناف توفير هايبر'
          : scope === 'qeu'
          ? 'أصناف تطبيق كيو'
          : scope === 'taibah'
          ? 'أصناف طيبة هايبرماركت'
          : scope === 'smsm'
          ? 'أصناف متجر سمسم'
          : scope === 'mandrain'
          ? 'أصناف سوبرماركت ماندرين'
          : scope === 'yemenfiy'
          ? 'أصناف يمنيفاي'
          : scope === 'azab'
          ? 'أصناف العزب أونلاين'
          : scope === 'yemenoffers'
          ? 'عروض الهايبرات · سوبرماركت فقط'
          : 'أصناف المتاجر';
      const filePrefix =
        scope === 'tawfeer'
          ? 'tawfeerhyper-catalog'
          : scope === 'qeu'
          ? 'qeu-catalog'
          : scope === 'taibah'
          ? 'taibah-catalog'
          : scope === 'smsm' ||
            scope === 'mandrain' ||
            scope === 'yemenfiy' ||
            scope === 'azab' ||
            scope === 'yemenoffers'
          ? `${scope}-catalog`
          : `sulimanplus-catalog-${scope}`;

      const xlsxOptions = {
        sheet: sheetName,
        rightToLeft: true,
        stickyRowsCount: 1,
        columns: [
          { width: 38 },
          { width: 52 },
          { width: 15 },
          { width: 18 },
          { width: 58 },
          { width: 52 },
          { width: 26 },
          { width: 22 },
        ],
      };

      if (isNativeApkRuntime()) {
        const blob = await writeXlsxFile(
          [headerRow, ...dataRows],
          xlsxOptions
        ).toBlob();
        await saveOrShareExportBlob(blob, `${filePrefix}.xlsx`, 'xlsx');
      } else {
        await writeXlsxFile([headerRow, ...dataRows], xlsxOptions).toFile(
          `${filePrefix}.xlsx`
        );
        markCopied('xlsx');
      }
    } finally {
      setIsGeneratingXlsx(false);
    }
  };

  const handleCopyTsv = () => {
    const header = [
      'الصنف',
      'الوصف',
      'السعر',
      'الباركود',
      'رابط الصورة',
      'رابط المنتج',
      'القسم',
      'المتجر',
    ].join('\t');
    const lines = exportItems.map((p) =>
      [
        escapeTsvCell(p.name),
        escapeTsvCell(p.description),
        String(p.price),
        escapeTsvCell(p.barcode ?? ''),
        escapeTsvCell(p.image ?? ''),
        escapeTsvCell(p.sourceUrl ?? ''),
        escapeTsvCell(`${p.moduleName ?? ''} - ${p.categoryLabel}`),
        escapeTsvCell(p.storeName ?? ''),
      ].join('\t')
    );
    copyText([header, ...lines].join('\n'), 'tsv');
  };

  const handleCopyJson = () => {
    const payload = exportItems.map((p) => ({
      name: p.name,
      description: p.description,
      price: p.price,
      barcode: p.barcode ?? '',
      imageUrl: p.image ?? '',
      productUrl: p.sourceUrl ?? '',
      module: p.moduleName ?? '',
      category: p.categoryLabel,
      store: p.storeName ?? '',
    }));
    copyText(JSON.stringify(payload, null, 2), 'json');
  };

  const handleDownloadCsv = () => {
    const header = [
      'الصنف',
      'الوصف',
      'السعر',
      'الباركود',
      'رابط الصورة',
      'رابط المنتج',
      'القسم',
      'المتجر',
    ]
      .map(escapeCsvCell)
      .join(',');
    const lines = exportItems.map((p) =>
      [
        p.name,
        p.description,
        String(p.price),
        p.barcode ?? '',
        p.image ?? '',
        p.sourceUrl ?? '',
        `${p.moduleName ?? ''} - ${p.categoryLabel}`,
        p.storeName ?? '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const bom = '\uFEFF';
    const csvContent = bom + [header, ...lines].join('\n');
    const blob = new Blob([csvContent], {
      type: 'text/csv;charset=utf-8;',
    });
    const fileName =
      scope === 'tawfeer'
        ? 'tawfeerhyper-items.csv'
        : scope === 'qeu'
        ? 'qeu-items.csv'
        : scope === 'taibah'
        ? 'taibah-items.csv'
        : scope === 'smsm' ||
          scope === 'mandrain' ||
          scope === 'yemenfiy' ||
          scope === 'azab' ||
          scope === 'yemenoffers'
        ? `${scope}-items.csv`
        : `sulimanplus-items-${scope}.csv`;
    void saveOrShareExportBlob(blob, fileName, 'csv', csvContent);
  };

  const handleDownloadJson = () => {
    const payload = exportItems.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice,
      barcode: p.barcode ?? '',
      imageUrl: p.image ?? '',
      productUrl: p.sourceUrl ?? '',
      module: p.moduleName ?? '',
      category: p.categoryLabel,
      store: p.storeName ?? '',
    }));
    const jsonContent = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonContent], {
      type: 'application/json;charset=utf-8;',
    });
    const fileName =
      scope === 'tawfeer'
        ? 'tawfeerhyper-items.json'
        : scope === 'qeu'
        ? 'qeu-items.json'
        : scope === 'taibah'
        ? 'taibah-items.json'
        : scope === 'smsm' ||
          scope === 'mandrain' ||
          scope === 'yemenfiy' ||
          scope === 'azab' ||
          scope === 'yemenoffers'
        ? `${scope}-items.json`
        : `sulimanplus-items-${scope}.json`;
    void saveOrShareExportBlob(blob, fileName, 'json', jsonContent);
  };

  const scopeButtons: {
    id: ExportScope;
    label: string;
    count: number;
    icon?: 'suliman' | 'tawfeer' | 'qeu' | 'taibah' | 'yemen';
  }[] = [
    { id: 'all', label: 'كل الأصناف', count: allProducts.length },
    {
      id: 'suliman',
      label: 'سليمان بلس',
      count: moduleCounts.suliman,
      icon: 'suliman',
    },
    {
      id: 'tawfeer',
      label: 'توفير هايبر · tawfeerhyper.com',
      count: moduleCounts.tawfeer,
      icon: 'tawfeer',
    },
    {
      id: 'qeu',
      label: 'كيو · qeu.app',
      count: moduleCounts.qeu,
      icon: 'qeu',
    },
    {
      id: 'taibah',
      label: 'طيبة · taibah-hm.com',
      count: moduleCounts.taibah,
      icon: 'taibah',
    },
    {
      id: 'smsm',
      label: 'سمسم · smsm.market',
      count: moduleCounts.smsm,
      icon: 'yemen',
    },
    {
      id: 'mandrain',
      label: 'ماندرين · mandrain.com',
      count: moduleCounts.mandrain,
      icon: 'yemen',
    },
    {
      id: 'yemenfiy',
      label: 'يمنيفاي · yemenfiy.com',
      count: moduleCounts.yemenfiy,
      icon: 'yemen',
    },
    {
      id: 'azab',
      label: 'العزب · azab-online.com',
      count: moduleCounts.azab,
      icon: 'yemen',
    },
    {
      id: 'yemenoffers',
      label: 'عروض الهايبرات · سوبرماركت فقط',
      count: moduleCounts.yemenoffers,
      icon: 'yemen',
    },
    { id: 'hyper', label: 'هايبر', count: moduleCounts.hyper },
    { id: 'mall', label: 'مول', count: moduleCounts.mall },
    { id: 'mathaq', label: 'مذاق', count: moduleCounts.mathaq },
    { id: 'filtered', label: 'النتائج الحالية', count: filteredProducts.length },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="export-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate"
            >
              {scope === 'tawfeer'
                ? 'تنزيل ونسخ أصناف توفير هايبر · tawfeerhyper.com (Excel)'
                : scope === 'qeu'
                ? 'تنزيل ونسخ أصناف تطبيق كيو · qeu.app (Excel)'
                : scope === 'taibah'
                ? 'تنزيل ونسخ أصناف طيبة هايبرماركت · taibah-hm.com (Excel)'
                : 'تنزيل ونسخ أصناف المتاجر (Excel)'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              الأعمدة: الصنف · الوصف · السعر (ر.ي) · الباركود · رابط الصورة · رابط المنتج — الإجمالي المحدد:{' '}
              <strong className="text-slate-900 dark:text-white">
                {formatPriceNumber(exportItems.length)}
              </strong>{' '}
              صنف
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة التصدير"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-white/15 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scope & Excel / Export Toolbar */}
        <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#0F1520] border-b border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {scopeButtons.map((btn) => {
                const active = scope === btn.id;
                const isTawfeer = btn.icon === 'tawfeer';
                const isQeu = btn.icon === 'qeu';
                const isTaibah = btn.icon === 'taibah';
                const isYemen = btn.icon === 'yemen';
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setScope(btn.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? isTawfeer
                          ? 'bg-emerald-600 text-white'
                          : isQeu
                          ? 'bg-violet-600 text-white'
                          : isTaibah
                          ? 'bg-amber-600 text-white'
                          : isYemen
                          ? 'bg-cyan-600 text-white'
                          : 'bg-[var(--brand)] text-white'
                        : isTawfeer
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 hover:border-emerald-400'
                        : isQeu
                        ? 'bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 text-violet-800 dark:text-violet-200 hover:border-violet-400'
                        : isTaibah
                        ? 'bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200 hover:border-amber-400'
                        : isYemen
                        ? 'bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-cyan-800 dark:text-cyan-200 hover:border-cyan-400'
                        : 'bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                    }`}
                  >
                    {btn.icon === 'tawfeer' && (
                      <ShoppingCart className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {btn.icon === 'qeu' && (
                      <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {(btn.icon === 'suliman' ||
                      btn.icon === 'taibah' ||
                      btn.icon === 'yemen') && (
                      <Store className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {btn.label} ({formatPriceNumber(btn.count)})
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadExcelXlsx}
                disabled={exportItems.length === 0 || isGeneratingXlsx}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                {isGeneratingXlsx ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : copiedAction === 'xlsx' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {isGeneratingXlsx
                    ? 'جاري تجهيز Excel...'
                    : copiedAction === 'xlsx'
                    ? 'تم تنزيل ملف Excel'
                    : 'تنزيل ملف إكسل (.xlsx)'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleDownloadCsv}
                disabled={exportItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 hover:border-[var(--brand)] disabled:opacity-40 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تنزيل CSV</span>
              </button>

              <button
                type="button"
                onClick={handleCopyTsv}
                disabled={exportItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 hover:border-[var(--brand)] disabled:opacity-40 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedAction === 'tsv' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedAction === 'tsv' ? 'تم النسخ لـ Excel' : 'نسخ للصق في Excel'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyJson}
                disabled={exportItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 hover:border-[var(--brand)] disabled:opacity-40 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedAction === 'json' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{copiedAction === 'json' ? 'تم نسخ JSON' : 'نسخ JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                disabled={exportItems.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/15 hover:border-[var(--brand)] disabled:opacity-40 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                <span>تنزيل JSON</span>
              </button>

              {onImportTawfeerProducts && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                    multiple
                    onChange={handleImportCatalogFiles}
                    className="hidden"
                  />
                  <input
                    ref={jsonInputRef}
                    type="file"
                    accept=".json,application/json"
                    multiple
                    onChange={handleImportCatalogFiles}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>رفع ملف Excel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => jsonInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                  >
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>رفع ملف JSON</span>
                  </button>
                </>
              )}

              {onOpenSulimanConnect && (
                <button
                  type="button"
                  onClick={onOpenSulimanConnect}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بوابة سليمان بلس</span>
                </button>
              )}

              {onOpenTawfeerConnect && (
                <button
                  type="button"
                  onClick={onOpenTawfeerConnect}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بوابة تطبيق التوفير</span>
                </button>
              )}

              {onOpenQeuConnect && (
                <button
                  type="button"
                  onClick={onOpenQeuConnect}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ربط وسحب كيو (qeu.app)</span>
                </button>
              )}

              {onOpenTaibahConnect && (
                <button
                  type="button"
                  onClick={onOpenTaibahConnect}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بوابة طيبة (taibah-hm.com)</span>
                </button>
              )}

              {onOpenYemenMarkets && (
                <button
                  type="button"
                  onClick={() => onOpenYemenMarkets()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
                >
                  <Store className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>+5 هايبرات ومتاجر اليمن</span>
                </button>
              )}
            </div>
          </div>

          {scope === 'suliman' && onOpenSulimanConnect && (
            <div className="px-3 py-2 rounded-xl bg-blue-50/80 dark:bg-blue-500/10 border border-blue-200/80 dark:border-blue-500/20 text-[11px] text-blue-900 dark:text-blue-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                المحمّل حالياً في سليمان بلس: {formatPriceNumber(moduleCounts.suliman)} صنف. يمكنك سحب أحدث الأصناف والأسعار مباشرة من خادم sulimanplus.com الآن.
              </span>
              <button
                type="button"
                onClick={onOpenSulimanConnect}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-bold cursor-pointer shrink-0"
              >
                <Store className="w-3 h-3" aria-hidden="true" />
                <span>تحديث مباشر من سليمان بلس</span>
              </button>
            </div>
          )}

          {(scope === 'tawfeer' || importStatus) && (
            <div className="px-3 py-2 rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/20 text-[11px] text-emerald-900 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                {importStatus ??
                  `المحمّل حالياً في توفير هايبر: ${formatPriceNumber(
                    moduleCounts.tawfeer
                  )} صنف من صفحات (1–64) المحفوظة. لجلب أو استيراد بقية الـ 24,000 صنف من تطبيق التوفير هايبر افتح البوابة أو ارفع ملفات Excel/JSON.`}
              </span>
              {onOpenTawfeerConnect && (
                <button
                  type="button"
                  onClick={onOpenTawfeerConnect}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer shrink-0"
                >
                  <Smartphone className="w-3 h-3" aria-hidden="true" />
                  <span>فتح بوابة تطبيق التوفير</span>
                </button>
              )}
            </div>
          )}

          {scope === 'qeu' && (
            <div className="px-3 py-2 rounded-xl bg-violet-50/90 dark:bg-violet-500/10 border border-violet-200/80 dark:border-violet-500/25 text-[11px] text-violet-900 dark:text-violet-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                {moduleCounts.qeu === 0
                  ? 'لجلب أصناف تطبيق كيو (qeu.app) مع الوصف والسعر ورابط الصورة، اضغط على زر «ربط وسحب كيو» وسجّل الدخول أو الصق رمز الجلسة.'
                  : `تم استيراد ${formatPriceNumber(
                      moduleCounts.qeu
                    )} صنف من تطبيق كيو (qeu.app) وجاهزة للتنزيل بصيغة Excel أو CSV أو JSON.`}
              </span>
              {onOpenQeuConnect && (
                <button
                  type="button"
                  onClick={onOpenQeuConnect}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-bold cursor-pointer shrink-0"
                >
                  <Smartphone className="w-3 h-3" aria-hidden="true" />
                  <span>{moduleCounts.qeu === 0 ? 'اتصال بحساب كيو الآن' : 'تحديث / إضافة من كيو'}</span>
                </button>
              )}
            </div>
          )}

          {scope === 'taibah' && (
            <div className="px-3 py-2 rounded-xl bg-amber-50/90 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 text-[11px] text-amber-950 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                {moduleCounts.taibah === 0
                  ? 'لسحب أصناف طيبة هايبرماركت (taibah-hm.com) مع الأسعار والأقسام وروابط الصور مباشرة، اضغط على زر «بوابة طيبة».'
                  : `تم استيراد ${formatPriceNumber(
                      moduleCounts.taibah
                    )} صنف مباشر من طيبة هايبرماركت (taibah-hm.com) وجاهزة للتصدير بصيغة Excel أو CSV أو JSON.`}
              </span>
              {onOpenTaibahConnect && (
                <button
                  type="button"
                  onClick={onOpenTaibahConnect}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer shrink-0"
                >
                  <Store className="w-3 h-3" aria-hidden="true" />
                  <span>
                    {moduleCounts.taibah === 0
                      ? 'سحب أصناف طيبة الآن'
                      : 'تحديث من طيبة هايبرماركت'}
                  </span>
                </button>
              )}
            </div>
          )}

          {(scope === 'smsm' ||
            scope === 'mandrain' ||
            scope === 'yemenfiy' ||
            scope === 'azab' ||
            scope === 'yemenoffers') && (
            <div className="px-3 py-2 rounded-xl bg-cyan-50/90 dark:bg-cyan-500/10 border border-cyan-200/80 dark:border-cyan-500/25 text-[11px] text-cyan-950 dark:text-cyan-200 flex flex-wrap items-center justify-between gap-2">
              <span>
                {exportItems.length === 0
                  ? 'لم يتم سحب أصناف هذا المتجر بعد. اضغط على الزر لسحب الأصناف مباشرة وتجهيزها للتصدير.'
                  : `تم استيراد ${formatPriceNumber(
                      exportItems.length
                    )} صنف مباشر من هذا المتجر وجاهزة للتصدير إلى Excel أو CSV أو JSON.`}
              </span>
              {onOpenYemenMarkets && (
                <button
                  type="button"
                  onClick={() => onOpenYemenMarkets(scope)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white font-bold cursor-pointer shrink-0"
                >
                  <Store className="w-3 h-3" aria-hidden="true" />
                  <span>سحب / تحديث المتجر الآن</span>
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search
                className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="فلترة داخل الجدول بالاسم، الوصف، أو المتجر..."
                className="w-full h-9 pr-9 pl-3 bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[var(--brand)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyWithImage}
                  onChange={(e) => setOnlyWithImage(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--brand)]"
                />
                <span>الأصناف التي تحتوي على رابط صورة فقط</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyWithDescription}
                  onChange={(e) => setOnlyWithDescription(e.target.checked)}
                  className="w-4 h-4 rounded accent-[var(--brand)]"
                />
                <span>التي تحتوي على وصف</span>
              </label>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex-1 overflow-auto">
          {allProducts.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400 flex flex-col items-center gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--brand)]" />
              <span>جاري تحميل أصناف سليمان بلس...</span>
            </div>
          ) : pageRows.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500 dark:text-slate-400">
              لا توجد أصناف مطابقة لمعايير الفلترة الحالية.
            </div>
          ) : (
            <table className="w-full text-right border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-[#161F2E] text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="py-2.5 px-3 font-bold w-14">الصورة</th>
                  <th className="py-2.5 px-3 font-bold min-w-[180px]">الصنف</th>
                  <th className="py-2.5 px-3 font-bold min-w-[220px]">الوصف</th>
                  <th className="py-2.5 px-3 font-bold whitespace-nowrap w-28">
                    السعر
                  </th>
                  <th className="py-2.5 px-3 font-bold whitespace-nowrap w-32">
                    الباركود
                  </th>
                  <th className="py-2.5 px-3 font-bold min-w-[240px]">
                    رابط الصورة
                  </th>
                  <th className="py-2.5 px-3 font-bold min-w-[240px]">
                    رابط المنتج
                  </th>
                  <th className="py-2.5 px-3 font-bold w-24 text-center">
                    نسخ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {pageRows.map((item) => {
                  const rowKey = `row-${item.id}`;
                  const urlKey = `url-${item.id}`;
                  const productUrlKey = `purl-${item.id}`;
                  const rowPayload = `${item.name}\t${item.description}\t${item.price}\t${
                    item.barcode ?? ''
                  }\t${item.image ?? ''}\t${item.sourceUrl ?? ''}`;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] align-top"
                    >
                      <td className="py-2.5 px-3">
                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 dark:border-white/10 overflow-hidden flex items-center justify-center shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="w-full h-full object-contain"
                            />
                          ) : (
                            <ImageIcon
                              className="w-4 h-4 text-slate-300"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <p className="font-semibold text-slate-900 dark:text-white leading-snug">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {item.moduleName} · {item.categoryLabel}
                          {item.storeName ? ` · ${item.storeName}` : ''}
                        </p>
                      </td>

                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs">
                        <p className="line-clamp-2">{item.description}</p>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                          {formatPriceNumber(item.price)} ر.ي
                        </span>
                        {item.originalPrice && (
                          <span className="block text-[10px] text-slate-400 line-through tabular-nums">
                            {formatPriceNumber(item.originalPrice)} ر.ي
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap" dir="ltr">
                        <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300 tabular-nums select-all">
                          {item.barcode ?? '—'}
                        </span>
                      </td>

                      <td className="py-2.5 px-3" dir="ltr">
                        {isSafeHttpUrl(item.image) ? (
                          <div className="flex items-center gap-1.5">
                            <a
                              href={item.image}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-[11px] text-[var(--brand-ink)] hover:underline truncate max-w-[210px]"
                              title={item.image}
                            >
                              {item.image}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyText(item.image!, urlKey)}
                              aria-label={`نسخ رابط صورة ${item.name}`}
                              className="p-1 rounded-md border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
                            >
                              {copiedAction === urlKey ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                            <a
                              href={item.image}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="فتح الصورة"
                              className="p-1 rounded-md border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            بدون رابط صورة
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3" dir="ltr">
                        {isSafeHttpUrl(item.sourceUrl) ? (
                          <div className="flex items-center gap-1.5">
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-[11px] text-[var(--brand-ink)] hover:underline truncate max-w-[210px]"
                              title={item.sourceUrl}
                            >
                              {item.sourceUrl}
                            </a>
                            <button
                              type="button"
                              onClick={() => copyText(item.sourceUrl!, productUrlKey)}
                              aria-label={`نسخ رابط منتج ${item.name}`}
                              className="p-1 rounded-md border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
                            >
                              {copiedAction === productUrlKey ? (
                                <Check className="w-3 h-3 text-emerald-600" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                            <a
                              href={item.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="فتح صفحة المنتج"
                              className="p-1 rounded-md border border-slate-200 dark:border-white/15 text-slate-500 hover:text-slate-900 dark:hover:text-white shrink-0"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            بدون رابط منتج
                          </span>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => copyText(rowPayload, rowKey)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F4F6F9] dark:bg-[#0F1520] hover:bg-[var(--brand)] hover:text-white border border-slate-200 dark:border-white/10 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {copiedAction === rowKey ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>تم</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>نسخ</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer Pagination */}
        <div className="px-5 py-3 border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            صفحة {currentPage} من {totalPages} (إجمالي{' '}
            {formatPriceNumber(exportItems.length)} صنف)
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
