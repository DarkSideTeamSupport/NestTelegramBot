export type PaidBtnName = 'viewItem' | 'openChannel' | 'openBot' | 'callback';

/** Possible currency types */
export enum CurrencyType {
  Crypto = 'crypto',
  Fiat = 'fiat',
  Unknown = 'unknown',
}

/** Possible invoice statuses */
export enum InvoiceStatus {
  Active = 'active',
  Paid = 'paid',
  Expired = 'expired',
  Unknown = 'unknown',
}

/**
 * Possible invoices statuses
 * - {@link InvoiceStatus.Active} - Unpaid invoice
 * - {@link InvoiceStatus.Paid} - Paid invoice
 */
export type GetInvoicesStatus = InvoiceStatus.Active | InvoiceStatus.Paid;

export type CryptoCurrencyCode =
  | 'USDT'
  | 'TON'
  | 'GRAM'
  | 'NOT'
  | 'MY'
  | 'DOGS'
  | 'BTC'
  | 'LTC'
  | 'ETH'
  | 'BNB'
  | 'TRX'
  | 'WIF'
  | 'USDC'
  | 'TRUMP'
  | 'MELANIA'
  | 'SOL'
  | 'DOGE'
  | 'PEPE'
  | 'BONK'
  | 'MAJOR'
  | 'HMSTR'
  | 'CATI'
  | 'MEMHASH';
export type SwappableTargetCurrencies = 'USDT' | 'TON' | 'TRX' | 'ETH' | 'SOL' | 'BTC' | 'LTC';
export type FiatCurrencyCode =
  | 'USD'
  | 'EUR'
  | 'RUB'
  | 'BYN'
  | 'UAH'
  | 'GBP'
  | 'CNY'
  | 'KZT'
  | 'UZS'
  | 'GEL'
  | 'TRY'
  | 'AMD'
  | 'THB'
  | 'INR'
  | 'BRL'
  | 'IDR'
  | 'AZN'
  | 'AED'
  | 'PLN'
  | 'ILS'
  | 'KGS'
  | 'TJS';

export type CurrencyCode = CryptoCurrencyCode | FiatCurrencyCode;

export type CreateInvoiceOptions = {
  /** Invoice amount */
  amount: number | string;
  /** Currency type */
  currencyType?: CurrencyType.Crypto | CurrencyType.Fiat;
  /** Invoice asset */
  asset?: CryptoCurrencyCode;
  /** Asset that will be attempted to be swapped into after the user makes a payment */
  swapTo?: SwappableTargetCurrencies;
  /** Invoice fiat */
  fiat?: FiatCurrencyCode;
  /** List of cryptocurrency alphabetic codes */
  acceptedAssets?: CryptoCurrencyCode[];
  /** Invoice description, displayed to user, up to 1024 symbols */
  description?: string;
  /**
   * Invoice payload, visible only for app, if it not string, JSON.stringify using
   * for preparing to backend API parameters, may be up to 4096 symbols after preparing
   */
  payload?: any;
  /** Url for button which will be shown when invoice was paid */
  paidBtnUrl?: string;
  /** Text for button which will be shown when invoice was paid */
  paidBtnName?: PaidBtnName;
  /** Is can user leave a comment for invoice */
  isAllowComments?: boolean;
  /** Is can user pay invoice anonymously */
  isAllowAnonymous?: boolean;
  /** Text of the message which will be presented to a user after the invoice is paid */
  hiddenMessage?: string;
  /** You can set a payment time limit for the invoice in seconds */
  expiresIn?: number;
};

export type Invoice = {
  /** Invoice identifier */
  id: number;
  /** Invoice status */
  status: InvoiceStatus;
  /** Invoice hash */
  hash: string;
  /** Invoice currency type */
  currencyType: CurrencyType;
  /** Invoice currency code */
  currency: CurrencyCode;
  /** Invoice amount */
  amount: string;
  /** Invoice pay url for user by bot */
  botPayUrl: string;
  /** Invoice pay url for user by mini app */
  miniAppPayUrl: string;
  /** Invoice pay url for user by web app */
  webAppPayUrl: string;
  /** Is invoice allow user comment */
  isAllowComments: boolean;
  /** Is user can pay invoice anonymously */
  isAllowAnonymous: boolean;
  /** Invoice created date */
  createdAt: Date;
  /** Text of the hidden message, only if set in invoice creation */
  hiddenMessage?: string;
  /** Is invoice paid anonymously, only for paid invoice */
  isPaidAnonymously?: boolean;
  /** Invoice paid date, only for paid invoice */
  paidAt?: Date;
  /** Expiration date, only if set pay limit time in invoice creation */
  expirationDate?: Date;
  /** Invoice displayed to user description, only if `description` passed in invoice creation */
  description?: string;
  /**
   * Invoice visible only to app payload, only if `payload` passed in invoice creation
   *
   * If for invoice creation passed not string in this field, will be converted by JSON.parse
   */
  payload?: any;
  /**
   * Invoice left user comment, only if set `isAllowComments` to true in invoice creation
   * and user left comment
   */
  comment?: string;
  /**
   * Invoice displayed to user paid button name,
   * only if `paidBtnName` passed in invoice creation
   */
  paidBtnName?: PaidBtnName;
  /**
   * Invoice displayed to user paid button url,
   * only if `paidBtnUrl` passed in invoice creation
   */
  paidBtnUrl?: string;
  /**
   * Asset of service fees charged when the invoice was paid, only if status is InvoiceStatus.Paid
   */
  feeAsset?: CryptoCurrencyCode;
  /**
   * Amount of service fees charged when the invoice was paid, only if status is InvoiceStatus.Paid
   */
  fee?: number;
  /**
   * Price of the asset in USD, only if status is InvoiceStatus.Paid
   */
  usdRate?: number;
  /**
   * List of assets which can be used to pay the invoice, only if set in invoice creation
   */
  acceptedAssets?: CryptoCurrencyCode[];
  /**
   * Cryptocurrency alphabetic code for which the invoice was paid,
   * only if currency type is CurrencyType.Fiat and status is InvoiceStatus.Paid
   */
  paidAsset?: CryptoCurrencyCode;
  /**
   * Amount of the invoice for which the invoice was paid,
   * only if currency type is CurrencyType.Fiat and status is InvoiceStatus.Paid
   */
  paidAmount?: number;
  /**
   * The rate of the paid_asset valued in the fiat currency,
   * only if currency type is CurrencyType.Fiat and status is InvoiceStatus.Paid
   */
  paidFiatRate?: number;
  /** The asset that will be attempted to be swapped into after the user makes a payment */
  swapTo?: SwappableTargetCurrencies;
  /** For invoices with the "paid" status, this flag indicates whether the swap was successful */
  isSwapped?: boolean;
  /** If is_swapped is true, stores the unique identifier of the swap */
  swappedUid?: string;
  /** If is_swapped is true, stores the asset into which the swap was made */
  swappedTo?: SwappableTargetCurrencies;
  /** If is_swapped is true, stores the exchange rate at which the swap was executed */
  swappedRate?: number;
  /**
   * If is_swapped is true, stores the amount received as a result of the swap(in the swapped_to
   * asset)
   */
  swappedOutput?: string;
  /** If is_swapped is true, stores the resulting swap amount in USD */
  swappedUsdAmount?: string;
  /** If is_swapped is true, stores the USD exchange rate of the currency from swapped_to */
  swappedUsdRate?: number;
};

/** Options object type for {@link CryptoBotClient.getInvoices} method */
export type GetInvoicesOptions = {
  /** Invoices crypto currency filter */
  asset?: CryptoCurrencyCode;
  /** Invoices fiat currency filter */
  fiat?: FiatCurrencyCode;
  /** Invoices identifiers filter */
  ids?: number[];
  /** Invoices status filter */
  status?: GetInvoicesStatus;
  /** Number of invoices to skip */
  offset?: number;
  /** Number of invoices returned */
  count?: number;
};
