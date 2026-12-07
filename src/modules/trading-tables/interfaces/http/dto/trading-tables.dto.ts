import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  NEGOTIATION_OUTCOMES,
  type NegotiationOutcome,
  PRICE_FACTOR_MODES,
  PRICE_FACTOR_TYPES,
  type PriceFactorMode,
  type PriceFactorType,
  TRADING_CONTEXTS,
  type TradingContext,
  type TradingTables,
} from '../../../domain/value-objects/trading-tables.vo.js';

@ApiSchema({ description: 'A row of the negotiation table: the percent of the expected price for a range of totals of the roll.' })
export class NegotiationRowDto {
  @ApiProperty({ type: Number, nullable: true, example: 1, description: 'Lowest total of the row; no lower limit when null' })
  min: number | null;

  @ApiProperty({ type: Number, nullable: true, example: 10, description: 'Highest total of the row; no upper limit when null' })
  max: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Percent of the expected price when buying; null when the row gives no deal' })
  purchase: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Percent of the expected price when selling; null when the row gives no deal' })
  sale: number | null;

  @ApiProperty({
    description: 'Special result of the row: no deal, a deal gone wrong or a better offer',
    type: String,
    enum: NEGOTIATION_OUTCOMES,
    required: false,
  })
  outcome?: NegotiationOutcome;
}

@ApiSchema({ description: 'An option of a market condition that is a choice.' })
export class PriceFactorOptionDto {
  @ApiProperty({ description: 'Key of the option', example: 'merchant' })
  key: string;

  @ApiProperty({ description: 'Value of the option' })
  value: number;
}

@ApiSchema({
  description:
    'A market condition that changes the expected price: a choice among options, a flag with a value, or a number of units with a value each.',
})
export class PriceFactorDto {
  @ApiProperty({ description: 'Key of the condition', example: 'supply-demand' })
  key: string;

  @ApiProperty({ description: 'How the condition is set: a choice, a flag or a number', type: String, enum: PRICE_FACTOR_TYPES })
  type: PriceFactorType;

  @ApiProperty({
    type: String,
    enum: PRICE_FACTOR_MODES,
    description: 'How its value changes the expected price: as a multiplier, or as percent points added',
  })
  mode: PriceFactorMode;

  @ApiProperty({ required: false, description: 'Value of a flag' })
  value?: number;

  @ApiProperty({ type: [PriceFactorOptionDto], required: false, description: 'Options of a choice' })
  options?: PriceFactorOptionDto[];

  @ApiProperty({ required: false, description: 'Value of each unit of a number' })
  perUnit?: number;

  @ApiProperty({ description: 'Lowest number of units', required: false })
  min?: number;

  @ApiProperty({ description: 'Highest number of units', required: false })
  max?: number;

  @ApiProperty({ type: [String], enum: TRADING_CONTEXTS, required: false, description: 'Sides of a deal it applies to; both when missing' })
  contexts?: TradingContext[];

  @ApiProperty({ description: 'Text that explains the condition', required: false })
  description?: string;
}

/** A row of the taxes and tolls (Treasure Law Table 2-2i, spec 062). */
@ApiSchema({ description: 'A row of the table of taxes and tolls.' })
export class TaxRowDto {
  @ApiProperty({ description: 'Key of the tax or toll', example: 'bridge-toll' })
  key: string;

  @ApiProperty({ type: Number, nullable: true, description: 'Cost in gold; null when it has no fixed cost' })
  cost: number | null;

  @ApiProperty({ type: String, nullable: true, description: 'What the cost is charged per' })
  unit: string | null;

  @ApiProperty({ description: 'Notes on the tax or toll', type: String, nullable: true })
  notes: string | null;
}

@ApiSchema({ description: 'The reference tables to buy and sell goods.' })
export class TradingTablesDto {
  @ApiProperty({ type: [NegotiationRowDto], description: 'Negotiation table: the percent of the expected price by total of the roll' })
  negotiation: NegotiationRowDto[];

  @ApiProperty({ type: [PriceFactorDto], description: 'Market conditions that change the expected price' })
  priceFactors: PriceFactorDto[];

  @ApiProperty({ type: [TaxRowDto], description: 'Taxes and tolls; empty until they are imported' })
  taxation: TaxRowDto[];

  static fromEntity(entity: TradingTables): TradingTablesDto {
    return Object.assign(new TradingTablesDto(), entity);
  }
}
