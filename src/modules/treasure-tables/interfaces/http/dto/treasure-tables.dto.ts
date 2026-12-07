import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  type GearQualityRow,
  type ItemTypeRow,
  type JewelryTypeRow,
  type KeyRow,
  type MagicTable,
  type MagicTableRow,
  type MagicTreasureRow,
  type Quality,
  type RandomArmorRow,
  type RandomSpells,
  type RandomWeapons,
  type StandardPricing,
  TREASURE_TABLES_ID,
  type TreasureCodes,
  type TreasureGems,
  type TreasureTables,
  type WealthRollsRow,
  type WealthTypeRow,
  type WealthValueModifier,
  type WealthValueRow,
} from '../../../domain/value-objects/treasure-tables.vo.js';

const rows = (description: string) => ({ type: 'array', items: { type: 'object' }, description }) as const;
const object = (description: string) => ({ type: 'object', additionalProperties: true, description }) as const;

/**
 * GET v1/treasure-tables (spec 067). The OpenAPI schema describes the nested parts loosely; the TypeScript types of
 * treasure-tables.vo.ts are the contract.
 */
@ApiSchema({
  description:
    'The reference tables to generate a random treasure, and the standard pricing of the magic items. The nested tables are described loosely.',
})
export class TreasureTablesDto implements TreasureTables {
  @ApiProperty({
    description: 'Identifier of the tables, always the same',
    type: String,
    enum: [TREASURE_TABLES_ID],
    example: TREASURE_TABLES_ID,
  })
  id: typeof TREASURE_TABLES_ID;

  @ApiProperty(
    object('Quality each treasure code stands for, by kind of treasure: {wealth, lifestyle, magic}, each a map from the code to a quality'),
  )
  codes: TreasureCodes;

  @ApiProperty(rows('How many times wealth is rolled: {min, max, rolls} by range of the roll'))
  wealthRolls: WealthRollsRow[];

  @ApiProperty(rows('Value of a wealth roll: {min, max, valueMin, valueMax} by range of the roll'))
  wealthValue: WealthValueRow[];

  @ApiProperty(rows('Modifiers to the roll of the value of the wealth: {key, value}'))
  wealthValueModifiers: WealthValueModifier[];

  @ApiProperty(rows('Form the wealth takes: {min, max, type, multiplier} by range of the roll, where type is coins, gems, jewelry or art'))
  wealthType: WealthTypeRow[];

  @ApiProperty(object('Multiplier of the wealth by quality, from very-poor to very-rich'))
  wealthMultipliers: Record<Quality, number>;

  @ApiProperty(rows('Type of jewelry found: {min, max, itemTypeId} by range of the roll, where itemTypeId is an item of the catalog'))
  jewelryTypes: JewelryTypeRow[];

  @ApiProperty(rows('Type of art found: {min, max, key} by range of the roll'))
  artTypes: KeyRow[];

  @ApiProperty(rows('Quality of the gear found: {min, max} and, for each quality, {total, max}'))
  gearQuality: GearQualityRow[];

  @ApiProperty(rows('Magic items found: {min, max} and, for each quality, the list of modifiers of its rolls'))
  magicTreasure: MagicTreasureRow[];

  @ApiProperty(object('Highest level of a magic item by quality; no limit when null'))
  magicMaxLevel: Record<Quality, number | null>;

  @ApiProperty(rows('Table a magic item is rolled on: {min, max, table} by range of the roll'))
  itemType: ItemTypeRow[];

  @ApiProperty(
    object(
      'Magic item tables, by name (melee, ranged, armor, utility, spell, charged): each one a list of rows by range of a roll from 1 to 300',
    ),
  )
  magicTables: Record<MagicTable, MagicTableRow[]>;

  @ApiProperty(object('Random weapons: {table, size, groups}, the rows that pick the group and the size, and the weapons of each group'))
  randomWeapons: RandomWeapons;

  @ApiProperty(rows('Type of creature a bonus works against: {min, max, key} by range of the roll'))
  creatureTypes: KeyRow[];

  @ApiProperty(rows('Random armor: {min, max, itemTypeId, at, shield} by range of the roll'))
  randomArmor: RandomArmorRow[];

  @ApiProperty(object('Random spells: {realm, lists}, the rows that pick the realm and the spell lists of each realm'))
  randomSpells: RandomSpells;

  @ApiProperty(object('Random gems: {precious, semiPrecious}, each a table by columns of rows that pick a gem of the catalog'))
  gems: TreasureGems;

  @ApiProperty(object('Standard pricing of the magic items, with the prices in silver'))
  standardPricing: StandardPricing;

  @ApiProperty({ example: 1, description: 'Number that grows when the tables change' })
  version: number;

  static fromEntity(entity: TreasureTables): TreasureTablesDto {
    return Object.assign(new TreasureTablesDto(), entity);
  }
}
