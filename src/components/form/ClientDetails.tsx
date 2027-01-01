import { useInvoice } from '../../context/InvoiceContext';
import { Input, Textarea } from '../ui/Input';

export function ClientDetails() {
  const { invoice, dispatch, validation, showValidation } = useInvoice();

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <Input
          label="Client / Company name *"
          value={invoice.client.name}
          onChange={(e) => dispatch({ type: 'UPDATE_CLIENT', payload: { name: e.target.value } })}
          placeholder="Kestrel Architecture Group"
          error={showValidation ? validation.errors.clientName : undefined}
        />
        <Input
          label="Client Tax ID"
          value={invoice.client.taxId}
          onChange={(e) => dispatch({ type: 'UPDATE_CLIENT', payload: { taxId: e.target.value } })}
          placeholder="Optional VAT / EIN"
          className="font-mono-code"
        />
      </div>

      <Input
        label="Billing email"
        type="email"
        value={invoice.client.email}
        onChange={(e) => dispatch({ type: 'UPDATE_CLIENT', payload: { email: e.target.value } })}
        placeholder="accounts@client.com"
        error={showValidation ? validation.errors.clientEmail : undefined}
      />

      <Textarea
        label="Billing address"
        rows={2}
        value={invoice.client.address}
        onChange={(e) => dispatch({ type: 'UPDATE_CLIENT', payload: { address: e.target.value } })}
        placeholder="Street address, city, postal code"
      />
    </div>
  );
}
