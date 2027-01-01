import React, { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { useInvoice } from '../../context/InvoiceContext';
import { Input, Textarea } from '../ui/Input';

export function BusinessDetails() {
  const { invoice, dispatch, validation, showValidation, notify } = useInvoice();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      notify('Please choose an image file (PNG, JPG, or SVG).', 'error');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      notify('Logo image must be under 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      dispatch({ type: 'UPDATE_BUSINESS', payload: { logoUrl: result } });
      notify('Logo added to invoice.');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {invoice.business.logoUrl ? (
            <div className="relative w-14 h-14 rounded-xl border border-[var(--lx-border)] bg-white overflow-hidden flex items-center justify-center p-1.5 shrink-0">
              <img
                src={invoice.business.logoUrl}
                alt="Business logo preview"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => dispatch({ type: 'UPDATE_BUSINESS', payload: { logoUrl: '' } })}
                aria-label="Remove uploaded logo"
                className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#08090B] text-white flex items-center justify-center cursor-pointer hover:bg-red-600 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-14 h-14 rounded-xl border border-dashed border-[var(--lx-border-strong)] bg-[var(--lx-elevated)]/50 flex items-center justify-center text-xs text-[var(--lx-muted)] shrink-0">
              Logo
            </div>
          )}

          <div>
            <p className="font-serif-accent text-xl text-[var(--lx-text)]">
              Business <span className="italic text-[var(--lx-metal)]">identity</span>
            </p>
            <p className="text-xs text-[var(--lx-muted)] mt-0.5">
              PNG or JPG under 1.5 MB · Stored locally
            </p>
          </div>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleLogoUpload}
            className="hidden"
            aria-label="Upload business logo"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[var(--lx-border)] bg-[var(--lx-elevated)] text-xs font-medium text-[var(--lx-text)] hover:border-[var(--lx-metal)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            {invoice.business.logoUrl ? 'Replace logo' : 'Upload logo'}
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Business name *"
          value={invoice.business.name}
          onChange={(e) => dispatch({ type: 'UPDATE_BUSINESS', payload: { name: e.target.value } })}
          placeholder="Northline Design Studio"
          error={showValidation ? validation.errors.businessName : undefined}
        />
        <Input
          label="Tax ID / EIN"
          value={invoice.business.taxId}
          onChange={(e) => dispatch({ type: 'UPDATE_BUSINESS', payload: { taxId: e.target.value } })}
          placeholder="EIN 84-2910447"
          className="font-mono-code"
        />
        <Input
          label="Email"
          type="email"
          value={invoice.business.email}
          onChange={(e) => dispatch({ type: 'UPDATE_BUSINESS', payload: { email: e.target.value } })}
          placeholder="billing@company.com"
          error={showValidation ? validation.errors.businessEmail : undefined}
        />
        <Input
          label="Phone"
          type="tel"
          value={invoice.business.phone}
          onChange={(e) => dispatch({ type: 'UPDATE_BUSINESS', payload: { phone: e.target.value } })}
          placeholder="+1 (415) 555-0194"
          className="font-mono-code"
        />
      </div>

      <Textarea
        label="Business address"
        rows={2}
        value={invoice.business.address}
        onChange={(e) => dispatch({ type: 'UPDATE_BUSINESS', payload: { address: e.target.value } })}
        placeholder="Street address, city, postal code"
      />
    </div>
  );
}
