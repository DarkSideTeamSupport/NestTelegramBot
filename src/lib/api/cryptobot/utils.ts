/* eslint-disable */
import {
  CreateInvoiceOptions,
  CurrencyType,
  GetInvoicesOptions,
  Invoice,
  InvoiceStatus,
} from './types';

export const prepareCreateInvoiceOptions = (options: CreateInvoiceOptions) => {
  if (options.description !== undefined && options.description.length > 1024) {
    throw new Error("Description can't be longer than 1024 characters");
  }
  if (options.paidBtnName !== undefined && !options.paidBtnUrl) {
    throw new Error('Require paidBtnUrl parameter if paidBtnName parameter pass');
  }
  if (options.hiddenMessage !== undefined && options.hiddenMessage.length > 2048) {
    throw new Error("Hidden message can't be longer than 2048 characters");
  }
  if (
    options.expiresIn !== undefined &&
    (typeof options.expiresIn !== 'number' || options.expiresIn < 1 || options.expiresIn > 2678400)
  ) {
    throw new Error('Expires must be a number between 1-2678400');
  }
  let payload: string | undefined;
  if (options.payload !== undefined) {
    if (typeof options.payload === 'string') payload = options.payload;
    else payload = JSON.stringify(options.payload);
    if (payload.length > 4096) {
      throw new Error("Payload can't be longer than 4096 characters");
    }
  }

  const prepared: Record<string, any> = {
    amount: typeof options.amount === 'number' ? '' + options.amount : options.amount,
  };

  const currencyType = options.currencyType || CurrencyType.Crypto;
  prepared.currency_type = currencyType;

  if (currencyType === CurrencyType.Crypto) {
    const asset = options.asset;
    if (!asset) throw new Error('Field `asset` required for crypto currency type');
    prepared.asset = asset;
  }

  if (currencyType === CurrencyType.Fiat) {
    const fiat = options.fiat;
    if (!fiat) throw new Error('Field `fiat` required for fiat currency type');
    prepared.fiat = fiat;
    if (options.acceptedAssets !== undefined) {
      if (!Array.isArray(options.acceptedAssets)) {
        throw new Error('Field `acceptedAssets` must be array');
      }
      prepared.accepted_assets = options.acceptedAssets.join(',');
    }
  }

  if (options.expiresIn !== undefined) prepared.expires_in = options.expiresIn;
  if (options.description !== undefined) prepared.description = options.description;
  if (options.hiddenMessage !== undefined) prepared.hidden_message = options.hiddenMessage;
  if (payload !== undefined) prepared.payload = payload;

  if (options.swapTo !== undefined) prepared.swap_to = options.swapTo;
  if (options.paidBtnUrl !== undefined) prepared.paid_btn_url = options.paidBtnUrl;
  if (options.paidBtnName !== undefined) prepared.paid_btn_name = options.paidBtnName;
  if (options.isAllowComments !== undefined) prepared.allow_comments = options.isAllowComments;
  if (options.isAllowAnonymous !== undefined) prepared.allow_anonymous = options.isAllowAnonymous;

  return prepared;
};

export const prepareGetInvoicesOptions = (options: GetInvoicesOptions) => {
  const prepared: Record<string, any> = {};

  if (options.status !== undefined) prepared.status = options.status;
  if (options.offset !== undefined) prepared.offset = options.offset;
  if (options.count !== undefined) prepared.count = options.count;

  if (options.asset !== undefined) prepared.asset = options.asset;
  if (options.fiat !== undefined) prepared.fiat = options.fiat;
  if (options.ids !== undefined) prepared.invoice_ids = options.ids.join(',');

  return prepared;
};

export const toInvoice = (input: Record<string, any>): Invoice => {
  const invoice: Invoice = {
    id: input.invoice_id || 0,
    status: input.status || InvoiceStatus.Unknown,
    hash: input.hash || '',
    currencyType: input.currency_type || '',
    currency: input.asset || input.fiat || '',
    amount: input.amount || '0',
    isAllowComments: input.allow_comments || false,
    isAllowAnonymous: input.allow_anonymous || false,
    createdAt: new Date(input.created_at),
    botPayUrl: input.bot_invoice_url || '',
    miniAppPayUrl: input.mini_app_invoice_url || '',
    webAppPayUrl: input.web_app_invoice_url || '',
  };

  if (invoice.currencyType === CurrencyType.Crypto) {
    invoice.currency = input.asset || '';
  }

  if (invoice.currencyType === CurrencyType.Fiat) {
    invoice.currency = input.fiat || '';
  }

  if (input.hidden_message !== undefined) invoice.hiddenMessage = input.hidden_message;
  if (input.paid_anonymously !== undefined) invoice.isPaidAnonymously = input.paid_anonymously;
  if (input.expiration_date !== undefined) invoice.expirationDate = new Date(input.expiration_date);
  if (input.paid_at !== undefined) invoice.paidAt = new Date(input.paid_at);
  if (input.description !== undefined) invoice.description = input.description;
  if (input.paid_btn_name !== undefined) invoice.paidBtnName = input.paid_btn_name;
  if (input.paid_btn_url !== undefined) invoice.paidBtnUrl = input.paid_btn_url;
  if (input.comment !== undefined) invoice.comment = input.comment;
  if (input.paid_usd_rate !== undefined) invoice.usdRate = parseFloat(input.paid_usd_rate) || 0;
  if (input.fee_asset !== undefined) invoice.feeAsset = input.fee_asset || '';
  if (input.fee_amount !== undefined) invoice.fee = input.fee_amount || 0;
  if (input.accepted_assets !== undefined) invoice.acceptedAssets = input.accepted_assets;
  if (input.paid_asset !== undefined) invoice.paidAsset = input.paid_asset || '';
  if (input.paid_amount !== undefined) invoice.paidAmount = parseFloat(input.paid_amount) || 0;
  if (input.paid_fiat_rate !== undefined)
    invoice.paidFiatRate = parseFloat(input.paid_fiat_rate) || 0;
  if (input.payload !== undefined) {
    let payload;
    try {
      payload = JSON.parse(input.payload);
    } catch {
      payload = input.payload;
    }
    invoice.payload = payload;
  }
  if (input.swap_to !== undefined) {
    invoice.swapTo = input.swap_to;
    invoice.isSwapped = input.is_swapped;
    if (invoice.isSwapped) {
      invoice.swappedUid = input.swapped_uid || '';
      invoice.swappedTo = input.swapped_to || '';
      invoice.swappedRate = parseFloat(input.swapped_rate) || 0;
      invoice.swappedOutput = input.swapped_output || '';
      invoice.swappedUsdAmount = input.swapped_usd_amount || '';
      invoice.swappedUsdRate = parseFloat(input.swapped_usd_rate) || 0;
    }
  }

  return invoice;
};
