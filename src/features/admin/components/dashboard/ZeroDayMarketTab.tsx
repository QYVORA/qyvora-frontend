import React, { useState, useRef } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { IconSearch } from '@/shared/components/icons';
import { CPProduct } from '../../types/admin.types';
import { INPUT_CLS } from '../../types/admin.types';
import type { SectionStatus } from '../../pages/AdminDashboardPage';
import { AuthImage, ErrorState } from '@/shared/components/ui';
import CpLogo from '@/shared/components/CpLogo';
import { DataTable } from '@/shared/components/dashboard';
import type { Column } from '@/shared/components/dashboard';

interface ProductFormInput {
  id: string;
  title: string;
  description: string;
  cpPrice: number;
  type: string;
  sortOrder: number;
  isActive: boolean;
  isFree: boolean;
}

interface ZeroDayMarketTabProps {
  products: CPProduct[];
  status?: SectionStatus;
  onRetry?: () => void;
  saveProduct: (product: ProductFormInput, coverFile: File | null, productFile: File | null) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
}

const ZeroDayMarketTab: React.FC<ZeroDayMarketTabProps> = ({
  products, status = 'loaded', onRetry, saveProduct, deleteProduct,
}) => {
  const [productForm, setProductForm] = useState<ProductFormInput>({ id: '', title: '', description: '', cpPrice: 0, type: 'book', sortOrder: 0, isActive: true, isFree: false });
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [productFile, setProductFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const productFormRef = useRef<HTMLDivElement>(null);

  const resetProductForm = () => {
    setProductForm({ id: '', title: '', description: '', cpPrice: 0, type: 'book', sortOrder: 0, isActive: true, isFree: false });
    setCoverFile(null); setProductFile(null);
  };

  const editProduct = (item: CPProduct) => {
    setProductForm({ id: item._id, title: item.title || '', description: item.description || '', cpPrice: Number(item.cpPrice || 0), type: item.type || 'book', sortOrder: Number(item.sortOrder || 0), isActive: item.isActive !== false, isFree: item.isFree === true });
    setCoverFile(null); setProductFile(null);
    setTimeout(() => { productFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
  };

  const handleSave = async () => {
    setSaving(true);
    try { await saveProduct(productForm, coverFile, productFile); resetProductForm(); }
    finally { setSaving(false); }
  };

  const columns: Column<CPProduct>[] = [
    {
      key: 'title',
      header: "Asset",
      sortable: true,
      render: (item) => (
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl overflow-hidden border border-border-subtle shrink-0">
            <AuthImage src={item.coverUrl} alt={item.title} width={56} height={56} className="w-full h-full object-cover" loading="lazy" />
          </div>
          <div className="min-w-0">
            <div className="font-black text-base text-text-primary group-hover:text-accent transition-colors">{item.title}</div>
            <div className="text-xs text-text-muted/40 font-mono mt-0.5 uppercase tracking-widest">ID: {String(item._id).slice(-8)}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'cpPrice',
      header: "Valuation",
      sortable: true,
      render: (item) => (
        item.isFree
          ? <span className="text-xs font-black text-accent bg-accent/10 px-2.5 py-1 rounded-lg uppercase tracking-widest border border-accent/20">{"Free Access"}</span>
          : <div className="flex items-center gap-2 font-mono font-bold text-text-primary"><CpLogo className="w-4 h-4" />{Number(item.cpPrice || 0).toLocaleString()}</div>
      ),
    },
    {
      key: 'type',
      header: "Classification (Type)",
      render: (item) => (
        <span className="px-2.5 py-1 rounded-lg bg-accent-dim text-xs font-black uppercase tracking-widest text-accent whitespace-nowrap border border-accent/10">{item.type}</span>
      ),
    },
    {
      key: 'isActive',
      header: "Status",
      render: (item) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-widest border ${item.isActive ? 'bg-accent/10 text-accent border-accent/20' : 'bg-danger/10 text-danger border-danger/20'}`}>
          {item.isActive ? "Operational" : "Offline"}
        </span>
      ),
    },
    {
      key: 'actions',
      header: "Actions",
      className: 'text-right',
      headerClassName: 'text-right',
      render: (item) => (
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={() => editProduct(item)}
            aria-label={"Modify"}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-surface-raised text-text-muted hover:text-accent transition-[color,transform] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] active:scale-90"
          >
            <IconSearch size={18} />
          </button>
          <button
            onClick={() => void deleteProduct(item._id)}
            aria-label={"Terminate"}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-danger/5 text-danger/60 hover:bg-danger/10 hover:text-danger transition-[background-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-smooth)] active:scale-90"
          >
            <Trash2 className="w-4.5 h-4.5" />
          </button>
        </div>
      ),
    },
  ];

  const mobileCard = (item: CPProduct) => (
    <div className="bg-surface border border-border-subtle rounded-2xl p-5 space-y-4">
      <div className="flex items-start gap-4">
        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-border-subtle"><AuthImage src={item.coverUrl} alt={item.title} width={80} height={80} className="w-full h-full object-cover" loading="lazy" /></div>
        <div className="min-w-0 flex-1">
          <div className="font-black text-base text-text-primary leading-tight">{item.title}</div>
          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded-lg bg-accent-dim text-xs font-black uppercase tracking-widest text-accent border border-accent/10">{item.type}</span>
            <span className="text-xs font-mono font-bold text-text-secondary inline-flex items-center gap-1">{item.isFree ? <span className="text-accent">{"Free Access"}</span> : <>{item.cpPrice} <CpLogo className="w-3 h-3" /></>}</span>
            <span className={`px-2 py-0.5 rounded-lg text-xs font-black uppercase tracking-widest border ${item.isActive ? 'bg-accent/10 text-accent border-accent/20' : 'bg-danger/10 text-danger border-danger/20'}`}>{item.isActive ? "Active" : "Offline"}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button onClick={() => editProduct(item)} className="btn-secondary py-3 active:scale-95">{"Modify"}</button>
        <button onClick={() => void deleteProduct(item._id)} className="py-3 rounded-xl border border-danger/20 text-danger/60 hover:bg-danger/10 hover:text-danger text-xs font-black uppercase tracking-widest active:scale-95 transition-[background-color,color,transform] duration-[var(--dur-fast)] ease-[var(--ease-smooth)]">{"Terminate"}</button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {status === 'error' && (
        <ErrorState message={"Market inventory could not be loaded."} title={"Data currently unavailable"} />
      )}

      <div ref={productFormRef} className={`rounded-2xl p-6 md:p-8 space-y-6 transition-[background-color] duration-[var(--dur-base)] ease-[var(--ease-smooth)] border border-border-subtle ${productForm.id ? 'bg-accent/5' : 'bg-surface'}`}>
        <div className="flex items-center justify-between pb-4">
          <div className={`text-xs font-black uppercase tracking-[0.12em] flex items-center gap-2 ${productForm.id ? 'text-accent' : 'text-text-muted'}`}>{productForm.id ? <><RefreshCw className="w-4 h-4 animate-spin-slow" /> {"Editing Asset"}: {productForm.title}</> : "Initialize New Asset"}</div>
          {productForm.id && <button onClick={resetProductForm} className="text-xs font-black text-text-muted hover:text-accent uppercase tracking-[0.1em] transition-colors border border-border-subtle px-3 py-1 rounded-lg">{"✕ Abort Protocol"}</button>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Asset Title *"} *</span><input value={productForm.title} onChange={e => setProductForm(p => ({ ...p, title: e.target.value }))} placeholder={"Enter asset title"} className={INPUT_CLS} /></label>
            <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Asset Intelligence (Description)"}</span><textarea value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} placeholder={"Enter asset description"} rows={4} className={`${INPUT_CLS} resize-none`} /></label>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"CP Valuation"} {productForm.isFree && <span className="text-accent">({"Zero Cost"})</span>}</span><div className="relative"><input type="number" min={0} value={productForm.isFree ? 0 : productForm.cpPrice} onChange={e => setProductForm(p => ({ ...p, cpPrice: Number(e.target.value || 0) }))} disabled={productForm.isFree} className={`${INPUT_CLS} pr-10 disabled:opacity-50`} /><CpLogo className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" /></div></label>
              <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Sequence Order"}</span><input type="number" min={0} value={productForm.sortOrder} onChange={e => setProductForm(p => ({ ...p, sortOrder: Number(e.target.value || 0) }))} placeholder="0" className={INPUT_CLS} /></label>
            </div>
            <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Classification (Type)"}</span><input value={productForm.type} onChange={e => setProductForm(p => ({ ...p, type: e.target.value }))} placeholder={"Select classification"} className={INPUT_CLS} /></label>
            <div className="flex flex-wrap gap-6 pt-2">
              <label className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-text-secondary cursor-pointer group"><input type="checkbox" checked={productForm.isActive} onChange={e => setProductForm(p => ({ ...p, isActive: e.target.checked }))} className="accent-accent w-4.5 h-4.5" /><span className="group-hover:text-accent transition-colors">{"Deployment Active"}</span></label>
              <label className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-text-secondary cursor-pointer group"><input type="checkbox" checked={productForm.isFree} onChange={e => setProductForm(p => ({ ...p, isFree: e.target.checked, cpPrice: e.target.checked ? 0 : p.cpPrice }))} className="accent-accent w-4.5 h-4.5" /><span className="group-hover:text-accent transition-colors">{"Public Domain (Free)"}</span></label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
          <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Visual Identification (Cover Image)"}</span><input type="file" accept="image/*" onChange={e => setCoverFile(e.target.files?.[0] || null)} className="block w-full text-xs text-text-muted file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:bg-accent/10 file:text-xs file:font-black file:uppercase file:tracking-widest file:text-accent file:cursor-pointer hover:file:bg-accent/20 file:transition-colors" /></label>
          <label className="block space-y-2"><span className="text-xs font-black uppercase text-text-muted/60 tracking-[0.2em]">{"Data Core (Product PDF) *"} *</span><input type="file" accept="application/pdf" onChange={e => setProductFile(e.target.files?.[0] || null)} className="block w-full text-xs text-text-muted file:mr-4 file:py-2.5 file:px-5 file:rounded-xl file:border-0 file:bg-accent/10 file:text-xs file:font-black file:uppercase file:tracking-widest file:text-accent file:cursor-pointer hover:file:bg-accent/20 file:transition-colors" /></label>
        </div>

        <div className="flex gap-4 pt-4">
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed">{saving ? "Processing..." : productForm.id ? "Authorize Update" : "Initialize Asset"}</button>
          <button onClick={resetProductForm} className="btn-secondary px-8 active:scale-[0.98]">{"Purge"}</button>
        </div>
      </div>

      <DataTable
        data={products}
        columns={columns}
        keyExtractor={(p) => p._id}
        mobileCard={mobileCard}
        emptyTitle={"No market listings right now. New intelligence assets arrive soon."}
        emptyIcon={<RefreshCw className="w-10 h-10 text-text-muted" />}
        minWidth="min-w-[720px]"
      />
    </div>
  );
};

export default ZeroDayMarketTab;
