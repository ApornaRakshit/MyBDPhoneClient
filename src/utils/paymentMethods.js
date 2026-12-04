/** Normalize payment-method records returned by older MyBDPhone databases. */
export const normalizePaymentMethodCode = (value) => {
  const raw = String(value?.code ?? value ?? '').trim().toLowerCase();
  if (raw.includes('nagad')) return 'nagad_gateway';
  return raw.replace(/[\s-]+/g, '_');
};

export const isNagadPaymentMethod = (value) => {
  if (value && typeof value === 'object') {
    return [value.code, value.name, value.provider]
      .some((part) => String(part || '').toLowerCase().includes('nagad'));
  }
  return String(value || '').toLowerCase().includes('nagad');
};

export const isOnlinePaymentMethod = (value) => {
  const code = normalizePaymentMethodCode(value);
  const type = String(value?.method_type || '').trim().toLowerCase();
  return type === 'gateway' || ['dgepay', 'moneybag', 'nagad_gateway'].includes(code);
};

/** Collapse legacy Nagad Personal/Nagad Online records into one gateway option. */
export const normalizePaymentMethods = (methods) => {
  const rows = Array.isArray(methods) ? methods : [];
  const result = [];
  let hasNagad = false;

  for (const method of rows) {
    if (isNagadPaymentMethod(method)) {
      if (hasNagad) continue;
      hasNagad = true;
      result.push({
        ...method,
        code: 'nagad_gateway',
        name: 'Nagad Online',
        method_type: 'gateway',
        provider: 'Nagad',
        account_number: null,
        instructions: 'Secure hosted checkout with server-side payment verification.',
      });
      continue;
    }
    result.push(method);
  }

  return result;
};
