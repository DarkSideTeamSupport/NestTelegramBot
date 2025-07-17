import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { DepositMethod } from '@deposit/deposit.entity';

import CryptoBotClient, { CurrencyType, InvoiceStatus, NetworkEndpoint } from '@lib/api/cryptobot';
import { LolzClient } from '@lib/api/lolz';

import { CheckPaymentDto, CreatePaymentDto, PaymentDto } from './dto';
import { UnknownPaymentMethodException } from './exceptions';

@Injectable()
export class PaymentService {
  private readonly lolzClient: LolzClient;
  private readonly cryptobotClient: CryptoBotClient;

  constructor(private readonly configService: ConfigService) {
    this.lolzClient = new LolzClient(
      this.configService.get('LOLZ_PAY_TOKEN') as string,
      this.configService.get('LOLZ_MERCHANT_ID') as number,
    );

    this.cryptobotClient = new CryptoBotClient(
      this.configService.get('CRYPTO_PAY_TOKEN') as string,
      this.configService.get('CRYPTO_PAY_NETWORK') as NetworkEndpoint,
    );
  }

  /**
   * Creates a payment for a given payment method
   * @param paymentDto - The payment method to create a payment for
   * @returns A promise that resolves to the payment details
   * @throws {UnknownPaymentMethodException} When the payment method is unknown
   */
  async createPayment(paymentDto: CreatePaymentDto): Promise<PaymentDto> {
    switch (paymentDto.method) {
      case DepositMethod.LOLZ: {
        const invoice = await this.lolzClient.createInvoice(
          paymentDto.amount,
          paymentDto.depositId,
          `Пополнение баланса на ${paymentDto.amount} RUB`,
          'https://www.google.com/',
        );

        return {
          paymentId: invoice.invoice_id.toString(),
          paymentUrl: invoice.url,
        };
      }
      case DepositMethod.CRYPTOBOT: {
        const invoice = await this.cryptobotClient.createInvoice({
          amount: paymentDto.amount,
          currencyType: CurrencyType.Fiat,
          fiat: 'RUB',
        });

        return {
          paymentId: invoice.id.toString(),
          paymentUrl: invoice.botPayUrl,
        };
      }
      default: {
        throw new UnknownPaymentMethodException(paymentDto.method);
      }
    }
  }

  async checkPayment(checkPaymentDto: CheckPaymentDto): Promise<boolean> {
    switch (checkPaymentDto.method) {
      case DepositMethod.LOLZ: {
        const invoice = await this.lolzClient.getInvoice(
          checkPaymentDto.paymentId,
          checkPaymentDto.depositId,
        );

        return invoice.status === 'paid';
      }
      case DepositMethod.CRYPTOBOT: {
        const invoices = await this.cryptobotClient.getInvoices({
          ids: [Number(checkPaymentDto.paymentId)],
        });

        return invoices.length > 0 && invoices[0].status === InvoiceStatus.Paid;
      }
      default: {
        throw new UnknownPaymentMethodException(checkPaymentDto.method);
      }
    }
  }
}
